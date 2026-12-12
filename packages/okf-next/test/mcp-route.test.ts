import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { configureLimits } from "@okfmono/okf-accounts/limits";
import { createAccount, createApiKey } from "@okfmono/okf-accounts/users";
import { mcpRoute } from "../src/mcp-route";
import { PASSWORD, cleanUp, idOf, setAccounts, tempDir } from "../../../test-support/helpers";

/** The limit of `/mcp`: per account of an API key, before the server sees the request. */

let forget: () => void = () => {};
beforeEach(async () => {
  forget = await setAccounts(tempDir("mcp-route"));
});
afterEach(() => {
  forget();
  cleanUp();
});

const route = mcpRoute({ name: "okf-test", version: "0.0.0" });

const call = (key: string | null) =>
  route.POST(
    new Request("http://localhost/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...(key ? { authorization: `Bearer ${key}` } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    }),
  );

describe("the limit of MCP", () => {
  it("refuses more requests of an agent per minute than the limit with 429", async () => {
    configureLimits({ mcp: 2 });
    for (const username of ["bot", "other"]) {
      await createAccount({ name: username, username, password: PASSWORD, role: "agent" });
    }
    const bot = await createApiKey(await idOf("bot"), "Key", "Key");
    const other = await createApiKey(await idOf("other"), "Key", "Key");
    // Without an index the server answers 503; the limit counts the request all the same.
    expect((await call(bot)).status).not.toBe(429);
    expect((await call(bot)).status).not.toBe(429);
    const third = await call(bot);
    expect(third.status).toBe(429);
    expect(third.headers.get("retry-after")).toMatch(/^[1-9][0-9]*$/);
    expect((await call(other)).status).not.toBe(429);
    // A request without a key is refused as before, not limited.
    expect((await call(null)).status).toBe(401);
  });
});
