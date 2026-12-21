import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import { createAccount, createApiKey } from "@okfmono/okf-accounts/users";
import { StdioKeyRejected, serveMcpOverStdio, stdioAccount } from "../src/mcp-stdio";
import { PASSWORD, cleanUp, idOf, setAccounts, tempDir } from "../../../test-support/helpers";

/** MCP over stdio: one account for the life of the process, an agent by its key or a guest. */

let forget: () => void = () => {};
beforeEach(async () => {
  forget = await setAccounts(tempDir("mcp-stdio"));
});
afterEach(() => {
  forget();
  cleanUp();
});

async function keyOf(username: string, role: "agent" | "user") {
  await createAccount({ name: username, username, password: PASSWORD, role });
  return createApiKey(await idOf(username), "Key", "Key").catch(() => null);
}

async function toolsFor(apiKey: string | null): Promise<string[]> {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  const handle = await serveMcpOverStdio({
    name: "okf-test",
    version: "0.0.0",
    apiKey,
    transport: serverSide,
  });
  const client = new Client({ name: "test", version: "0.0.0" });
  await client.connect(clientSide);
  try {
    return (await client.listTools()).tools.map((t) => t.name);
  } finally {
    await client.close();
    await handle.close();
  }
}

describe("MCP over stdio", () => {
  it("serves an agent with its key, comment tools included", async () => {
    const key = await keyOf("bot", "agent");
    expect(await stdioAccount(key)).toMatchObject({ username: "bot", role: "agent" });
    const tools = await toolsFor(key);
    expect(tools).toContain("list_bundles");
    expect(tools).toContain("comment_on_page");
  });

  it("serves a guest without a key, with the reading tools only", async () => {
    expect(await stdioAccount(null)).toBeNull();
    expect(await stdioAccount("  ")).toBeNull();
    const tools = await toolsFor(null);
    expect(tools).toContain("list_bundles");
    expect(tools).not.toContain("comment_on_page");
    expect(tools).not.toContain("list_comments");
  });

  it("refuses a key that is wrong", async () => {
    const error = await stdioAccount("okfa_not-a-key").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(StdioKeyRejected);
  });
});
