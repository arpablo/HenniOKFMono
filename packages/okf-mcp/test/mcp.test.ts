import { readFileSync } from "node:fs";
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
import { pageByRoute } from "@okfmono/okf-index/read";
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
const BASE = "https://docs.example.org";
const handler = createOkfMcpHandler({
  name: "okf-test",
  version: "1.0.0",
  base: () => BASE,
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
        create: async ({ bundle, route, pageTitle, section, text }) => ({
          comment: commentOf({
            bundle,
            route,
            pageTitle,
            text,
            name: "Agent",
            ...(section ? { ...section, kind: "heading" } : {}),
          }),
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
  base: () => "https://viewer.example",
});

const EXAMPLES = fileURLToPath(new URL("../../../examples", import.meta.url));

/** The number, counted from 1, of the first line of a file that contains a text. */
function lineOf(file: string, text: string): number {
  const index = readFileSync(file, "utf8")
    .split("\n")
    .findIndex((line) => line.includes(text));
  if (index < 0) throw new Error(`${text} is not in ${file}`);
  return index + 1;
}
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
      "bundle_overview",
      "find_concept",
      "list_bundles",
      "list_findings",
      "read_image",
      "read_page",
      "read_skill",
      "recent_changes",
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
    const overview = json(
      await client.callTool({
        name: "bundle_overview",
        arguments: { bundle: "okf-acme-retail" },
      }),
    );
    expect(overview.tags.find((t: { tag: string }) => t.tag === "finance")?.count).toBe(7);
    expect(overview.tags[0].tag).toBe("finance");
    expect(overview.types.find((t: { type: string }) => t.type === "Metric")?.count).toBe(3);
    expect(overview.pages).toBeGreaterThan(overview.concepts - 1);
    expect(typeof overview.conformant).toBe("boolean");
    expect(Object.keys(overview.findings).sort()).toEqual(["error", "info", "warning"]);
    expect(
      overview.outline.some((n: { route: string | null }) => n.route === "metrics/revenue"),
    ).toBe(true);
    const resource = await client.readResource({ uri: pageUri(hit.bundle, hit.route) });
    expect((resource.contents[0] as { text: string }).text).toBe(page.text);
    await client.close();
  });

  it("gives every page it names its link for people, never only the resource", async () => {
    const client = await modern();
    expect(client.getInstructions()).toContain("link it with its url");
    const call = async (name: string, args: Record<string, unknown>) =>
      json(await client.callTool({ name, arguments: args }));
    // Whatever names a page by its route carries the link beside it.
    const check = (value: unknown): number => {
      if (Array.isArray(value)) return value.reduce((n: number, v) => n + check(v), 0);
      if (value === null || typeof value !== "object") return 0;
      const o = value as Record<string, unknown>;
      let n = Object.values(o).reduce((sum: number, v) => sum + check(v), 0);
      if (typeof o.route === "string") {
        expect(o.url, JSON.stringify(o).slice(0, 200)).toMatch(
          /^https:\/\/docs\.example\.org\/read\/[^/]+/,
        );
        expect(o.url).toContain(o.route);
        n++;
      }
      return n;
    };
    const bundle = "fina-s1-scp";
    const page = await call("read_page", { bundle, route: "faults/troubleshooting" });
    for (const [name, args] of [
      ["search", { query: "descaling" }],
      ["search", { bundle }],
      ["read_page", { bundle, route: "safety/basic-safety-instructions" }],
      ["read_page", { bundle: "okf-acme-retail", route: "metrics/gross-margin-legacy" }],
      ["bundle_overview", { bundle }],
      ["bundle_maps", { bundle }],
      ["bundle_hazards", { bundle }],
      ["find_concept", { id: page.concept.id }],
      ["recent_changes", {}],
      ["list_findings", { bundle: "okf-appendix-a" }],
    ] as [string, Record<string, unknown>][]) {
      expect(check(await call(name, args)), name).toBeGreaterThan(0);
    }
    expect((await call("list_bundles", {})).bundles[0].url).toMatch(/^https:.*\/bundles\//);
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
      "url",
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
        url: `${BASE}/read/fina-s2-scp/faults/troubleshooting`,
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
        url: `${BASE}/read/fina-s1-scp/about-this-manual`,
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
      url: `${BASE}/read/fina-s1-scp/safety/basic-safety-instructions`,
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
      url: `${BASE}/read/fina-s1-scp/safety/hazards/danger-to-life-from-electric-shock`,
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
      // Counted from the example itself, so a change of its front matter keeps the test true.
      line: lineOf(
        path.join(EXAMPLES, "fina-s1-scp", "safety", "basic-safety-instructions.md"),
        "hazards/danger-to-life-from-electric-shock.md",
      ),
      url: `${BASE}/read/fina-s1-scp/safety/hazards/danger-to-life-from-electric-shock`,
      uri: expect.stringContaining("okf://page/fina-s1-scp/"),
      hazards: [],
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
          url: `${BASE}/read/fina-s1-scp/safety/basic-safety-instructions`,
        },
        // The copy of the hazard in the other manual belongs to its page there.
        {
          bundle: "fina-s2-scp",
          route: "safety/basic-safety-instructions",
          title: "Basic safety instructions",
          url: `${BASE}/read/fina-s2-scp/safety/basic-safety-instructions`,
        },
      ],
    });
    expect((await call("bundle_hazards", { bundle: "okf-acme-retail" })).hazards).toEqual([]);
    await client.close();
  });

  it("names the bundles, types and tags in the description of search", async () => {
    const client = await modern();
    const { tools } = await client.listTools();
    const description = tools.find((t) => t.name === "search")!.description!;
    expect(description).toContain("Bundles: ");
    expect(description).toContain("okf-acme-retail");
    expect(description).toContain("Procedure (32)");
    expect(description).toContain("finance (10)");
    expect(description).toContain("more (bundle_overview)");
    await client.close();
  });

  it("answers a whole question with the pages that hold any of its words", async () => {
    const client = await modern();
    const call = async (query: string) =>
      json(
        await client.callTool({
          name: "search",
          arguments: { query, bundle: "okf-acme-retail" },
        }),
      );
    const word = await call("revenue");
    expect(word.mode).toBe("all-words");
    const question = await call("How is the revenue of a zzzabsent computed?");
    expect(question.mode).toBe("any-word");
    expect(question.total).toBeGreaterThan(0);
    expect(question.hits.map((h: { route: string }) => h.route)).toContain("metrics/revenue");
    const { tools } = await client.listTools();
    expect(tools.find((t) => t.name === "search")!.description).toContain("any-word");
    await client.close();
  });

  it("reports the semantic ranking as off where the application hands none in", async () => {
    const client = await modern();
    const found = json(
      await client.callTool({ name: "search", arguments: { query: "revenue" } }),
    );
    expect(found.semantic).toBe("off");
    await client.close();
  });

  describe("with a semantic ranking", () => {
    // What the ranking of the application answers, set by each test.
    let state: "indexing" | "unavailable" | "ready" = "ready";
    let close: Array<{ bundle: string; route: string; start: number }> | null = [];
    const asked: Array<{ query: string; limit: number }> = [];
    const ranking = createOkfMcpHandler({
      name: "okf-test",
      version: "1.0.0",
      identify: async () => ({
        id: "agent-1",
        username: "agent",
        via: "apiKey",
        mayUseMcp: true,
      }),
      bundles: () => new Set(["okf-acme-retail", "fina-s1-scp"]),
      semantic: {
        state: () => state,
        rank: async (query, allowed, limit) => {
          asked.push({ query, limit });
          if (!close) return null;
          return close.flatMap((c) => {
            const page = pageByRoute(c.bundle, c.route);
            return page && allowed(c.bundle, page.pageId)
              ? [{ bundle: c.bundle, pageId: page.pageId, start: c.start }]
              : [];
          });
        },
      },
    });
    afterAll(() => ranking.close());
    const via: typeof fetch = (input, init) => ranking.fetch(new Request(input, init));
    const call = async (args: Record<string, unknown>) => {
      const client = await modern(via);
      const found = json(await client.callTool({ name: "search", arguments: args }));
      await client.close();
      return found;
    };
    const routes = (found: ReturnType<typeof json>) =>
      found.hits.map((h: { route: string }) => h.route) as string[];

    it("mixes in the pages close in meaning and says hybrid", async () => {
      state = "ready";
      const lexical = await (async () => {
        close = null;
        return call({ query: "revenue", bundle: "okf-acme-retail", limit: 3 });
      })();
      expect(lexical.mode).toBe("all-words");
      expect(lexical.semantic).toBe("unavailable");
      // A page the words do not find, and the second lexical hit as the closest in meaning.
      close = [
        { bundle: "okf-acme-retail", route: routes(lexical)[1], start: 0 },
        { bundle: "okf-acme-retail", route: "policies/margin-standard", start: 5 },
      ];
      const found = await call({ query: "revenue", bundle: "okf-acme-retail", limit: 3 });
      expect(found.mode).toBe("hybrid");
      expect(found.semantic).toBe("ready");
      // In both lists, second and first, it beats the page that is only first in one.
      expect(routes(found)[0]).toBe(routes(lexical)[1]);
      expect(routes(found)[1]).toBe(routes(lexical)[0]);
      expect(asked.at(-1)).toEqual({ query: "revenue", limit: 50 });
      const wide = await call({ query: "revenue", bundle: "okf-acme-retail", limit: 50 });
      expect(routes(wide)).toContain("policies/margin-standard");
      const only = wide.hits.find(
        (h: { route: string }) => h.route === "policies/margin-standard",
      );
      expect(only.excerpt.startsWith("… ")).toBe(true);
      expect(only.uri).toContain("okf-acme-retail");
      expect(wide.total).toBe(wide.hits.length);
    });

    it("answers a question no word of which stands on the page", async () => {
      state = "ready";
      close = [{ bundle: "fina-s1-scp", route: "cleaning-and-care/descaling", start: 0 }];
      const found = await call({ query: "zzzabsent qqqabsent" });
      expect(found.mode).toBe("hybrid");
      expect(routes(found)).toEqual(["cleaning-and-care/descaling"]);
    });

    it("keeps the filters and the bundles of the agent for the semantic hits too", async () => {
      state = "ready";
      close = [
        { bundle: "fina-s1-scp", route: "cleaning-and-care/descaling", start: 0 },
        // Not among the bundles of this agent.
        { bundle: "fina-s2-scp", route: "cleaning-and-care/descaling", start: 0 },
        { bundle: "okf-acme-retail", route: "metrics/gross-margin-legacy", start: 0 },
      ];
      const one = await call({ query: "zzzabsent qqqabsent", bundle: "okf-acme-retail" });
      expect(routes(one)).toEqual(["metrics/gross-margin-legacy"]);
      const all = await call({ query: "zzzabsent qqqabsent" });
      expect(all.hits.map((h: { bundle: string }) => h.bundle).sort()).toEqual([
        "fina-s1-scp",
        "okf-acme-retail",
      ]);
      const typed = await call({ query: "zzzabsent qqqabsent", type: "Metric" });
      expect(routes(typed)).toEqual(["metrics/gross-margin-legacy"]);
      const tagged = await call({ query: "zzzabsent qqqabsent", tags: ["margin"] });
      expect(routes(tagged)).toEqual(["metrics/gross-margin-legacy"]);
      // The legacy metric is deprecated.
      const current = await call({ query: "zzzabsent qqqabsent", current: true });
      expect(routes(current)).toEqual(["cleaning-and-care/descaling"]);
    });

    it("stays lexical and says why while the ranking is not ready", async () => {
      close = [{ bundle: "fina-s1-scp", route: "cleaning-and-care/descaling", start: 0 }];
      const before = asked.length;
      for (const s of ["indexing", "unavailable"] as const) {
        state = s;
        const found = await call({ query: "revenue" });
        expect(found.mode).toBe("all-words");
        expect(found.semantic).toBe(s);
        expect(found.total).toBeGreaterThan(0);
      }
      expect(asked).toHaveLength(before);
      state = "ready";
    });
  });

  it("searches by tags, and without words under a filter", async () => {
    const client = await modern();
    const call = async (args: Record<string, unknown>) =>
      client.callTool({ name: "search", arguments: args });
    const tagged = json(await call({ tags: ["Finance", "margin"] }));
    expect(tagged.hits.map((h: { route: string }) => h.route).sort()).toEqual([
      "computations/gross-margin-period",
      "metrics/gross-margin",
      "metrics/gross-margin-legacy",
      "policies/margin-standard",
    ]);
    const current = json(await call({ tags: ["margin"], current: true }));
    expect(current.hits.map((h: { route: string }) => h.route)).not.toContain(
      "metrics/gross-margin-legacy",
    );
    expect(current.total).toBe(3);
    const metrics = json(await call({ type: "Metric", bundle: "okf-acme-retail" }));
    expect(metrics.total).toBe(3);
    expect(metrics.hits[0].excerpt).toBeTruthy();
    const words = json(await call({ query: "margin", tags: ["headline-metric"] }));
    expect(words.hits.map((h: { route: string }) => h.route)).toEqual(["metrics/gross-margin"]);
    expect((await call({})).isError).toBe(true);
    await client.close();
  });

  it("reads one section of a page and names its sections and siblings", async () => {
    const client = await modern();
    const read = async (args: Record<string, unknown>) =>
      client.callTool({
        name: "read_page",
        arguments: { bundle: "okf-acme-retail", route: "skills/run-on-bq", ...args },
      });
    const whole = json(await read({}));
    const ids = whole.sections.map((s: { id: string }) => s.id);
    expect(ids).toContain("when-to-use");
    const page = `${BASE}/read/okf-acme-retail/skills/run-on-bq`;
    expect(whole.url).toBe(page);
    expect(whole.sections.find((s: { id: string }) => s.id === "steps")).toMatchObject({
      title: "Steps",
      url: `${page}#steps`,
    });
    for (const section of ["when-to-use", "When to use"]) {
      const part = json(await read({ section }));
      expect(part.section).toBe("when-to-use");
      expect(part.url).toBe(`${page}#when-to-use`);
      expect(part.text.startsWith("## When to use")).toBe(true);
      expect(part.text).not.toContain("## Steps");
    }
    expect((await read({ section: "Nowhere" })).isError).toBe(true);
    const revenue = json(
      await client.callTool({
        name: "read_page",
        arguments: { bundle: "okf-acme-retail", route: "metrics/revenue" },
      }),
    );
    const siblings = revenue.siblings.map((s: { route: string }) => s.route);
    expect(siblings).toContain("metrics/gross-margin");
    expect(siblings).not.toContain("metrics/revenue");
    await client.close();
  });

  it("names the related pages the application gives, in its order", async () => {
    const bundle = "okf-acme-retail";
    let related: (route: string) => Promise<string[] | null> = async () => [];
    const ranking = createOkfMcpHandler({
      name: "okf-test",
      version: "1.0.0",
      base: () => BASE,
      identify: async () => ({
        id: "agent-1",
        username: "agent",
        via: "apiKey",
        mayUseMcp: true,
      }),
      related: async (page, view) =>
        (await related(page.route))?.map((r) => view.pages.find((p) => p.route === r)!) ?? null,
    });
    const client = await modern((input, init) => ranking.fetch(new Request(input, init)));
    const read = async (from: typeof client, args: Record<string, unknown> = {}) =>
      json(
        await from.callTool({
          name: "read_page",
          arguments: { bundle, route: "skills/run-on-bq", ...args },
        }),
      );
    expect((await read(client)).related).toEqual([]);

    related = async (route) =>
      route === "skills/run-on-bq" ? ["policies/margin-standard", "metrics/revenue"] : [];
    const page = await read(client);
    expect(page.related.map((p: { route: string }) => p.route)).toEqual([
      "policies/margin-standard",
      "metrics/revenue",
    ]);
    const revenue = pageByRoute(bundle, "metrics/revenue")!;
    expect(page.related[1]).toEqual({
      route: "metrics/revenue",
      title: revenue.title,
      description: revenue.description,
      url: `${BASE}/read/${bundle}/metrics/revenue`,
    });
    expect((await read(client, { section: "steps" })).related).toEqual(page.related);

    // A ranking that fails takes nothing but its own list from the answer.
    related = async () => {
      throw new Error("no vectors");
    };
    const without = await read(client);
    expect(without.related).toEqual([]);
    expect(without.text).toBe(page.text);

    // Switched off in the application: no such field.
    related = async () => null;
    expect(await read(client)).not.toHaveProperty("related");
    await client.close();
    await ranking.close();

    const plain = await modern();
    expect(await read(plain)).not.toHaveProperty("related");
    await plain.close();
  });

  it("names the images of a page and gives one to look at", async () => {
    const client = await modern();
    const bundle = "fina-s1-scp";
    const read = async (args: Record<string, unknown>) =>
      json(
        await client.callTool({
          name: "read_page",
          arguments: { bundle, route: "operation/making-espresso", ...args },
        }),
      );
    const page = await read({});
    const file = "images/dosing.jpg";
    const dosing = page.images[0];
    expect(dosing).toMatchObject({
      file,
      alt: "Portafilter with freshly ground coffee on a kitchen scale",
      line: lineOf(path.join(EXAMPLES, bundle, "operation/making-espresso.md"), "dosing.jpg"),
      type: "image/jpeg",
    });
    expect(dosing.url).toContain(`${BASE}/media/${bundle}/${file}`);
    expect(dosing.width).toBeGreaterThan(0);
    // A section names only its own images.
    const part = await read({ section: dosing.section });
    expect(part.images).toEqual(
      page.images.filter((i: { section: string }) => i.section === dosing.section),
    );
    const other = page.sections.find(
      (s: { id: string }) => !page.images.some((i: { section: string }) => i.section === s.id),
    );
    expect((await read({ section: other.id })).images).toEqual([]);

    const seen = await client.callTool({ name: "read_image", arguments: { bundle, file } });
    const content = seen.content as { type: string; data?: string; mimeType?: string }[];
    expect(content.map((c) => c.type)).toEqual(["text", "image"]);
    expect(content[1].mimeType).toBe("image/jpeg");
    expect(Buffer.from(content[1].data!, "base64")).toEqual(
      readFileSync(path.join(EXAMPLES, bundle, file)),
    );
    for (const args of [
      { bundle: "nowhere", file },
      { bundle, file: "images/none.jpg" },
      { bundle, file: "../fina-s2-scp/images/dosing.jpg" },
      { bundle, file: "index.md" },
    ]) {
      expect((await client.callTool({ name: "read_image", arguments: args })).isError).toBe(
        true,
      );
    }
    await client.close();
  });

  it("names the pages changed last", async () => {
    const client = await modern();
    const call = async (args: Record<string, unknown>) =>
      json(await client.callTool({ name: "recent_changes", arguments: args }));
    const all = await call({ bundle: "okf-acme-retail" });
    const instants = all.pages.map((p: { lastChanged: string }) => p.lastChanged);
    expect(instants.length).toBeGreaterThan(3);
    expect([...instants].sort().reverse()).toEqual(instants);
    expect(all.pages.at(-1).route).toBe("metrics/gross-margin-legacy");
    const since = await call({ bundle: "okf-acme-retail", since: "2026-02-01" });
    expect(since.pages.map((p: { route: string }) => p.route)).not.toContain(
      "policies/revenue-recognition",
    );
    expect(since.pages.map((p: { route: string }) => p.route)).toContain(
      "policies/margin-standard",
    );
    expect((await call({ limit: 2 })).pages).toHaveLength(2);
    const wrong = await client.callTool({ name: "recent_changes", arguments: { since: "x" } });
    expect(wrong.isError).toBe(true);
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

describe("read_skill", () => {
  it("names the skills and the ways to them, and reads one", async () => {
    const client = await modern();
    const call = (args: Record<string, unknown>) =>
      client.callTool({ name: "read_skill", arguments: args });
    const all = json(await call({}));
    expect(all.skills.map((s: { name: string }) => s.name)).toEqual([
      "house-rules",
      "okf-reading",
    ]);
    // Without plugins of the application none are named.
    expect(all.ways.map((w: { way: string }) => w.way)).toEqual([
      "extension",
      "resources",
      "tool",
    ]);
    const uri = "skill://house-rules/SKILL.md";
    for (const skill of ["house-rules", uri]) {
      expect(json(await call({ skill }))).toMatchObject({ uri, files: ["SKILL.md"] });
    }
    // The tool and the resource give the same text.
    const resource = await client.readResource({ uri });
    expect(json(await call({ skill: uri })).text).toBe(
      (resource.contents[0] as { text: string }).text,
    );
    for (const args of [
      { skill: "nothing" },
      { file: "SKILL.md" },
      { skill: "house-rules", file: "../okf-reading/SKILL.md" },
    ]) {
      expect((await call(args)).isError, JSON.stringify(args)).toBe(true);
    }
    const { tools } = await client.listTools();
    expect(tools.find((t) => t.name === "read_skill")!.description).toContain(
      "house-rules (The rules of this house.)",
    );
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

describe("a comment on a section", () => {
  const via: typeof fetch = (input, init) => commenting.fetch(new Request(input, init));
  const page = { bundle: "okf-acme-retail", route: "skills/run-on-bq" };

  it("hangs on the heading, by its id or its words, and its url leads there", async () => {
    kept.length = 0;
    const client = await modern(via);
    const { sections } = json(await client.callTool({ name: "read_page", arguments: page }));
    const steps = sections.find((s: { id: string }) => s.id === "steps");
    expect(steps.url).toMatch(/^https:.*#steps$/);
    for (const section of ["steps", " STEPS "]) {
      const { comment } = json(
        await client.callTool({
          name: "comment_on_page",
          arguments: { ...page, section, text: "Step two is missing." },
        }),
      );
      expect(comment.place).toEqual({ kind: "heading", element: "steps", excerpt: "Steps" });
      expect(comment.url).toBe(steps.url);
    }
    const whole = json(
      await client.callTool({
        name: "comment_on_page",
        arguments: { ...page, text: "Fine." },
      }),
    );
    expect(whole.comment.place).toEqual({ kind: "page", element: null, excerpt: null });
    expect(whole.comment.url).toBe(steps.url.replace("#steps", ""));
    await client.close();
  });

  it("is refused where the page has no such section, and nothing is written", async () => {
    kept.length = 0;
    const client = await modern(via);
    const refused = await client.callTool({
      name: "comment_on_page",
      arguments: { ...page, section: "nowhere", text: "Lost." },
    });
    expect(refused.isError).toBe(true);
    expect(JSON.stringify(refused.content)).toContain("steps");
    expect(kept).toHaveLength(0);
    await client.close();
  });
});

describe("without a key", () => {
  let open = true;
  const reading = createOkfMcpHandler({
    name: "okf-test",
    version: "1.0.0",
    identify: async (request) =>
      request.headers.get("authorization") === `Bearer ${TOKEN}`
        ? { id: "agent-1", username: "agent", via: "apiKey", mayUseMcp: true }
        : null,
    comments: store,
    public: () => open,
  });
  afterAll(() => reading.close());
  const via: typeof fetch = (input, init) => reading.fetch(new Request(input, init));
  const post = (extra: Record<string, string>) =>
    reading.fetch(
      new Request(URL_, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          ...extra,
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
      }),
    );

  it("serves the reading tools without comment tools where the application opens it", async () => {
    open = true;
    const client = new Client(
      { name: "test", version: "1" },
      { versionNegotiation: { mode: { pin: "2026-07-28" } } },
    );
    await client.connect(new StreamableHTTPClientTransport(URL_, { fetch: via }));
    const { tools } = await client.listTools();
    expect(tools.length).toBeGreaterThan(0);
    expect(tools.some((t) => t.name.includes("comment"))).toBe(false);
    for (const t of tools) expect(t.annotations?.readOnlyHint).toBe(true);
    const found = await client.callTool({ name: "search", arguments: { query: "margin" } });
    expect(json(found).total).toBeGreaterThan(0);
    await client.close();
  });

  it("serves the client of SDK 1 without a key", async () => {
    open = true;
    const client = new LegacyClient({ name: "old", version: "1" });
    await client.connect(new LegacyTransport(URL_, { fetch: via }));
    const { tools } = await client.listTools();
    expect(tools.some((t) => t.name === "read_page")).toBe(true);
    expect(tools.some((t) => t.name.includes("comment"))).toBe(false);
    await client.close();
  });

  it("still gives the comment tools to the key of an agent", async () => {
    open = true;
    const client = await modern(via);
    const { tools } = await client.listTools();
    expect(tools.some((t) => t.name === "list_comments")).toBe(true);
    await client.close();
  });

  it("answers 401 to a wrong key, and to no key while the application keeps it closed", async () => {
    open = true;
    expect((await post({ authorization: "Bearer wrong" })).status).toBe(401);
    expect((await post({})).status).toBe(200);
    open = false;
    expect((await post({})).status).toBe(401);
  });
});
