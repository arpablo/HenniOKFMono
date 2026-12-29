import path from "node:path";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureVocabulary } from "@okfmono/okf-index/vocabulary";
import { createOkfMcpHandler } from "@okfmono/okf-mcp/handler";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/** An agent asks by an alias, learns what a type means, and sees no definition of a hidden bundle. */

const BUNDLES: Record<string, Record<string, string>> = {
  words: {
    "index.md": "# Words\n",
    "procedure.md":
      "---\ntype: OKF-Typedef\ntitle: Procedure\ndescription: Steps to a result.\nx-okf-aliases: [Playbook]\n---\n",
    "lime.md": "---\ntype: OKF-Tagdef\ntitle: limescale\nx-okf-aliases: [Kalk]\n---\n",
  },
  work: {
    "index.md": "# Work\n",
    "a.md": "---\ntype: Procedure\ntitle: Alpha\ntags: [Kalk]\n---\n\nCommon words.\n",
    "b.md": "---\ntype: Playbook\ntitle: Beta\ntags: [limescale]\n---\n\nCommon words.\n",
  },
};

let restore: () => void;
let allowed: ReadonlySet<string> | null = null;
const handler = createOkfMcpHandler({
  name: "okf-test",
  version: "1.0.0",
  base: () => "https://docs.example.org",
  bundles: () => allowed,
  identify: async () => ({ id: "a", username: "agent", via: "apiKey", mayUseMcp: true }),
});

async function connected<T>(work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client(
    { name: "test", version: "1" },
    { versionNegotiation: { mode: { pin: "2026-07-28" } } },
  );
  await client.connect(
    new StreamableHTTPClientTransport(new URL("http://localhost/api/mcp"), {
      fetch: (input, init) => handler.fetch(new Request(input, init)),
    }),
  );
  try {
    return await work(client);
  } finally {
    await client.close();
  }
}
const call = (name: string, args: Record<string, unknown>) =>
  connected(async (c) => (await c.callTool({ name, arguments: args })).structuredContent);
const titles = async (args: Record<string, unknown>) =>
  ((await call("search", args)) as { hits: { title: string }[] }).hits
    .map((h) => h.title)
    .sort();
const described = () =>
  connected(async (c) =>
    String((await c.listTools()).tools.find((t) => t.name === "search")?.description),
  );

beforeAll(() => {
  const dir = tempDir("mcp-vocabulary");
  const roots = Object.fromEntries(
    Object.entries(BUNDLES).map(([name, files]) => [name, makeBundle(files, name)]),
  );
  restore = setIndex(dir, roots);
  buildIndex(
    Object.keys(BUNDLES).map((name) => ({
      name,
      directory: name,
      root: roots[name],
      source: "",
      location: name,
      commit: null,
      rank: 0,
    })),
    path.join(dir, "index.sqlite"),
  );
  configureVocabulary(() => ({ shared: (b) => b.directory === "words", exempt: () => false }));
});
beforeEach(() => {
  allowed = null;
});
afterAll(async () => {
  configureVocabulary(null);
  await handler.close();
  restore();
  cleanUp();
});

describe("an alias over MCP", () => {
  it("stands for its type and its tag, with a query and without one", async () => {
    for (const query of [undefined, "common"]) {
      expect(await titles({ query, type: "Playbook" })).toEqual(["Alpha", "Beta"]);
      expect(await titles({ query, tags: ["kalk"] })).toEqual(["Alpha", "Beta"]);
    }
    expect(await described()).toContain("Procedure, also Playbook (2)");
  });

  it("comes with the meaning of the type in the overview of a bundle", async () => {
    expect(await call("bundle_overview", { bundle: "work" })).toMatchObject({
      types: [
        {
          type: "Procedure",
          count: 2,
          description: "Steps to a result.",
          aliases: ["Playbook"],
          definedIn: { bundle: "words", route: "procedure" },
        },
      ],
    });
  });

  it("tells nothing of a definition in a bundle that is not served", async () => {
    allowed = new Set(["work"]);
    expect(JSON.stringify(await call("bundle_overview", { bundle: "work" }))).not.toMatch(
      /Steps to a result|definedIn/,
    );
    expect(await described()).not.toContain(", also Playbook");
  });
});
