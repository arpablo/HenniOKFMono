import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { configureLimits } from "@okfmono/okf-accounts/limits";
import { createAccount, createApiKey } from "@okfmono/okf-accounts/users";
import { configureMcpPublic } from "../src/mcp-public";
import { mcpRoute } from "../src/mcp-route";
import { PASSWORD, cleanUp, idOf, setAccounts, tempDir } from "../../../test-support/helpers";

/** The limit of `/mcp`: per account of an API key, before the server sees the request. */

let forget: () => void = () => {};
beforeEach(async () => {
  forget = await setAccounts(tempDir("mcp-route"));
});
afterEach(() => {
  configureMcpPublic(false);
  forget();
  cleanUp();
});

const route = mcpRoute({ name: "okf-test", version: "0.0.0" });

const call = (key: string | null, address?: string) =>
  route.POST(
    new Request("http://localhost/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...(key ? { authorization: `Bearer ${key}` } : {}),
        ...(address ? { "x-forwarded-for": `203.0.113.9, ${address}` } : {}),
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

describe("MCP without a key (OKF_MCP_PUBLIC)", () => {
  it("is refused with 401 while the setting is off", async () => {
    configureMcpPublic(false);
    expect((await call(null, "198.51.100.1")).status).toBe(401);
  });

  it("is served and limited per address, the last address the proxy added", async () => {
    configureMcpPublic(true);
    configureLimits({ mcpGuest: 2, mcp: 5 });
    // Without an index the server answers 503; the limit counts the request all the same.
    expect((await call(null, "198.51.100.1")).status).toBe(503);
    expect((await call(null, "198.51.100.1")).status).toBe(503);
    const third = await call(null, "198.51.100.1");
    expect(third.status).toBe(429);
    expect(third.headers.get("retry-after")).toMatch(/^[1-9][0-9]*$/);
    expect((await call(null, "198.51.100.2")).status).toBe(503);
    // An agent with its key keeps its own limit.
    await createAccount({ name: "bot", username: "bot", password: PASSWORD, role: "agent" });
    const bot = await createApiKey(await idOf("bot"), "Key", "Key");
    expect((await call(bot, "198.51.100.1")).status).not.toBe(429);
  });

  it("still refuses a wrong key with 401", async () => {
    configureMcpPublic(true);
    expect((await call("okfa_wrong", "198.51.100.3")).status).toBe(401);
  });
});
