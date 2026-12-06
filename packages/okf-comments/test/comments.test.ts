import path from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  type Account,
  AccountError,
  createAccount,
  ensureFirstAdmin,
  removeAccount,
} from "@okfmono/okf-accounts/accounts";
import { clearAccountsConfig, configureAccounts } from "@okfmono/okf-accounts/store";
import {
  COMMENT_MAX,
  CommentError,
  addComment,
  commentCounts,
  commentsOn,
  editComment,
  removeComment,
} from "@okfmono/okf-comments/comments";
import { cleanUp, tempDir } from "../../../test-support/helpers";

/** Comments on pages, by role, on a fresh database per test. */

const PW = "correct horse battery";
const PAGE = { bundle: "shop", route: "metrics/revenue" };
let admin: Account, ada: Account, bob: Account, bot: Account;

beforeEach(async () => {
  const dir = tempDir("comments");
  configureAccounts({ file: () => path.join(dir, "accounts.sqlite") });
  admin = (await ensureFirstAdmin({ login: "root", password: PW }))!;
  ada = await createAccount(admin, { login: "ada", name: "Ada", role: "user", password: PW });
  bob = await createAccount(admin, { login: "bob", name: "Bob", role: "user", password: PW });
  bot = await createAccount(admin, { login: "bot", name: "Bot", role: "agent" });
});
afterAll(() => {
  clearAccountsConfig();
  cleanUp();
});

const fails = (f: () => unknown) => {
  try {
    f();
  } catch (e) {
    return e instanceof AccountError || e instanceof CommentError ? e.code : String(e);
  }
  return null;
};

describe("comments", () => {
  it("are written and read by users and admins, oldest first, as plain text", () => {
    const first = addComment(ada, PAGE, "  The number <b>looks</b> high.\r\nCheck Q3.  ");
    expect(first.body).toBe("The number <b>looks</b> high.\nCheck Q3.");
    addComment(admin, PAGE, "Agreed.");
    const list = commentsOn(bob, PAGE.bundle, PAGE.route);
    expect(list.map((c) => [c.authorName, c.body.slice(0, 7)])).toEqual([
      ["Ada", "The num"],
      ["root", "Agreed."],
    ]);
    expect(commentsOn(bob, PAGE.bundle, "other")).toEqual([]);
    expect(commentCounts(bob, "shop").get("metrics/revenue")).toBe(2);
  });

  it("are neither read nor written by agents or readers who are not signed in", () => {
    addComment(ada, PAGE, "Hello");
    expect(commentsOn(null, PAGE.bundle, PAGE.route)).toEqual([]);
    expect(commentsOn(bot, PAGE.bundle, PAGE.route)).toEqual([]);
    expect(fails(() => addComment(bot, PAGE, "x"))).toBe("not-allowed");
    expect(fails(() => addComment(null, PAGE, "x"))).toBe("not-allowed");
  });

  it("are changed by their author only and removed by their author or an admin", () => {
    const c = addComment(ada, PAGE, "First");
    expect(fails(() => editComment(bob, c.id, "Mine now"))).toBe("not-allowed");
    expect(fails(() => editComment(admin, c.id, "Fixed"))).toBe("not-allowed");
    expect(editComment(ada, c.id, "First, edited").editedAt).not.toBeNull();
    expect(fails(() => removeComment(bob, c.id))).toBe("not-allowed");
    removeComment(admin, c.id);
    expect(fails(() => removeComment(ada, c.id))).toBe("not-found");
  });

  it("refuse an empty or too long text", () => {
    expect(fails(() => addComment(ada, PAGE, " \n "))).toBe("empty");
    expect(fails(() => addComment(ada, PAGE, "x".repeat(COMMENT_MAX + 1)))).toBe("too-long");
  });

  it("stay when their author is removed, without a name", () => {
    addComment(ada, PAGE, "Still here");
    removeAccount(admin, ada.id);
    const [c] = commentsOn(bob, PAGE.bundle, PAGE.route);
    expect(c.author).toBeNull();
    expect(c.authorName).toBeNull();
  });
});
