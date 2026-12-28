import path from "node:path";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureScope } from "@okfmono/okf-index/scope";
import { locationsOf } from "@okfmono/okf-index/search";
import { createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import { pageUri } from "@okfmono/okf-mcp/server";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The tool `search` without a query: which pages it answers, in which order,
 * how many it counts, and that it looks up the location of no page it leaves
 * out, because a lookup scans the full-text table.
 */

vi.mock("@okfmono/okf-index/search", async (original) => {
  const module = await original<typeof import("@okfmono/okf-index/search")>();
  return { ...module, locationsOf: vi.fn(module.locationsOf) };
});

const BASE = "https://docs.example.org";
const page = (type: string, title: string, more = "") =>
  `---\ntype: ${type}\ntitle: ${title}\ndescription: About ${title}.\n${more}---\n\nCommon words.\n`;
const two = (n: number) => String(n).padStart(2, "0");
const many = (count: number, type: string) =>
  Object.fromEntries(
    // The titles run against the order of the files.
    Array.from({ length: count }, (_, i) => [
      `p${two(i)}.md`,
      page(type, `Title ${two(count - i)}`),
    ]),
  );

/** By slug; the titles of the bundles sort as Alpha, Beta, Gamma, Hidden first ahead of all. */
const BUNDLES: Record<string, Record<string, string>> = {
  hidden: { "index.md": "# Aaa hidden\n", ...many(5, "Note") },
  alpha: { "index.md": "# Alpha\n", ...many(13, "Note") },
  beta: { "index.md": "# Beta\n", ...many(40, "Note") },
  gamma: {
    "index.md": "# Gamma\n\n* [Guide](guide/index.md)\n",
    "guide/index.md": "# Guide\n\n* [Listed](listed.md)\n",
    "guide/listed.md": page("Note", "Same", "tags: [Big Topic, blue]\n"),
    "guide/unlisted.md": page("Note", "Same", "tags: [BIG TOPIC]\nstatus: deprecated\n"),
    "a.md": page("Note", "Same", "tags: [blue]\nstatus: draft\n"),
    "z.md": page("Metric", "Before", "tags: [big topic, BLUE]\nstatus: odd\n"),
  },
  works: {
    "index.md": "# Works\n",
    "service.md": '---\ntype: Step\ntitle: Service\n---\n\n[Rinse](rinse.md "embed")\n',
    "rinse.md": "---\ntype: Step\ntitle: Rinse\n---\n\nMind the [acid](acid.md).\n",
    "acid.md":
      "---\ntype: OKF-Hazard\ntitle: Acid\nx-okf-hazard:\n  level: caution\n---\n\nWear gloves.\n",
  },
};

let restore: () => void;
let allowed: ReadonlySet<string> | null = null;
const handler = createOkfMcpHandler({
  name: "okf-test",
  version: "1.0.0",
  base: () => BASE,
  now: () => new Date("2026-06-15T12:00:00Z"),
  bundles: () => allowed,
  identify: async () => ({ id: "a", username: "agent", via: "apiKey", mayUseMcp: true }),
  tools: (server, caller) => {
    server.registerTool("who_am_i", { description: "An own tool of the application." }, () => ({
      content: [{ type: "text", text: caller?.username ?? "guest" }],
    }));
  },
});

type Found = {
  total: number;
  hits: Array<{
    bundle: string;
    route: string;
    title: string;
    location: string[];
    url: string;
    uri: string;
  }>;
};
async function call(name: string, args: Record<string, unknown>): Promise<unknown> {
  const client = new Client(
    { name: "test", version: "1" },
    { versionNegotiation: { mode: { pin: "2026-07-28" } } },
  );
  await client.connect(
    new StreamableHTTPClientTransport(new URL("http://localhost/api/mcp"), {
      fetch: (input, init) => handler.fetch(new Request(input, init)),
    }),
  );
  vi.mocked(locationsOf).mockClear();
  const answer = await client.callTool({ name, arguments: args });
  await client.close();
  return answer.structuredContent;
}
const search = async (args: Record<string, unknown>) => (await call("search", args)) as Found;
/** The pages whose location was looked up, which must happen in one scan. */
const lookups = () => {
  const calls = vi.mocked(locationsOf).mock.calls;
  expect(calls).toHaveLength(1);
  return calls[0][0].length;
};
const places = (found: Found) => found.hits.map((h) => `${h.bundle}/${h.route}`);

afterAll(() => handler.close());

describe("search without a query", () => {
  beforeAll(() => {
    const dir = tempDir("browse");
    const roots = Object.fromEntries(
      Object.entries(BUNDLES).map(([name, files]) => [name, makeBundle(files, name)]),
    );
    restore = setIndex(dir, roots);
    buildIndex(
      Object.entries(roots).map(([name, root]) => ({
        name,
        directory: `local/${name}`,
        root,
        source: "",
        location: name,
        commit: null,
        rank: 0,
      })),
      path.join(dir, "index.sqlite"),
    );
  });
  afterEach(() => {
    allowed = null;
    configureScope(null);
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("fills the list across bundles, counts every match and looks up only what it answers", async () => {
    allowed = new Set(["alpha", "beta", "gamma"]);
    const found = await search({ type: "Note" });
    // 13 of Alpha, 40 of Beta, 3 of Gamma, which gives none of the hits.
    expect(found.total).toBe(56);
    expect(places(found)).toEqual([
      ...Array.from({ length: 13 }, (_, i) => `alpha/p${two(12 - i)}`),
      ...Array.from({ length: 7 }, (_, i) => `beta/p${two(39 - i)}`),
    ]);
    expect(lookups()).toBe(20);
  });

  it.each([1, 20, 50])("keeps the limit %i", async (limit) => {
    allowed = new Set(["alpha", "beta", "gamma"]);
    const all = await search({ type: "Note", limit: 50 });
    const found = await search({ type: "Note", limit });
    expect(found.total).toBe(56);
    expect(found.hits).toEqual(all.hits.slice(0, limit));
    expect(found.hits).toHaveLength(limit);
    expect(lookups()).toBe(limit);
  });

  it("looks up nothing where nothing matches", async () => {
    expect(await search({ type: "Nothing" })).toEqual({ total: 0, hits: [] });
    expect(lookups()).toBe(0);
  });

  it("keeps the order of the files for equal titles, also where the limit cuts them", async () => {
    const found = await search({ bundle: "gamma", type: "Note" });
    expect(places(found)).toEqual(["gamma/a", "gamma/guide/listed", "gamma/guide/unlisted"]);
    const cut = await search({ bundle: "gamma", type: "Note", limit: 2 });
    expect(cut).toEqual({ total: 3, hits: found.hits.slice(0, 2) });
  });

  it("combines tags and status", async () => {
    expect(places(await search({ tags: ["Big Topic", "blue"] }))).toEqual([
      "gamma/z",
      "gamma/guide/listed",
    ]);
    const current = await search({ tags: ["big topic"], current: true });
    expect(current.total).toBe(1);
    expect(places(current)).toEqual(["gamma/guide/listed"]);
  });

  it("answers a hit in full, with its place, its link and its resource", async () => {
    const found = await search({ bundle: "gamma", tags: ["big topic"], type: "Note" });
    expect(found.hits[0]).toEqual({
      bundle: "gamma",
      bundleTitle: "Gamma",
      route: "guide/listed",
      title: "Same",
      type: "Note",
      location: ["Guide"],
      excerpt: "About Same.",
      tier: null,
      deprecated: false,
      draft: false,
      dueForReview: false,
      replacementFor: null,
      url: `${BASE}/read/gamma/guide/listed`,
      uri: pageUri("gamma", "guide/listed"),
    });
    expect(found.hits[1]).toMatchObject({ route: "guide/unlisted", deprecated: true });
  });

  it("leaves a hidden bundle that sorts first out of the hits and the total", async () => {
    const open = await search({ type: "Note" });
    expect(open.total).toBe(61);
    expect(open.hits[0].bundle).toBe("hidden");
    const check = (found: Found) => {
      expect(found.total).toBe(56);
      expect(found.hits[0]).toMatchObject({ bundle: "alpha", route: "p12" });
      expect(JSON.stringify(found)).not.toContain("hidden");
      expect(lookups()).toBe(20);
    };
    allowed = new Set(["alpha", "beta", "gamma"]);
    check(await search({ type: "Note" }));
    allowed = null;
    configureScope(() => scope);
    check(await search({ type: "Note" }));
  });

  it("names the mode and the total of the pages that carry the tags", async () => {
    // Every page holds both words; no page is added that holds only one of them.
    const every = await search({ query: "common words", tags: ["blue"], limit: 2 });
    expect(every).toMatchObject({ mode: "all-words", total: 3 });
    expect(every.hits).toHaveLength(2);
    const some = await search({ query: "common nowhere", tags: ["blue"], limit: 2 });
    expect(some).toMatchObject({ mode: "any-word", total: 3 });
    expect(await search({ query: "common", tags: ["none"] })).toMatchObject({
      mode: "all-words",
      total: 0,
      hits: [],
    });
  });

  it("still resolves the route of a hit found by words", async () => {
    const found = await search({ query: "common", bundle: "gamma", tags: ["big topic"] });
    expect(found.total).toBe(3);
    for (const h of found.hits) {
      expect(h.uri).toBe(pageUri("gamma", h.route));
      expect(h.url).toBe(`${BASE}/read/gamma/${h.route}`);
    }
  });

  it("the own tools of the application stand beside those of the package", async () => {
    const client = new Client({ name: "test", version: "1" });
    await client.connect(
      new StreamableHTTPClientTransport(new URL("http://localhost/api/mcp"), {
        fetch: (input, init) => handler.fetch(new Request(input, init)),
      }),
    );
    const answer = await client.callTool({ name: "who_am_i", arguments: {} });
    await client.close();
    expect(answer.content).toEqual([{ type: "text", text: "agent" }]);
  });
});

const scope = (b: { slug: string }) => b.slug !== "hidden";

describe("read_page of a page with an embed", () => {
  beforeAll(() => {
    const dir = tempDir("embed-hazards");
    const root = makeBundle(BUNDLES.works, "works");
    restore = setIndex(dir, { works: root });
    buildIndex(
      [
        {
          name: "works",
          directory: "local/works",
          root,
          source: "",
          location: "works",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("names the hazards of the embedded page with that page, not as its own", async () => {
    const read = (await call("read_page", { bundle: "works", route: "service" })) as {
      hazards: unknown[];
      embeds: Array<{ route: string; hazards: Array<{ title: string; level: string }> }>;
    };
    expect(read.hazards).toEqual([]);
    expect(read.embeds).toMatchObject([
      { route: "rinse", hazards: [{ title: "Acid", level: "caution" }] },
    ]);
  });
});
