import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "@modelcontextprotocol/client";
import { InMemoryTransport } from "@modelcontextprotocol/server";
import { serveMcpOverStdio } from "../src/mcp-stdio";
import { cleanUp, setAccounts, tempDir } from "../../../test-support/helpers";

/** MCP over stdio: one client that reads as a guest. */

let forget: () => void = () => {};
beforeEach(async () => {
  forget = await setAccounts(tempDir("mcp-stdio"));
});
afterEach(() => {
  forget();
  cleanUp();
});

describe("MCP over stdio", () => {
  it("serves the reading tools to a client without a key", async () => {
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
    const handle = await serveMcpOverStdio({
      name: "okf-test",
      version: "0.0.0",
      transport: serverSide,
    });
    const client = new Client({ name: "test", version: "0.0.0" });
    await client.connect(clientSide);
    try {
      const tools = (await client.listTools()).tools.map((t) => t.name);
      expect(tools).toContain("list_bundles");
      expect(tools).toContain("search");
      expect(tools).not.toContain("comment_on_page");
      expect(tools).not.toContain("list_comments");
    } finally {
      await client.close();
      await handle.close();
    }
  });
});
