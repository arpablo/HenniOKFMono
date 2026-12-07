import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { identify } from "@okfmono/okf-accounts/users";
import type { McpCaller } from "@okfmono/okf-mcp/comments";
import { mcpComments } from "../src/mcp-route";
import { cleanUp, setAccounts, signInAs, tempDir } from "../../../test-support/helpers";

/** The comments of the MCP tools, acting as the account of the key, on a fresh database. */

let forget: () => void = () => {};
beforeEach(async () => {
  forget = await setAccounts(tempDir("mcp-comments"));
});
afterEach(() => {
  forget();
  cleanUp();
});

const caller = async (
  role: "user" | "admin" | "agent",
  username: string,
): Promise<McpCaller> => {
  const who = (await identify(new Headers(await signInAs(role, username))))!;
  return { id: who.id, username, via: "apiKey", mayUseMcp: role === "agent", account: who };
};
const PAGE = { bundle: "shop", route: "metrics", pageTitle: "Metrics" };

describe("the comments over MCP", () => {
  it("write, list, read and answer as the agent; archived ones only on asking", async () => {
    const ada = mcpComments(await caller("user", "ada"))!;
    const bot = mcpComments(await caller("agent", "bot"))!;
    const first = await ada.create({ ...PAGE, text: "Which year?" });
    if ("error" in first) throw new Error(first.error);
    expect(first.comment).toMatchObject({ kind: "page", element: "", name: "Test ada" });

    const listed = await bot.list({ page: null, state: "open" });
    expect(listed.map((c) => c.text)).toEqual(["Which year?"]);
    expect(await bot.list({ page: { bundle: "shop", route: "other" }, state: "all" })).toEqual(
      [],
    );
    expect(await bot.list({ page: null, state: "archived" })).toEqual([]);

    const replied = await bot.reply(first.comment.id, "2026.");
    expect("comment" in replied && replied.comment.history.map((h) => h.name)).toEqual([
      "Test bot",
    ]);
    expect(await bot.reply(9999, "x")).toEqual({ error: "This comment does not exist." });
    expect((await bot.get(first.comment.id))?.text).toBe("Which year?");

    const own = await bot.create({ ...PAGE, text: "A source is missing." });
    expect("comment" in own && own.comment.name).toBe("Test bot");
    expect((await ada.list({ page: null, state: "all" })).map((c) => c.text)).toEqual([
      "Which year?",
    ]);
    expect(await ada.get("comment" in own ? own.comment.id : 0)).toBeNull();
  });

  it("are no store for a caller without an account", () => {
    expect(mcpComments({ id: "x", username: "x", via: "apiKey", mayUseMcp: true })).toBeNull();
  });
});
