import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { auth, identify } from "@okfmono/okf-accounts/users";
import {
  COMMENT_MAX,
  CommentError,
  addComment,
  commentCounts,
  commentsOn,
  editComment,
  removeComment,
} from "@okfmono/okf-comments/comments";
import { cleanUp, idOf, setAccounts, signInAs, tempDir } from "../../../test-support/helpers";

/** Comments on pages, by role, on a fresh database per test. */

const PAGE = { bundle: "shop", route: "metrics/revenue" };
let admin: SignedIn, ada: SignedIn, bob: SignedIn, bot: SignedIn;
let forget: () => void = () => {};

const as = async (role: SignedIn["role"], username: string) =>
  (await identify(new Headers(await signInAs(role, username))))!;

beforeEach(async () => {
  forget = await setAccounts(tempDir("comments"));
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
    return e instanceof CommentError ? e.code : String(e);
  }
  return null;
};

describe("comments", () => {
  it("are written and read by users and admins, oldest first, as plain text", async () => {
    const first = await addComment(ada, PAGE, "  The number <b>looks</b> high.\r\nCheck Q3.  ");
    expect(first.body).toBe("The number <b>looks</b> high.\nCheck Q3.");
    await addComment(admin, PAGE, "Agreed.");
    const list = await commentsOn(bob, PAGE.bundle, PAGE.route);
    expect(list.map((c) => [c.authorName, c.body.slice(0, 7)])).toEqual([
      ["Test ada", "The num"],
      ["Test root", "Agreed."],
    ]);
    expect(await commentsOn(bob, PAGE.bundle, "other")).toEqual([]);
    expect((await commentCounts(bob, "shop")).get("metrics/revenue")).toBe(2);
  });

  it("are neither read nor written by agents or readers who are not signed in", async () => {
    await addComment(ada, PAGE, "Hello");
    expect(await commentsOn(null, PAGE.bundle, PAGE.route)).toEqual([]);
    expect(await commentsOn(bot, PAGE.bundle, PAGE.route)).toEqual([]);
    expect(await fails(() => addComment(bot, PAGE, "x"))).toBe("not-allowed");
    expect(await fails(() => addComment(null, PAGE, "x"))).toBe("not-allowed");
  });

  it("are changed by their author only and removed by their author or an admin", async () => {
    const c = await addComment(ada, PAGE, "First");
    expect(await fails(() => editComment(bob, c.id, "Mine now"))).toBe("not-allowed");
    expect(await fails(() => editComment(admin, c.id, "Fixed"))).toBe("not-allowed");
    expect((await editComment(ada, c.id, "First, edited")).editedAt).not.toBeNull();
    expect(await fails(() => removeComment(bob, c.id))).toBe("not-allowed");
    await removeComment(admin, c.id);
    expect(await fails(() => removeComment(ada, c.id))).toBe("not-found");
  });

  it("refuse an empty or too long text", async () => {
    expect(await fails(() => addComment(ada, PAGE, " \n "))).toBe("empty");
    expect(await fails(() => addComment(ada, PAGE, "x".repeat(COMMENT_MAX + 1)))).toBe(
      "too-long",
    );
  });

  it("stay when their author is removed, without a name", async () => {
    await addComment(ada, PAGE, "Still here");
    const ctx = await (await auth()).$context;
    await ctx.internalAdapter.deleteUser(await idOf("ada"));
    const [c] = await commentsOn(bob, PAGE.bundle, PAGE.route);
    expect(c.body).toBe("Still here");
    expect(c.authorName).toBeNull();
  });
});
