import Database from "better-sqlite3";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { accountsDb, auth, identify } from "@okfmono/okf-accounts/users";
import {
  COMMENT_LIMITS,
  CommentRejected,
  changeComment,
  createComment,
  getComment,
  listComments,
  maySee,
} from "@okfmono/okf-comments/comments";
import { checkChange, checkInput } from "@okfmono/okf-comments/model";
import { cleanUp, idOf, setAccounts, signInAs, tempDir } from "../../../test-support/helpers";

/** Comments on the places of pages, by role, on a fresh database per test. */

const PAGE = { bundle: "shop", route: "metrics/revenue" };
const TITLE = (bundle: string, route: string) =>
  bundle === PAGE.bundle && route === PAGE.route ? "Revenue" : null;
let dir = "";
let admin: SignedIn, ada: SignedIn, bob: SignedIn, bot: SignedIn;
let forget: () => void = () => {};

const as = async (role: SignedIn["role"], username: string) =>
  (await identify(new Headers(await signInAs(role, username))))!;

const write = (who: SignedIn | null, fields: Record<string, unknown> = {}) =>
  createComment(who, { ...PAGE, text: "Too high?", ...fields }, TITLE);

beforeEach(async () => {
  dir = tempDir("comments");
  forget = await setAccounts(dir);
  admin = await as("admin", "root");
  ada = await as("user", "ada");
  bob = await as("user", "bob");
  bot = await as("agent", "bot");
});
afterEach(() => {
  forget();
  cleanUp();
});

const fails = async (f: () => Promise<unknown>) => {
  try {
    await f();
  } catch (e) {
    return e instanceof CommentRejected ? `${e.status} ${e.reason}` : String(e);
  }
  return null;
};

describe("the inputs", () => {
  it("are checked strictly and cleaned", () => {
    const input = checkInput({
      ...PAGE,
      element: "okf-1a2b3c4d",
      kind: "table",
      excerpt: "x".repeat(COMMENT_LIMITS.excerpt + 50),
      text: "  The number <b>looks</b> high.\r\nCheck Q3.  ",
    });
    expect(input.text).toBe("The number <b>looks</b> high.\nCheck Q3.");
    expect(input.kind).toBe("table");
    expect(input.excerpt).toHaveLength(COMMENT_LIMITS.excerpt);
    // A place without an element is the page; the page has an element never.
    expect(checkInput({ ...PAGE, text: "x", kind: "image" }).kind).toBe("page");
    expect(checkInput({ ...PAGE, text: "x", element: "h", kind: "page" }).kind).toBe(
      "paragraph",
    );
    const refused = (input: unknown) => {
      try {
        checkInput(input);
      } catch (e) {
        return (e as CommentRejected).reason;
      }
      return null;
    };
    expect(refused({ ...PAGE, text: "x", author: "me" })).toBe("schema");
    expect(refused({ ...PAGE, text: "x", element: "a b" })).toBe("schema");
    expect(refused({ ...PAGE, text: "x", kind: "warning" })).toBe("schema");
    // The start page of a bundle has the empty route; a bundle is needed.
    expect(refused({ ...PAGE, route: "", text: "x" })).toBeNull();
    expect(refused({ ...PAGE, bundle: "", text: "x" })).toBe("schema");
    expect(refused({ ...PAGE, text: " \n " })).toBe("empty");
    expect(refused({ ...PAGE, text: "x".repeat(COMMENT_LIMITS.text + 1) })).toBe("tooLarge");
    expect(refused({ bundle: "shop", text: "x" })).toBe("schema");
    expect(refused([])).toBe("schema");
  });

  it("a change is a reply, a state or both", () => {
    expect(checkChange({ text: "Yes" })).toEqual({ text: "Yes", state: undefined });
    expect(checkChange({ state: "archived" })).toEqual({ text: "", state: "archived" });
    expect(() => checkChange({})).toThrow(CommentRejected);
    expect(() => checkChange({ state: "done" })).toThrow(CommentRejected);
  });
});

describe("comments", () => {
  it("hang on a place of a page, with its title and the name of the author", async () => {
    const c = await write(ada, { element: "okf-1a2b3c4d", kind: "paragraph", excerpt: "Rev" });
    expect(c).toMatchObject({
      ...PAGE,
      pageTitle: "Revenue",
      element: "okf-1a2b3c4d",
      kind: "paragraph",
      excerpt: "Rev",
      account: ada.id,
      name: "Test ada",
      state: "open",
      history: [],
    });
    expect(await fails(() => write(ada, { route: "gone" }))).toBe("404 pageGone");
  });

  it("a user sees their own, the admin and an agent every one; guests none", async () => {
    await write(ada, { text: "From Ada" });
    await write(bob, { text: "From Bob" });
    const texts = async (who: SignedIn | null) =>
      (await listComments(who, { page: PAGE })).map((c) => c.text).sort();
    expect(await texts(ada)).toEqual(["From Ada"]);
    expect(await texts(bob)).toEqual(["From Bob"]);
    expect(await texts(admin)).toEqual(["From Ada", "From Bob"]);
    expect(await texts(bot)).toEqual(["From Ada", "From Bob"]);
    expect(await texts(null)).toEqual([]);
    expect(await listComments(admin, { page: { ...PAGE, route: "other" } })).toEqual([]);
    expect((await write(bot, { text: "From the agent" })).name).toBe("Test bot");
    expect(await fails(() => write(null))).toBe("403 forbidden");
  });

  it("are answered by their author and the admin; another's does not exist", async () => {
    const c = await write(ada);
    expect(await fails(() => changeComment(bob, c.id, { text: "Mine?" }))).toBe("404 notFound");
    await changeComment(ada, c.id, { text: "Q3 too." });
    const after = await changeComment(admin, c.id, { text: "Checked." });
    expect(after.history.map((h) => [h.name, h.text])).toEqual([
      ["Test ada", "Q3 too."],
      ["Test root", "Checked."],
    ]);
    expect(after.changed >= c.changed).toBe(true);
    expect(await fails(() => changeComment(ada, 9999, { text: "x" }))).toBe("404 notFound");
  });

  it("are archived and reopened by the admin only, and filtered by state", async () => {
    const c = await write(ada);
    for (const who of [ada, bot]) {
      expect(await fails(() => changeComment(who, c.id, { state: "archived" }))).toBe(
        "403 forbidden",
      );
    }
    expect((await changeComment(bot, c.id, { text: "Seen." })).history).toHaveLength(1);
    const done = await changeComment(admin, c.id, { state: "archived", text: "Fixed." });
    expect(done.state).toBe("archived");
    expect(done.history).toHaveLength(2);
    expect(await fails(() => changeComment(admin, c.id, { state: "archived" }))).toBe(
      "409 already",
    );
    expect(await listComments(ada, { states: ["open"] })).toEqual([]);
    expect((await listComments(ada, { states: ["archived"] })).map((x) => x.id)).toEqual([
      c.id,
    ]);
    expect((await changeComment(admin, c.id, { state: "open" })).state).toBe("open");
  });

  it("stay when their author is removed, with the name at writing", async () => {
    const c = await write(ada, { text: "Still here" });
    const ctx = await (await auth()).$context;
    await ctx.internalAdapter.deleteUser(await idOf("ada"));
    const kept = (await getComment(c.id))!;
    expect(kept.text).toBe("Still here");
    expect(kept.name).toBe("Test ada");
    expect(maySee(admin, kept)).toBe(true);
    expect(maySee(bob, kept)).toBe(false);
  });

  it("the earlier comments become open comments on the page as a whole", async () => {
    // A database with the table of the earlier, simpler comments.
    const file = path.join(dir, "users.sqlite");
    const before = await accountsDb();
    expect(before.name).toBe(file);
    before.exec("DROP TABLE IF EXISTS page_comment_reply; DROP TABLE IF EXISTS page_comment;");
    before.exec(`CREATE TABLE comment (id TEXT PRIMARY KEY, bundle TEXT NOT NULL,
      route TEXT NOT NULL, author TEXT NOT NULL, body TEXT NOT NULL,
      created_at TEXT NOT NULL, edited_at TEXT)`);
    before
      .prepare("INSERT INTO comment VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run("u1", PAGE.bundle, PAGE.route, ada.id, "Old one", "2026-12-01T08:00:00.000Z", null);
    // A fresh configuration reads the same file as a new database.
    forget();
    forget = await setAccounts(dir);
    const [old] = await listComments(ada, { page: PAGE });
    expect(old).toMatchObject({
      element: "",
      kind: "page",
      text: "Old one",
      name: "Test ada",
      state: "open",
      created: "2026-12-01T08:00:00.000Z",
    });
    const check = new Database(file, { readonly: true });
    expect(
      check.prepare("SELECT 1 FROM sqlite_master WHERE name = 'comment'").get(),
    ).toBeUndefined();
    check.close();
  });
});
