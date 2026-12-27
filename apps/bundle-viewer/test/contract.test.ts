import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { routeFiles } from "../../../test-support/routes";
import { GET as agents } from "../src/app/agents.md/route";
import { GET as connect } from "../src/app/connect.md/route";
import { GET as install } from "../src/app/install.md/route";
import { GET as llms } from "../src/app/llms.txt/route";
import { GET as openapi } from "../src/app/openapi.json/route";
import { configureMcpPublic } from "@okfmono/okf-next/mcp-public";
import { connectGuide } from "../src/lib/connect-guide";
import { ROUTES } from "../src/lib/contract";
import { SWITCH_IDS } from "../src/lib/extensions";

const APP = fileURLToPath(new URL("../src/app", import.meta.url));
const request = (path: string) =>
  new Request(`http://localhost:3380${path}`, {
    headers: { "x-forwarded-host": "docs.example.org", "x-forwarded-proto": "https" },
  });

describe("the list of routes", () => {
  it("describes every route that exists and none that does not", () => {
    const described = new Map<string, Set<string>>();
    for (const r of ROUTES) {
      described.set(r.path, new Set([...(described.get(r.path) ?? []), r.method]));
    }
    const routes = routeFiles(APP);
    // The proxy exposes this handler at the existing public file addresses.
    const handler = "/api/plugin-files/{file}";
    expect(routes.has(handler)).toBe(true);
    routes.set("/plugins/{file}", routes.get(handler)!);
    routes.delete(handler);
    expect(described).toEqual(routes);
  });

  it("names every operation once", () => {
    const ids = ROUTES.map((r) => r.operationId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("leaves open only reading, the descriptions, the style and the accounts library", () => {
    const open = ROUTES.filter((r) => r.secured === false).map((r) => `${r.method} ${r.path}`);
    for (const closed of ["post /mcp", "put /api/style", "put /api/styles/{id}"]) {
      expect(open).not.toContain(closed);
    }
  });
});

describe("the descriptions for agents", () => {
  it("/llms.txt names the interfaces at the address of the request", async () => {
    const answer = llms(request("/llms.txt"));
    expect(answer.headers.get("content-type")).toContain("text/markdown");
    const text = await answer.text();
    expect(text).toMatch(/^# OKF Viewer/);
    for (const path of [
      "/agents.md",
      "/connect.md",
      "/install.md",
      "/mcp",
      "/openapi.json",
      "/api/search?q=",
    ]) {
      expect(text).toContain(`https://docs.example.org${path}`);
    }
    expect(text).not.toMatch(/OKF_DATA|\/home\/|\.data/);
  });

  it("/agents.md has the address and the name of the server", async () => {
    const text = await agents(request("/agents.md")).text();
    expect(text).toContain("https://docs.example.org/mcp");
    expect(text).toMatch(/okf-bundle-(viewer|library)/);
  });

  it("say whether MCP needs a key, as the viewer is set", async () => {
    const texts = async () => [
      await agents(request("/agents.md")).text(),
      await llms(request("/llms.txt")).text(),
    ];
    for (const text of await texts()) {
      expect(text).toMatch(/requires? the (API )?key/);
      expect(text).not.toMatch(/as a guest/);
    }
    configureMcpPublic(true);
    try {
      const [forAgents, orientation] = await texts();
      expect(forAgents).toMatch(
        /claude mcp add \S+ user --transport http \S+ https:\/\/docs\.example\.org\/mcp\n/,
      );
      expect(forAgents).not.toContain("Every tool requires the key");
      expect(forAgents).not.toContain("nothing works");
      expect(orientation).toContain("without a key");
      expect(orientation).not.toMatch(/every request requires|even for reading/);
    } finally {
      configureMcpPublic(false);
    }
  });

  it("/agents.md leads to the instructions for installing", async () => {
    const text = await agents(request("/agents.md")).text();
    expect(text).toContain("https://docs.example.org/install.md");
  });

  it("/connect.md adds the server with or without a key, as the viewer is set", async () => {
    const read = async () => {
      const answer = await connect(request("/connect.md"));
      expect(answer.headers.get("content-type")).toContain("text/markdown");
      return answer.text();
    };
    const add = "claude mcp add --scope user --transport http okf-bundle-viewer";
    const withKey = await read();
    expect(withKey).toMatch(/^# Connect yourself/);
    expect(withKey).toContain("Read https://docs.example.org/connect.md and connect yourself");
    expect(withKey).toContain(`${add} https://docs.example.org/mcp --header`);
    expect(withKey).not.toContain(`${add} https://docs.example.org/mcp\n`);
    expect(withKey).not.toMatch(/\{address\}|undefined|okfa_\w/);
    // Nothing is released in this test, so it leads to no plugins.
    expect(withKey).not.toContain("/plugins/install.md");
    configureMcpPublic(true);
    try {
      const open = await read();
      expect(open).toContain(`${add} https://docs.example.org/mcp\n`);
      expect(open).toContain("Reading needs no key");
      expect(open).not.toContain("even for reading");
    } finally {
      configureMcpPublic(false);
    }
    const plugins = "https://docs.example.org/plugins/install.md";
    const input = { base: "https://docs.example.org", prompt: "", checkPrompt: "" };
    expect(connectGuide({ ...input, keyless: true, plugins })).toContain(plugins);
    // The second sentence sends the agent to the step that takes the skills.
    expect(withKey).toContain("go on with step 6");
    expect(withKey).toContain("# Step 6: take the skills");
    expect(await agents(request("/agents.md")).text()).toContain(
      "https://docs.example.org/connect.md",
    );
  });

  it("/install.md asks for everything the admin can switch and names only what exists", async () => {
    const answer = install(request("/install.md"));
    expect(answer.headers.get("content-type")).toContain("text/markdown");
    const text = await answer.text();
    expect(text).toMatch(/^# Install the OKF Viewer/);
    expect(text).toContain("https://docs.example.org");
    for (const id of SWITCH_IDS) expect(text).toContain(`| \`${id}\` |`);
    const root = fileURLToPath(new URL("../../..", import.meta.url));
    const node = JSON.parse(fs.readFileSync(`${root}/package.json`, "utf8")).engines.node;
    expect(text).toContain(`${node.replace(/\D/g, "")} or newer`);
    // Every setting it names stands in the documentation of the settings.
    const settings = fs.readFileSync(
      `${root}/manuals/okf-viewer-documentation/getting-started/settings.md`,
      "utf8",
    );
    for (const name of new Set(text.match(/OKF_[A-Z_]+/g))) expect(settings).toContain(name);
  });

  it("/openapi.json describes every route", async () => {
    const doc = (await openapi(request("/openapi.json")).json()) as {
      servers: { url: string }[];
      paths: Record<string, unknown>;
    };
    expect(doc.servers).toEqual([{ url: "https://docs.example.org" }]);
    expect(Object.keys(doc.paths).sort()).toEqual(
      [...new Set(ROUTES.map((r) => r.path))].sort(),
    );
  });
});
