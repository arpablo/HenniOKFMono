import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import {
  createAccount,
  createApiKey,
  deleteApiKey,
  listAccounts,
} from "@okfmono/okf-accounts/users";
import { mcpRoute } from "@okfmono/okf-next/mcp-route";
import { parseDescriptor } from "@okfmono/okf-next/plugin-release";
import {
  cleanUp,
  idOf,
  makeBundle,
  PASSWORD,
  setAccounts,
  tempDir,
} from "../../../test-support/helpers";
import { unzip } from "../../../test-support/plugins/unzip";
import { readNow, resetLibrary } from "../src/lib/library";
import { reviewPage } from "../src/lib/release-admin";
import { releaseFile, withReleases } from "../src/lib/release-store";
import { approveAll } from "./plugin-approve";
import { publishedDownload, pluginDocument } from "../src/lib/published-plugins";

const base = "https://docs.example.org";
let forget = () => {};
afterEach(() => {
  forget();
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

const skill = (mode: string) => `---
type: OKF-Skill
title: Verify the schedule
description: Check the published schedule.
${mode}
---

Compare [the schedule](schedule.md) with the latest page using read_page in bundle docs, route schedule.
`;
function setup(mode: string) {
  const root = makeBundle(
    {
      "index.md": '---\nokf_version: "0.3"\ntitle: Docs\ndescription: Schedule.\n---\n# Docs',
      "check.md": skill(mode),
      "schedule.md":
        "---\ntype: Thing\ntitle: Schedule\ndescription: Hours.\n---\n# Schedule\nSnapshotOnly",
    },
    "docs",
  );
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", tempDir("hybrid-data"));
  vi.stubEnv("OKF_URL", base);
  return root;
}

it("keeps live results separate from the identical offline skill after revocation", async () => {
  const root = setup("x-okf-mcp: required");
  fs.writeFileSync(path.join(root, "extra.md"), skill("x-okf-mcp: optional"));
  fs.writeFileSync(
    path.join(root, "local.md"),
    "---\ntype: OKF-Skill\ntitle: Local\ndescription: Check local copy.\n---\nRead the [snapshot](schedule.md).",
  );
  forget = await setAccounts(tempDir("hybrid-users"));
  await createAccount({
    name: "Reader",
    username: "reader",
    role: "agent",
    password: PASSWORD,
  });
  const key = await createApiKey(await idOf("reader"), "Trial", "Key");
  const { reviews, market } = await reviewPage(base);
  if (!market) throw Error("No suitable release");
  const approved = withReleases(releaseFile(), true, (db) =>
    approveAll(db, "test", base, market, reviews),
  );
  if (!approved.length) throw Error("No suitable release");
  const d = parseDescriptor(await pluginDocument("docs", "json").json(), base, "docs");
  expect(d.requiresMcp).toBe(true);
  expect(d.mcp?.skills).toEqual([
    { name: "check", mode: "required" },
    { name: "extra", mode: "optional" },
  ]);
  expect(d.mcp?.endpoint).toBe(base + "/mcp");
  for (const change of [
    { endpoint: "https://other.example/mcp" },
    { skills: [{ name: "missing", mode: "required" }] },
    { token: "invalid" },
  ]) {
    expect(() => parseDescriptor({ ...d, mcp: { ...d.mcp, ...change } }, base, d.id)).toThrow();
  }
  expect(() => parseDescriptor({ ...d, requiresMcp: false }, base, d.id)).toThrow();
  const instructions = await pluginDocument(d.id, "md").text();
  expect(instructions).toContain(base + "/mcp");
  expect(instructions).not.toContain("No MCP connection");
  const get = (file: string) => publishedDownload(new Request(base), { file });
  expect(await get("install.md").text()).toContain("Live MCP access is required");
  const bytes = Buffer.from(await get("docs.zip").arrayBuffer());
  expect(bytes.includes(key)).toBe(false);
  expect(approved[0].marketplace.bytes.includes(key)).toBe(false);
  expect(JSON.stringify(d).includes(key)).toBe(false);
  const files = await unzip(bytes);
  const check = files["skills/check/SKILL.md"];
  expect(check).toContain("Stop and report");
  expect(check).toContain("Cite live results separately");
  expect(files["skills/extra/SKILL.md"]).toContain("potentially outdated");
  expect(files["skills/local/SKILL.md"]).not.toContain("/mcp");
  expect(files["skills/check/references/schedule.md"]).toContain("SnapshotOnly");
  fs.appendFileSync(path.join(root, "schedule.md"), "\nLiveOnly");
  const route = mcpRoute({ name: "hybrid", version: "1" });
  const retrieve = (token?: string) =>
    route.POST(
      new Request(d.mcp!.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json, text/event-stream",
          ...(token ? { authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name: "read_page", arguments: { bundle: "docs", route: "schedule" } },
        }),
      }),
    );
  expect((await retrieve()).status).toBe(401);
  const changed = await retrieve(key);
  expect((await changed.json()).result.structuredContent.changedSinceIndex).toBe(true);
  await readNow();
  const live = await retrieve(key);
  expect(live.status).toBe(200);
  const page = (await live.json()).result.structuredContent;
  expect(page.changedSinceIndex).toBe(false);
  expect(page.text).toContain("LiveOnly");
  expect(page.uri).toContain("docs");
  // The link for people is the address of the page in this application, not the default one.
  expect(page.url).toBe(`${new URL(d.mcp!.endpoint).origin}/bundles/docs/read/schedule`);
  expect(page.route).toBe("schedule");
  const user = (await listAccounts()).find((a) => a.username === "reader")!;
  await deleteApiKey(user.apiKeys[0].id);
  const revoked = await retrieve(key);
  expect(revoked.status).toBe(401);
  expect(await revoked.text()).not.toContain("LiveOnly");
  expect(Buffer.from(await get("docs.zip").arrayBuffer()).equals(bytes)).toBe(true);
  expect(bytes.includes("LiveOnly")).toBe(false);
}, 20000);

it("does not accept an endpoint or credentials from the skill", async () => {
  setup("x-okf-mcp: { endpoint: https://other.example/mcp }");
  const { reviews } = await reviewPage(base);
  expect(reviews[0]).toMatchObject({
    ok: false,
    findings: expect.arrayContaining([expect.objectContaining({ code: "invalid-mcp" })]),
  });
});

it("allows only optional retrieval without marking the plugin as dependent on MCP", async () => {
  setup("x-okf-mcp: optional");
  const { market, reviews } = await reviewPage(base);
  if (!market) throw Error("No suitable release");
  withReleases(releaseFile(), true, (db) => approveAll(db, "test", base, market, reviews));
  const d = parseDescriptor(await pluginDocument("docs", "json").json(), base, "docs");
  expect(d.requiresMcp).toBe(false);
  expect(d.mcp?.skills).toEqual([{ name: "check", mode: "optional" }]);
  expect(await pluginDocument("docs", "md").text()).toContain("potentially outdated");
});
