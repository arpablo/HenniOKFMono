import fs from "node:fs";
import path from "node:path";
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
import { cleanUp, makeBundle, tempDir } from "../../../test-support/helpers";
import { readNow, resetLibrary } from "../src/lib/library";
import {
  pluginDocument,
  pluginLanding,
  publishedDownload,
  publishedList,
} from "../src/lib/published-plugins";
import { publishedSkills } from "../src/lib/published-skills";
import { reviewPage } from "../src/lib/release-admin";
import { releaseFile, withReleases } from "../src/lib/release-store";
import { approveAll } from "./plugin-approve";

/** An approved plugin follows the bundles its files come from: hidden with any of them. */

const base = "https://docs.example.org";
afterEach(() => {
  configureScope(null);
  configureVisibility(null);
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

const user: SignedIn = { id: "u", name: "U", username: "u", role: "user", via: "session" };

it("leaves a plugin of a hidden bundle out of the list, the marketplace and the files", async () => {
  const root = makeBundle(
    {
      "index.md": '---\nokf_version: "0.3"\ntitle: Docs\ndescription: Schedule.\n---\n# Docs',
      "check.md":
        "---\ntype: OKF-Skill\ntitle: Check\ndescription: Check the schedule.\n---\nRead it.",
    },
    "docs",
  );
  const data = tempDir("plugin-visibility");
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", data);
  vi.stubEnv("OKF_URL", base);
  const { reviews, market } = await reviewPage(base);
  if (!market) throw Error("No suitable release");
  const approved = withReleases(releaseFile(), true, (db) =>
    approveAll(db, "test", base, market, reviews),
  );
  expect(approved.map((a) => a.id)).toEqual(["docs"]);

  configureVisibility(data);
  installAudience();
  const directory = asLibrary(() => listBundles())[0].directory;
  setVisibility(new Map([[visibilityKey(directory), "signed-in"]]));

  const as = async (who: SignedIn | null) =>
    asVisitor(who, async () => ({
      list: (publishedList()?.plugins ?? []).map((p) => p.name),
      market: await publishedDownload(new Request(base), { file: "marketplace.json" }).text(),
      zip: publishedDownload(new Request(base), { file: "docs.zip" }).status,
      archive: publishedDownload(new Request(base), { file: "marketplace.zip" }).status,
      descriptor: pluginDocument("docs", "json").status,
    }));

  const guest = await as(null);
  expect(guest.list).toEqual([]);
  expect(guest.market).not.toContain('"docs"');
  expect(guest.zip).toBe(404);
  expect(guest.archive).toBe(404);
  expect(guest.descriptor).toBe(404);

  const signedIn = await as(user);
  expect(signedIn.list).toEqual(["docs"]);
  expect(signedIn.market).toContain('"docs"');
  expect(signedIn.zip).toBe(200);
  expect(signedIn.archive).toBe(200);
  expect(signedIn.descriptor).toBe(200);
});

const scp = (id: string, relations = "") =>
  `x-okf-scp:\n  id: urn:example:${id}\n${relations && `  relations:\n    ${relations}\n`}`;
const home = (title: string) =>
  `---\nokf_version: "0.3"\ntitle: ${title}\ndescription: ${title}.\nx-okf-scp:\n  profile: "0.2"\n  lang: en\n---\n# ${title}`;
const page = (type: string, title: string, block: string, body: string) =>
  `---\ntype: ${type}\ntitle: ${title}\ndescription: ${title} it.\n${block}---\n${body}\n`;

it("leaves out a plugin that takes a skill or a reference from a hidden bundle", async () => {
  const root = tempDir("plugin-sources");
  const write = (files: Record<string, string>) => {
    for (const [file, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), text);
    }
  };
  const kit = (contains: string) =>
    page("OKF-Plugin", "Kit", scp("kit", `contains: [${contains}]`), "The kit.");
  write({
    "docs/index.md": home("Docs"),
    "docs/check.md": page("OKF-Skill", "Check", scp("check"), "Read it."),
    "docs/kit.md": kit("check.md, urn:example:secret"),
    "guide/index.md": home("Guide"),
    "guide/plan.md": page(
      "OKF-Skill",
      "Plan",
      scp("plan", "requires: [urn:example:list]"),
      "P.",
    ),
    "inner/index.md": home("Inner"),
    "inner/secret.md": page("OKF-Skill", "Secret", scp("secret"), "Hidden steps."),
    "inner/list.md": page("Thing", "List", scp("list"), "Hidden list."),
  });
  const data = tempDir("plugin-sources-data");
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", data);
  vi.stubEnv("OKF_URL", base);
  const approve = async (ids: string[]) => {
    const { reviews, market } = await reviewPage(base);
    if (!market) throw Error("No suitable release");
    const chosen = reviews.filter((r) => ids.includes(r.id));
    return withReleases(releaseFile(), true, (db) =>
      approveAll(db, "test", base, market, chosen),
    ).map((a) => a.id);
  };
  const all = ["docs", "docs-kit", "guide"];
  expect((await approve(all)).sort()).toEqual(all);

  configureVisibility(data);
  installAudience();
  const inner = asLibrary(() => listBundles()).find((b) => b.slug === "inner")!;
  setVisibility(new Map([[visibilityKey(inner.directory), "signed-in"]]));

  const get = (file: string, version?: string, artifact?: string) =>
    publishedDownload(new Request(base), { file, version, artifact }).status;
  const as = (who: SignedIn | null) =>
    asVisitor(who, async () => ({
      list: (publishedList()?.plugins ?? []).map((p) => p.name),
      market: await publishedDownload(new Request(base), { file: "marketplace.json" }).text(),
      install: await publishedDownload(new Request(base), { file: "install.md" }).text(),
      archive: get("marketplace.zip"),
      zips: all.map((id) => get(`${id}.zip`)),
      versions: all.map((id) => get(id, "1.0.0", "plugin.zip")),
      markets: all.map((id) => get(id, "1.0.0", "marketplace.zip")),
      latest: all.map((id) => get(id, "latest", "plugin.zip")),
      descriptors: all.map((id) => pluginDocument(id, "json").status),
      landings: all.map((id) => pluginLanding(id) !== null),
      skills: Object.keys(publishedSkills()).sort(),
    }));

  const guest = await as(null);
  expect(guest.list).toEqual(["docs"]);
  expect(guest.market + guest.install).not.toMatch(/docs-kit|guide|secret/i);
  expect(guest.archive).toBe(404);
  for (const statuses of [guest.zips, guest.versions, guest.markets, guest.descriptors])
    expect(statuses).toEqual([200, 404, 404]);
  expect(guest.latest).toEqual([307, 404, 404]);
  expect(guest.landings).toEqual([true, false, false]);
  // Over MCP each skill stands alone, so the visible one of the kit stays.
  expect(guest.skills).toEqual(["plugins/docs-kit/check/SKILL.md"]);

  const signedIn = await as(user);
  expect(signedIn.list).toEqual(all);
  expect(signedIn.archive).toBe(200);
  expect(signedIn.zips).toEqual([200, 200, 200]);
  expect(signedIn.versions).toEqual([200, 200, 200]);

  // The next version does without the hidden skill: it is offered, the first one is not.
  write({ "docs/kit.md": kit("check.md") });
  await readNow();
  expect(await asLibrary(() => approve(["docs-kit"]))).toEqual(["docs-kit"]);
  const later = (who: SignedIn | null) =>
    asVisitor(who, () => [
      get("docs-kit.zip"),
      get("docs-kit", "1.0.1", "plugin.zip"),
      get("docs-kit", "1.0.0", "plugin.zip"),
      get("docs-kit", "1.0.0", "marketplace.zip"),
    ]);
  expect(later(null)).toEqual([200, 200, 404, 404]);
  expect(later(user)).toEqual([200, 200, 200, 200]);

  // The bundle leaves the library: its level still holds for what was made from it.
  fs.rmSync(path.join(root, "inner"), { recursive: true });
  await readNow();
  expect(asLibrary(() => listBundles()).map((b) => b.slug)).not.toContain("inner");
  const gone = await as(null);
  expect(gone.list).toEqual(["docs", "docs-kit"]);
  expect(gone.market + gone.install).not.toMatch(/guide|secret/i);
  expect(gone.zips).toEqual([200, 200, 404]);
  expect(gone.versions).toEqual([200, 404, 404]);
  expect(gone.archive).toBe(404);
  expect(gone.skills.join()).not.toMatch(/guide|secret/);
  expect((await as(user)).zips).toEqual([200, 200, 200]);

  // A plugin of a visible bundle outlives it, as before.
  fs.rmSync(path.join(root, "docs"), { recursive: true });
  await readNow();
  expect((await as(null)).zips).toEqual([200, 200, 404]);

  // In a store from before the directories were kept, only the library can tell.
  withReleases(releaseFile(), true, (db) =>
    db.exec("ALTER TABLE releases DROP COLUMN bundles"),
  );
  const older = await as(null);
  expect(older.zips).toEqual([404, 404, 404]);
  expect(older.skills).toEqual([]);
  expect((await as(user)).zips).toEqual([404, 404, 404]);
  const admin: SignedIn = { ...user, role: "admin" };
  expect((await as(admin)).zips).toEqual([200, 200, 200]);
  // The next change adds the column.
  withReleases(releaseFile(), true, () => null);
  expect((await as(admin)).zips).toEqual([200, 200, 200]);
});
