import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/client";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { SkillsClient } from "@modelcontextprotocol/client/ext/skills";
import { Client as LegacyClient } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport as LegacyTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import type { McpComment, McpComments } from "@okfmono/okf-mcp/comments";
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

/**
 * A store of comments in memory, as an application would hand it over: the
 * agent sees every comment, the reader none, and a comment of a bundle the
 * agent may not see stays hidden.
 */
const kept: McpComment[] = [];
const commentOf = (c: Partial<McpComment> & Pick<McpComment, "bundle" | "route">) => {
  const at = new Date(Date.UTC(2026, 11, 1, 0, kept.length)).toISOString();
  const comment: McpComment = {
    id: kept.length + 1,
    pageTitle: c.route,
    element: "",
    kind: "page",
    excerpt: "",
    text: "",
    name: "Lena",
    state: "open",
    created: at,
    changed: at,
    history: [],
    ...c,
  };
  kept.push(comment);
  return comment;
};
const store: McpComments = (caller) =>
  caller.username !== "agent"
    ? null
    : {
        list: async ({ page, state, bundles, limit, offset }) => {
          const matching = kept
            .filter((c) => !page || (c.bundle === page.bundle && c.route === page.route))
            .filter((c) => state === "all" || c.state === state)
            .filter((c) => !bundles || bundles.includes(c.bundle))
            .reverse();
          return { total: matching.length, comments: matching.slice(offset, offset + limit) };
        },
        get: async (id) => kept.find((c) => c.id === id) ?? null,
        create: async ({ bundle, route, pageTitle, text }) => ({
          comment: commentOf({ bundle, route, pageTitle, text, name: "Agent" }),
        }),
        reply: async (id, text) => {
          const c = kept.find((k) => k.id === id)!;
          if (c.state === "archived") return { error: "The comment is archived." };
          c.history.push({ at: c.changed, name: "Agent", text });
          return { comment: c };
        },
      };
const commenting = createOkfMcpHandler({
  name: "okf-test",
  version: "1.0.0",
  identify: async (request) =>
    request.headers.get("authorization") === `Bearer ${TOKEN}`
      ? { id: "agent-1", username: "agent", via: "apiKey", mayUseMcp: true }
      : null,
  bundles: () => new Set(["okf-acme-retail"]),
  comments: store,
});

const EXAMPLES = fileURLToPath(new URL("../../../examples", import.meta.url));
/** The two manuals of the espresso machine under the Structured Concept Profile. */
const PROFILED = ["fina-s1-scp", "fina-s2-scp"];

beforeAll(() => {
  const dir = tempDir("mcp");
  restore = setIndex(
    dir,
    Object.fromEntries(PROFILED.map((name) => [name, path.join(EXAMPLES, name)])),
  );
  const locations = ["okf-acme-retail", "okf-appendix-a", ...PROFILED].map((name) => ({
    name,
    directory: name,
    root: PROFILED.includes(name) ? path.join(EXAMPLES, name) : path.join(FIXTURES, name),
    source: "",
    location: name,
    commit: null,
    rank: 0,
  }));
  buildIndex(locations, path.join(dir, "index.sqlite"));
});
afterAll(async () => {
  await handler.close();
  await commenting.close();
  restore();
  cleanUp();
});

const auth = { token: async () => TOKEN };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tools answer JSON of known shape
const json = (r: { structuredContent?: unknown }) => r.structuredContent as Record<string, any>;

async function modern(via: typeof fetch = fetchVia) {
  const client = new Client(
    { name: "test", version: "1" },
    { versionNegotiation: { mode: { pin: "2026-07-28" } } },
  );
  await client.connect(
    new StreamableHTTPClientTransport(URL_, { fetch: via, authProvider: auth }),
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
      "bundle_hazards",
      "bundle_maps",
      "bundle_outline",
      "find_concept",
      "list_bundles",
      "list_findings",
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
      "fina-s1-scp",
      "fina-s2-scp",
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

  it("lists the findings of a bundle, narrowed by severity, code and route", async () => {
    const client = await modern();
    const call = async (args: Record<string, unknown>) =>
      client.callTool({ name: "list_findings", arguments: args });
    const all = json(await call({ bundle: "okf-appendix-a" }));
    const { counts } = all;
    expect(all.total).toBe(counts.error + counts.warning + counts.info);
    expect(all.total).toBeGreaterThan(0);
    expect(typeof all.conformant).toBe("boolean");
    const first = all.findings[0];
    expect(Object.keys(first).sort()).toEqual([
      "code",
      "file",
      "line",
      "route",
      "rule",
      "severity",
      "text",
    ]);
    const some = json(await call({ bundle: "okf-appendix-a", severity: first.severity }));
    expect(some.total).toBe(counts[first.severity]);
    const one = json(await call({ bundle: "okf-appendix-a", code: first.code }));
    expect(one.findings.every((f: { code: string }) => f.code === first.code)).toBe(true);
    const onPage = all.findings.find((f: { route: string | null }) => f.route !== null);
    if (onPage) {
      const page = json(await call({ bundle: "okf-appendix-a", route: onPage.route }));
      expect(page.findings.every((f: { file: string }) => f.file === onPage.file)).toBe(true);
    }
    for (const args of [
      { bundle: "nowhere" },
      { bundle: "okf-appendix-a", code: "no-such-code" },
      { bundle: "okf-appendix-a", route: "no/such/page" },
    ]) {
      expect((await call(args)).isError, JSON.stringify(args)).toBe(true);
    }
    await client.close();
  });

  it("gives the concept of a page, its places and the maps of a bundle", async () => {
    const client = await modern();
    const call = async (name: string, args: Record<string, unknown>) =>
      json(await client.callTool({ name, arguments: args }));
    const bundles = (await call("list_bundles", {})).bundles;
    expect(bundles.find((b: { bundle: string }) => b.bundle === "fina-s1-scp").profile).toEqual(
      {
        name: "OKF Structured Concept Profile",
        version: "0.2",
        lang: "en",
      },
    );
    expect(
      bundles.find((b: { bundle: string }) => b.bundle === "okf-acme-retail").profile,
    ).toBeNull();

    // A page the two manuals share: one id, a copy in the other bundle.
    const shared = await call("read_page", {
      bundle: "fina-s1-scp",
      route: "faults/troubleshooting",
    });
    expect(shared.concept).toMatchObject({ revision: 1, lang: "en" });
    expect(shared.concept.id).toMatch(/^urn:uuid:/);
    expect(shared.concept.copies).toEqual([
      {
        bundle: "fina-s2-scp",
        route: "faults/troubleshooting",
        title: expect.any(String),
        revision: 1,
      },
    ]);
    const places = await call("find_concept", { id: shared.concept.id });
    expect(places.places.map((p: { bundle: string }) => p.bundle).sort()).toEqual([
      "fina-s1-scp",
      "fina-s2-scp",
    ]);
    expect(
      (await client.callTool({ name: "find_concept", arguments: { id: "urn:example:none" } }))
        .isError,
    ).toBe(true);

    // A page of the Fina S2 that differs: its variant in the Fina S1.
    const variant = await call("read_page", {
      bundle: "fina-s2-scp",
      route: "about-this-manual",
    });
    expect(variant.concept.relations).toEqual([
      {
        name: "variant-of",
        bundle: "fina-s1-scp",
        route: "about-this-manual",
        title: "About this manual",
      },
    ]);
    expect(
      (await call("read_page", { bundle: "okf-acme-retail", route: "" })).concept,
    ).toBeNull();

    const maps = (await call("bundle_maps", { bundle: "fina-s1-scp" })).maps;
    expect(maps.map((m: { route: string }) => m.route)).toEqual(["first-espresso"]);
    expect(maps[0].entries[0]).toEqual({
      title: "Basic safety instructions",
      route: "safety/basic-safety-instructions",
      entries: [],
    });
    expect((await call("bundle_maps", { bundle: "okf-acme-retail" })).maps).toEqual([]);

    // The hazards of a page, the gravest first, and those of a bundle.
    const safety = await call("read_page", {
      bundle: "fina-s1-scp",
      route: "safety/basic-safety-instructions",
    });
    expect(safety.hazards.map((h: { level: string }) => h.level)).toEqual([
      "danger",
      "warning",
      "caution",
    ]);
    expect(safety.hazards[0]).toEqual({
      level: "danger",
      title: "Danger to life from electric shock",
      description: expect.stringContaining("fatal electric shock"),
      bundle: "fina-s1-scp",
      route: "safety/hazards/danger-to-life-from-electric-shock",
      uri: expect.stringContaining("okf://page/fina-s1-scp/"),
    });
    expect(shared.hazards).toEqual([]);

    // The embeds of a page: what it takes in, and its body with those texts set in.
    expect(safety.embeds.map((e: { route: string }) => e.route)).toEqual([
      "safety/hazards/danger-to-life-from-electric-shock",
      "safety/hazards/risk-of-scalding-from-steam-and-hot-water",
      "safety/hazards/risk-of-burns-from-hot-surfaces",
    ]);
    expect(safety.embeds[0]).toEqual({
      route: "safety/hazards/danger-to-life-from-electric-shock",
      title: "Danger to life from electric shock",
      section: null,
      line: 21,
      uri: expect.stringContaining("okf://page/fina-s1-scp/"),
    });
    expect(safety.resolved).toBeUndefined();
    expect(safety.text).toContain('(hazards/danger-to-life-from-electric-shock.md "embed")');
    const resolved = await call("read_page", {
      bundle: "fina-s1-scp",
      route: "safety/basic-safety-instructions",
      resolved: true,
    });
    expect(resolved.text).toBe(safety.text);
    expect(resolved.resolved).toContain(
      "<!-- embed: safety/hazards/danger-to-life-from-electric-shock.md -->",
    );
    expect(resolved.resolved).toContain(
      "<!-- /embed: safety/hazards/risk-of-burns-from-hot-surfaces.md -->",
    );
    expect(resolved.resolved).not.toContain('"embed")');
    expect(shared.embeds).toEqual([]);
    const hazards = (await call("bundle_hazards", { bundle: "fina-s1-scp" })).hazards;
    expect(hazards.length).toBe(15);
    expect(hazards[0]).toMatchObject({
      level: "danger",
      appliesTo: [
        {
          bundle: "fina-s1-scp",
          route: "safety/basic-safety-instructions",
          title: "Basic safety instructions",
        },
        // The copy of the hazard in the other manual belongs to its page there.
        {
          bundle: "fina-s2-scp",
          route: "safety/basic-safety-instructions",
          title: "Basic safety instructions",
        },
      ],
    });
    expect((await call("bundle_hazards", { bundle: "okf-acme-retail" })).hazards).toEqual([]);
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
    expect(json(result).bundles).toHaveLength(4);
    await client.close();
  });
});

describe("the comments", () => {
  const via: typeof fetch = (input, init) => commenting.fetch(new Request(input, init));

  it("are no tools where the application keeps none", async () => {
    const client = await modern();
    const { tools } = await client.listTools();
    expect(tools.some((t) => t.name.includes("comment"))).toBe(false);
    await client.close();
  });

  it("are listed, read, written and answered as the account of the key", async () => {
    kept.length = 0;
    const route = "tables/orders";
    commentOf({ bundle: "okf-acme-retail", route, text: "Which currency?" });
    commentOf({ bundle: "okf-acme-retail", route: "x", text: "Done.", state: "archived" });
    commentOf({ bundle: "okf-appendix-a", route: "y", text: "Hidden bundle." });
    const client = await modern(via);
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name);
    for (const name of [
      "list_comments",
      "get_comment",
      "comment_on_page",
      "reply_to_comment",
    ]) {
      expect(names, name).toContain(name);
    }
    const writes = tools.filter((t) => !t.annotations?.readOnlyHint).map((t) => t.name);
    expect(writes.sort()).toEqual(["comment_on_page", "reply_to_comment"]);

    const open = json(await client.callTool({ name: "list_comments", arguments: {} }));
    expect(open.total).toBe(1);
    expect(open.comments[0]).toMatchObject({
      id: 1,
      text: "Which currency?",
      author: "Lena",
      state: "open",
      place: { kind: "page", element: null },
    });
    const all = json(
      await client.callTool({ name: "list_comments", arguments: { state: "all", limit: 1 } }),
    );
    expect(all.total).toBe(2);
    expect(all.comments).toHaveLength(1);
    const hidden = await client.callTool({ name: "get_comment", arguments: { id: 3 } });
    expect(hidden.isError).toBe(true);
    const lone = await client.callTool({ name: "list_comments", arguments: { route } });
    expect(lone.isError).toBe(true);

    const replied = json(
      await client.callTool({ name: "reply_to_comment", arguments: { id: 1, text: "Euro." } }),
    );
    expect(replied.comment.replies).toEqual([
      { at: expect.any(String), author: "Agent", text: "Euro." },
    ]);
    const refused = await client.callTool({
      name: "reply_to_comment",
      arguments: { id: 2, text: "Again." },
    });
    expect(refused.isError).toBe(true);
    expect(JSON.stringify(refused.content)).toContain("archived");

    const hit = json(
      await client.callTool({
        name: "search",
        arguments: { query: "revenue", bundle: "okf-acme-retail" },
      }),
    ).hits[0];
    const created = json(
      await client.callTool({
        name: "comment_on_page",
        arguments: { bundle: hit.bundle, route: hit.route, text: "A source is missing." },
      }),
    ).comment;
    expect(created).toMatchObject({ author: "Agent", pageTitle: hit.title, route: hit.route });
    expect(created.uri).toBe(pageUri(hit.bundle, hit.route));
    const nowhere = await client.callTool({
      name: "comment_on_page",
      arguments: { bundle: "okf-appendix-a", route: "y", text: "No." },
    });
    expect(nowhere.isError).toBe(true);
    await client.close();
  });

  it("reach the 2025 protocol too", async () => {
    const client = new LegacyClient({ name: "old", version: "1" });
    await client.connect(
      new LegacyTransport(URL_, {
        fetch: via,
        requestInit: { headers: { authorization: `Bearer ${TOKEN}` } },
      }),
    );
    const { tools } = await client.listTools();
    expect(tools.some((t) => t.name === "list_comments")).toBe(true);
    await client.close();
  });
});
