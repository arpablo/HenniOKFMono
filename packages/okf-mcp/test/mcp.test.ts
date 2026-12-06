import path from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { SkillsClient } from "@modelcontextprotocol/client/ext/skills";
import { Client as LegacyClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport as LegacyTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import { pageUri } from "@okfmono/okf-mcp/server";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The MCP server over the index of the fixtures, reached through its HTTP
 * handler by the client of the current SDK on the 2026-07-28 protocol, by the
 * same client on the 2025 protocol, and by the client of SDK 1.
 */

const URL_ = new URL("http://localhost/api/mcp");
const TOKEN = "okfa_test-token";
const USER_TOKEN = "okfa_user-token";
let restore: () => void;
const handler = createOkfMcpHandler({
  name: "okf-test",
  version: "1.0.0",
  identify: async (request) => {
    const header = request.headers.get("authorization");
    if (header === `Bearer ${TOKEN}`) {
      return { id: "agent-1", username: "agent", via: "apiKey", mayUseMcp: true };
    }
    if (header === `Bearer ${USER_TOKEN}`) {
      return { id: "user-1", username: "lena", via: "apiKey", mayUseMcp: false };
    }
    if (request.headers.get("cookie") === "session=1") {
      return { id: "agent-1", username: "agent", via: "session", mayUseMcp: true };
    }
    return null;
  },
  skills: {
    "house-rules/SKILL.md":
      "---\nname: house-rules\ndescription: The rules of this house.\n---\n\nBe brief.\n",
  },
});
const fetchVia: typeof fetch = (input, init) => handler.fetch(new Request(input, init));

beforeAll(() => {
  const dir = tempDir("mcp");
  restore = setIndex(dir);
  const locations = ["okf-acme-retail", "okf-appendix-a"].map((name) => ({
    name,
    directory: name,
    root: path.join(FIXTURES, name),
    source: "",
    location: name,
    commit: null,
    rank: 0,
  }));
  buildIndex(locations, path.join(dir, "index.sqlite"));
});
afterAll(async () => {
  await handler.close();
  restore();
  cleanUp();
});

const auth = { token: async () => TOKEN };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tools answer JSON of known shape
const json = (r: { structuredContent?: unknown }) => r.structuredContent as Record<string, any>;

async function modern() {
  const client = new Client(
    { name: "test", version: "1" },
    { versionNegotiation: { mode: { pin: "2026-07-28" } } },
  );
  await client.connect(
    new StreamableHTTPClientTransport(URL_, { fetch: fetchVia, authProvider: auth }),
  );
  return client;
}

describe("the gate", () => {
  const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} });
  const post = (extra: Record<string, string>) =>
    handler.fetch(
      new Request(URL_, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          ...extra,
        },
        body,
      }),
    );

  it("answers 401 without an API key, also with a session", async () => {
    for (const extra of [
      {},
      { authorization: "Bearer wrong" },
      { cookie: "session=1" },
    ] as Record<string, string>[]) {
      expect((await post(extra)).status, JSON.stringify(extra)).toBe(401);
    }
  });

  it("answers 403 to the key of an account that may not use MCP", async () => {
    expect((await post({ authorization: `Bearer ${USER_TOKEN}` })).status).toBe(403);
  });

  it("answers 413 to a body over 16 MB", async () => {
    const response = await post({
      authorization: `Bearer ${TOKEN}`,
      "content-length": String(17 * 1024 * 1024),
    });
    expect(response.status).toBe(413);
  });

  it("takes only POST", async () => {
    for (const method of ["GET", "DELETE"]) {
      const response = await handler.fetch(new Request(URL_, { method }));
      expect(response.status, method).toBe(405);
      expect(response.headers.get("allow")).toBe("POST");
    }
  });
});

describe("the current protocol", () => {
  it("negotiates 2026-07-28 and lists the read-only tools", async () => {
    const client = await modern();
    expect(client.getNegotiatedProtocolVersion()).toBe("2026-07-28");
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual([
      "bundle_outline",
      "list_bundles",
      "list_tags",
      "page_links",
      "pages_with_tag",
      "read_page",
      "search",
    ]);
    for (const t of tools) expect(t.annotations?.readOnlyHint).toBe(true);
    await client.close();
  });

  it("lists, searches and reads", async () => {
    const client = await modern();
    const bundles = json(
      await client.callTool({ name: "list_bundles", arguments: {} }),
    ).bundles;
    expect(bundles.map((b: { bundle: string }) => b.bundle).sort()).toEqual([
      "okf-acme-retail",
      "okf-appendix-a",
    ]);
    const found = json(
      await client.callTool({
        name: "search",
        arguments: { query: "revenue", bundle: "okf-acme-retail" },
      }),
    );
    expect(found.total).toBeGreaterThan(0);
    const hit = found.hits[0];
    expect(hit.route).toBeTruthy();
    const page = json(
      await client.callTool({
        name: "read_page",
        arguments: { bundle: hit.bundle, route: hit.route },
      }),
    );
    expect(page.text).toContain("---");
    expect(page.title).toBe(hit.title);
    expect(Array.isArray(page.linksTo)).toBe(true);
    const missing = await client.callTool({
      name: "read_page",
      arguments: { bundle: "nowhere", route: "x" },
    });
    expect(missing.isError).toBe(true);
    const tags = json(
      await client.callTool({ name: "list_tags", arguments: { bundle: "okf-acme-retail" } }),
    );
    expect(tags.tags.find((t: { tag: string }) => t.tag === "finance")?.count).toBe(7);
    const resource = await client.readResource({ uri: pageUri(hit.bundle, hit.route) });
    expect((resource.contents[0] as { text: string }).text).toBe(page.text);
    await client.close();
  });

  it("serves the skills of the package and of the application", async () => {
    const client = await modern();
    const skills = new SkillsClient(client);
    expect(skills.supported).toBe(true);
    const listing = await skills.list();
    const names = listing.skills.map((s) => s.frontmatter.name).sort();
    expect(names).toEqual(["house-rules", "okf-reading"]);
    const reading = listing.skills.find((s) => s.frontmatter.name === "okf-reading")!;
    const file = await skills.read(reading);
    expect(JSON.stringify(file)).toContain("read_page");
    await client.close();
  });
});

describe("the 2025 protocol", () => {
  it("serves the current SDK's client in its 2025 mode", async () => {
    const client = new Client({ name: "test", version: "1" });
    await client.connect(
      new StreamableHTTPClientTransport(URL_, { fetch: fetchVia, authProvider: auth }),
    );
    expect(client.getNegotiatedProtocolVersion()).toBe("2025-11-25");
    const found = await client.callTool({ name: "search", arguments: { query: "margin" } });
    expect(json(found).total).toBeGreaterThan(0);
    await client.close();
  });

  it("serves the client of SDK 1", async () => {
    const client = new LegacyClient({ name: "old", version: "1" });
    await client.connect(
      new LegacyTransport(URL_, {
        fetch: fetchVia,
        requestInit: { headers: { authorization: `Bearer ${TOKEN}` } },
      }),
    );
    const { tools } = await client.listTools();
    expect(tools.some((t) => t.name === "read_page")).toBe(true);
    const result = (await client.callTool({ name: "list_bundles", arguments: {} })) as {
      structuredContent?: unknown;
    };
    expect(json(result).bundles).toHaveLength(2);
    await client.close();
  });
});
