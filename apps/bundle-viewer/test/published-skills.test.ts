import fs from "node:fs";
import path from "node:path";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { SkillsClient } from "@modelcontextprotocol/client/ext/skills";
import { afterEach, expect, it, vi } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { listBundles } from "@okfmono/okf-index/read";
import { configureScope } from "@okfmono/okf-index/scope";
import {
  asLibrary,
  asVisitor,
  configureVisibility,
  installAudience,
  setVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import { configureMcpPublic } from "@okfmono/okf-next/mcp-public";
import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { cleanUp, makeBundle, tempDir } from "../../../test-support/helpers";
import { readNow, resetLibrary } from "../src/lib/library";
import { publishedSkills, publishedSkillsUrl } from "../src/lib/published-skills";
import { reviewPage } from "../src/lib/release-admin";
import {
  type Change,
  changeRelease,
  releaseFile,
  releaseView,
  withReleases,
} from "../src/lib/release-store";
import { approveAll } from "./plugin-approve";

/** The skills of approved plugins over MCP, for a client that takes skills. */

const base = "https://docs.example.org";
afterEach(() => {
  configureMcpPublic(false);
  configureScope(null);
  configureVisibility(null);
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

const user: SignedIn = { id: "u", name: "U", username: "u", role: "user", via: "session" };
const skill = (title: string, body: string) =>
  `---\ntype: OKF-Skill\ntitle: ${title}\ndescription: ${title} the schedule.\n---\n${body}\n`;

/** A bundle with two skills, one of them in a plugin concept as well. */
function setup() {
  const root = makeBundle(
    {
      "index.md": '---\nokf_version: "0.3"\ntitle: Docs\ndescription: Schedule.\n---\n# Docs',
      "check.md": skill("Check", "Compare [the schedule](schedule.md)."),
      "write.md": skill("Write", "Write it."),
      "half.md":
        "---\ntype: OKF-Plugin\ntitle: Half\ndescription: One skill.\n---\n[Check](check.md)",
      "schedule.md": "---\ntype: Thing\ntitle: Schedule\n---\n# Schedule\n\nNine to five.",
    },
    "docs",
  );
  const data = tempDir("published-skills");
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", data);
  vi.stubEnv("OKF_URL", base);
  return { root, data };
}

async function approve(ids: string[]) {
  const { reviews, market } = await reviewPage(base);
  if (!market) throw Error("No suitable release");
  const chosen = ids.map((id) => reviews.find((r) => r.id === id)!);
  withReleases(releaseFile(), true, (db) => approveAll(db, "test", base, market, chosen));
}
const change = (c: Change) =>
  withReleases(releaseFile(), true, (db) =>
    changeRelease(db, "test", base, releaseView(db).revision, c),
  );
const files = () => Object.keys(publishedSkills()).sort();

it("gives a client the approved skills with their references, checked by digest", async () => {
  const { root, data } = setup();
  await approve(["docs"]);
  configureVisibility(data);
  installAudience();
  configureMcpPublic(true);
  const directory = asLibrary(() => listBundles())[0].directory;
  const route = mcpRoute({
    name: "skills",
    version: "1",
    liveSkills: publishedSkills,
    pluginsUrl: publishedSkillsUrl,
  });
  const connect = async () => {
    const client = new Client(
      { name: "test", version: "1" },
      { versionNegotiation: { mode: { pin: "2026-07-28" } } },
    );
    await client.connect(
      new StreamableHTTPClientTransport(new URL("http://localhost/mcp"), {
        fetch: (input, init) => route.POST(new Request(input, init)),
      }),
    );
    return { client, skills: new SkillsClient(client) };
  };

  setVisibility(new Map([[visibilityKey(directory), "everyone"]]));
  const { client, skills } = await connect();
  const listed = (await skills.list()).skills;
  expect(listed.map((s) => s.uri)).toEqual([
    "skill://okf-reading/SKILL.md",
    "skill://plugins/docs/check/SKILL.md",
    "skill://plugins/docs/write/SKILL.md",
  ]);
  const check = listed[1];
  expect(check.frontmatter).toMatchObject({
    name: "check",
    description: "Check the schedule.",
  });
  // The client compares each file with the digest of the listing.
  expect(JSON.stringify(await skills.read(check))).toContain("references/schedule.md");
  const reference = "skill://plugins/docs/check/references/schedule.md";
  expect(JSON.stringify(await client.readResource({ uri: reference }))).toContain(
    "Nine to five.",
  );

  // A client without the extension gets the same through the tool, and the way to the plugin.
  const tool = async (args: Record<string, unknown>) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- JSON of known shape
    (await client.callTool({ name: "read_skill", arguments: args })) as any;
  const offered = (await tool({})).structuredContent;
  expect(offered.skills.map((s: { name: string }) => s.name)).toEqual([
    "okf-reading",
    "check",
    "write",
  ]);
  expect(offered.ways.at(-1)).toMatchObject({
    way: "plugin",
    url: `${base}/plugins/install.md`,
  });
  const file = "references/schedule.md";
  expect((await tool({ skill: "check", file })).structuredContent.text).toContain(
    "Nine to five.",
  );

  // A change of the page is not served before an admin approves it.
  fs.writeFileSync(path.join(root, "check.md"), skill("Check", "Not approved."));
  await readNow();
  expect(JSON.stringify(await skills.read(check))).not.toContain("Not approved.");

  // Hidden from guests, the skills are gone with their bundle, by address too.
  setVisibility(new Map([[visibilityKey(directory), "signed-in"]]));
  expect((await skills.list()).skills.map((s) => s.uri)).toEqual([
    "skill://okf-reading/SKILL.md",
  ]);
  await expect(client.readResource({ uri: reference })).rejects.toThrow();
  expect((await tool({ skill: "check" })).isError).toBe(true);
  expect((await tool({})).structuredContent.ways).toHaveLength(3);
  expect(await asVisitor(user, async () => files())).toHaveLength(3);
  await client.close();
});

it("serves a skill of several plugins once, from the plugin approved last", async () => {
  setup();
  expect(files()).toEqual([]);
  await approve(["docs", "docs-half"]);
  expect(files()).toEqual([
    "plugins/docs-half/check/SKILL.md",
    "plugins/docs-half/check/references/schedule.md",
    "plugins/docs/write/SKILL.md",
  ]);
  // The same object while nothing changed: the catalog of the server depends on it.
  expect(publishedSkills()).toBe(publishedSkills());

  change({ kind: "deprecate", id: "docs-half", successor: "docs" });
  expect(files()).toEqual([
    "plugins/docs/check/SKILL.md",
    "plugins/docs/check/references/schedule.md",
    "plugins/docs/write/SKILL.md",
  ]);
  change({ kind: "withdraw", id: "docs" });
  expect(files().filter((f) => f.startsWith("plugins/docs/"))).toEqual([]);

  vi.stubEnv("OKF_URL", "https://other.example.org");
  expect(files()).toEqual([]);
});
