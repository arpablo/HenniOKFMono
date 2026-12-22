import Database from "better-sqlite3";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { type SignedIn, configureGuests } from "@okfmono/okf-accounts/roles";
import { accountsDb, auth, identify } from "@okfmono/okf-accounts/users";
import {
  COMMENT_LIMITS,
  CommentRejected,
  changeComment,
  commentChoices,
  countOpenComments,
  createComment,
  getComment,
  listComments,
  mayAnswer,
  mayRead,
  pageOfComments,
} from "@okfmono/okf-comments/comments";
import { checkChange, checkInput } from "@okfmono/okf-comments/model";
import { configurePlaces } from "@okfmono/okf-comments/places";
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
  configureGuests(null);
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
    // A field of the panel "Concept" is a place of its own kind.
    expect(
      checkInput({ ...PAGE, text: "x", element: "okf-concept-identity-1x", kind: "concept" })
        .kind,
    ).toBe("concept");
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

  it("every account sees every one; guests only when the admin allows it", async () => {
    await write(ada, { text: "From Ada" });
    await write(bob, { text: "From Bob" });
    const texts = async (who: SignedIn | null) =>
      (await listComments(who, { page: PAGE })).map((c) => c.text).sort();
    for (const who of [ada, bob, admin, bot]) {
      expect(await texts(who)).toEqual(["From Ada", "From Bob"]);
    }
    expect(await texts(null)).toEqual([]);
    configureGuests(() => ["readComments"]);
    expect(await texts(null)).toEqual(["From Ada", "From Bob"]);
    // Reading does not make a guest write.
    expect(await fails(() => write(null))).toBe("403 forbidden");
    configureGuests(null);
    expect(await listComments(admin, { page: { ...PAGE, route: "other" } })).toEqual([]);
    expect((await write(bot, { text: "From the agent" })).name).toBe("Test bot");
    expect(await fails(() => write(null))).toBe("403 forbidden");
  });

  it("are answered by their author and the admin; another user only reads them", async () => {
    const c = await write(ada);
    expect(await fails(() => changeComment(bob, c.id, { text: "Mine?" }))).toBe(
      "403 forbidden",
    );
    expect(mayAnswer(bob, c)).toBe(false);
    expect(mayAnswer(ada, c)).toBe(true);
    expect(mayAnswer(bot, c)).toBe(true);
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
    expect(mayRead(admin)).toBe(true);
    expect(mayRead(bob)).toBe(true);
    expect(mayRead(null)).toBe(false);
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

describe("a page of comments", () => {
  // In the past, so that a later change by hand comes first.
  const at = (minute: number) => new Date(Date.UTC(2020, 0, 1, 9, minute));
  const many = async () => {
    // Ada writes 25 on two bundles, Bob 5; the latest is minute 29.
    for (let i = 0; i < 30; i++) {
      const who = i % 6 === 5 ? bob : ada;
      const bundle = i % 2 ? "shop" : "lab";
      await createComment(
        who,
        { bundle, route: PAGE.route, text: `No. ${i}` },
        () => "Revenue",
        at(i),
      );
    }
  };
  const texts = (p: { comments: { text: string }[] }) => p.comments.map((c) => c.text);

  it("is counted and cut by the database, the latest change first, as the list", async () => {
    await many();
    const first = await pageOfComments(admin, {}, { limit: 20, offset: 0 });
    expect(first.total).toBe(30);
    expect(texts(first)).toEqual((await listComments(admin)).slice(0, 20).map((c) => c.text));
    expect(texts(first)[0]).toBe("No. 29");
    const second = await pageOfComments(admin, {}, { limit: 20, offset: 20 });
    expect(texts(second)).toHaveLength(10);
    expect(texts(second).at(-1)).toBe("No. 0");
    expect(new Set([...texts(first), ...texts(second)]).size).toBe(30);
    expect((await pageOfComments(admin, {}, { limit: 20, offset: 40 })).comments).toEqual([]);
  });

  it("keeps to what each role may see and to the filters", async () => {
    await many();
    const count = async (who: SignedIn | null, filter = {}) =>
      (await pageOfComments(who, filter, { limit: 5, offset: 0 })).total;
    expect(await count(ada)).toBe(30);
    expect(await count(bob)).toBe(30);
    expect(await count(bot)).toBe(30);
    expect(await count(null)).toBe(0);
    configureGuests(() => ["readComments"]);
    expect(await count(null)).toBe(30);
    configureGuests(null);
    expect(await count(admin, { bundles: ["shop"] })).toBe(15);
    expect(await count(admin, { bundles: ["shop", "lab"] })).toBe(30);
    expect(await count(admin, { bundles: [] })).toBe(0);
    expect(await count(admin, { account: bob.id })).toBe(5);
    // A user filters by another author too.
    expect(await count(ada, { account: bob.id })).toBe(5);
    const [latest] = (await pageOfComments(admin, {}, { limit: 1, offset: 0 })).comments;
    await changeComment(admin, latest.id, { state: "archived" });
    expect(await count(admin, { states: ["archived"] })).toBe(1);
    expect(await count(admin, { states: ["open"] })).toBe(29);
    // The replies come with the comments of the page.
    const [next] = (await pageOfComments(admin, { states: ["open"] }, { limit: 1, offset: 0 }))
      .comments;
    await changeComment(ada, next.id, { text: "Still open." });
    // Only the open ones: the archived one may have changed in the same millisecond.
    const [replied] = (await pageOfComments(ada, { states: ["open"] }, { limit: 1, offset: 0 }))
      .comments;
    expect(replied.id).toBe(next.id);
    expect(replied.history.map((h) => h.text)).toEqual(["Still open."]);
  });

  it("offers the bundles and authors of every comment to whoever reads them", async () => {
    await many();
    const all = await commentChoices(admin);
    expect(all.bundles).toEqual(["lab", "shop"]);
    expect(all.authors.map((a) => a.name).sort()).toEqual(["Test ada", "Test bob"]);
    expect(await commentChoices(bob)).toEqual(all);
    expect(await commentChoices(null)).toEqual({ bundles: [], authors: [] });
  });
});

describe("a bundle the reader may not see", () => {
  afterEach(() => configurePlaces(null));

  it("keeps its comments, and leaves them out of every list and lookup", async () => {
    const own = await write(ada);
    const OTHER = (b: string) => (b === "other" ? "Other" : TITLE(b, PAGE.route));
    await createComment(ada, { bundle: "other", route: PAGE.route, text: "Seen." }, OTHER);
    // Without a resolver the identity is the address: `slug:<slug>`.
    configurePlaces({
      identify: () => null,
      identifyBundle: () => null,
      locate: () => null,
      hidden: () => [{ slug: PAGE.bundle, directory: "local/shop" }],
    });
    const seen = await listComments(bob);
    expect(seen.map((c) => c.bundle)).toEqual(["other"]);
    expect((await pageOfComments(bob, {}, { limit: 10, offset: 0 })).total).toBe(1);
    expect((await commentChoices(bob)).bundles).toEqual(["other"]);
    expect(await getComment(own.id)).toBeNull();
    configurePlaces(null);
    expect(await getComment(own.id)).not.toBeNull();
    expect(await listComments(bob)).toHaveLength(2);
  });
});

describe("the number of open comments on several pages", () => {
  const PLACES = ["one", "two", "three", "none"].map((route) => ({ bundle: "shop", route }));
  const on = (route: string, who = ada) =>
    createComment(who, { bundle: "shop", route, text: "Text." }, () => "Title");
  const listed = (who: SignedIn | null, pages: { bundle: string; route: string }[]) =>
    Promise.all(
      pages.map(async (page) => (await listComments(who, { page, states: ["open"] })).length),
    );
  afterEach(() => configurePlaces(null));

  it("is what the list gives, for every role, with replies and archived comments", async () => {
    const first = await on("one");
    await on("one", bob);
    const done = await on("two");
    await on("three");
    await changeComment(ada, first.id, { text: "A reply." });
    await changeComment(admin, done.id, { state: "archived" });
    for (const who of [ada, bob, admin, bot]) {
      expect(await countOpenComments(who, PLACES)).toEqual([2, 0, 1, 0]);
      expect(await countOpenComments(who, PLACES)).toEqual(await listed(who, PLACES));
    }
    // A page asked for twice is counted at both places.
    expect(await countOpenComments(ada, [PLACES[0], PLACES[2], PLACES[0]])).toEqual([2, 1, 2]);
    expect(await countOpenComments(ada, [])).toEqual([]);
    // A guest gets numbers only when the admin lets guests read comments.
    expect(await countOpenComments(null, PLACES)).toEqual([0, 0, 0, 0]);
    configureGuests(() => ["readComments"]);
    expect(await countOpenComments(null, PLACES)).toEqual([2, 0, 1, 0]);
  });

  it("joins the records under the lasting identity with those under the address", async () => {
    await on("one");
    configurePlaces({
      identify: (_, route) => ({ bundle: "dir:local/shop", page: `id:${route}` }),
      identifyBundle: () => "dir:local/shop",
      locate: () => null,
    });
    await on("one", bob);
    expect(await countOpenComments(ada, PLACES)).toEqual([2, 0, 0, 0]);
    expect(await countOpenComments(ada, PLACES)).toEqual(await listed(ada, PLACES));
  });

  it("leaves out a bundle the reader may not see", async () => {
    await on("one");
    configurePlaces({
      identify: () => null,
      identifyBundle: () => null,
      locate: () => null,
      hidden: () => [{ slug: "shop", directory: "local/shop" }],
    });
    expect(await countOpenComments(ada, PLACES)).toEqual([0, 0, 0, 0]);
  });

  it("takes one query for twenty pages and reads no replies", async () => {
    const pages = Array.from({ length: 20 }, (_, i) => ({ bundle: "shop", route: `p${i}` }));
    for (const p of pages) await on(p.route);
    const prepare = vi.spyOn(await accountsDb(), "prepare");
    expect(await countOpenComments(ada, pages)).toEqual(pages.map(() => 1));
    const queries = prepare.mock.calls.map(([sql]) => sql);
    prepare.mockRestore();
    expect(queries).toHaveLength(1);
    expect(queries[0]).not.toContain("page_comment_reply");
    const plan = (await accountsDb()).prepare(`EXPLAIN QUERY PLAN ${queries[0]}`).all("[]") as {
      detail: string;
    }[];
    expect(plan.map((p) => p.detail).join("\n")).toContain("USING INDEX page_comment_place");
  });
});
