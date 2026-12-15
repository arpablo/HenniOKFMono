import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import * as zip from "@okfmono/okf-plugins/zip";
import { resetLibrary } from "../src/lib/library";
import { applyReview, reviewPage } from "../src/lib/release-admin";
import {
  releaseMode,
  releaseFile,
  releaseView,
  importReleases,
  withReleases,
} from "../src/lib/release-store";
import { publishedDownload, pluginLanding } from "../src/lib/published-plugins";

const base = "https://docs.example.org";
const admin = {
  id: "migration-test",
  via: "session",
  role: "admin",
  username: "admin",
  name: "Admin",
} as const;
afterEach(() => {
  vi.restoreAllMocks();
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

function setup() {
  const data = tempDir("plugin-data");
  const root = path.join(tempDir("plugin-source"), "okf-review-skills");
  fs.cpSync(path.resolve(__dirname, "../../../examples/okf-review-skills"), root, {
    recursive: true,
  });
  vi.stubEnv("OKF_DATA", data);
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_PLUGIN_RELEASES", "");
  vi.stubEnv("OKF_URL", base);
  return { root, data };
}

function backup(data: string) {
  const target = tempDir("plugin-backup");
  execFileSync(
    process.execPath,
    [path.resolve(__dirname, "../../../docker/backup-loop.mjs"), "--once"],
    {
      env: { ...process.env, OKF_DATA: data, BACKUP_DIR: target },
    },
  );
  const restore = tempDir("plugin-restore");
  execFileSync("tar", [
    "-xzf",
    path.join(
      target,
      fs.readdirSync(target).find((f) => f.endsWith(".tar.gz"))!,
    ),
    "-C",
    restore,
  ]);
  return restore;
}

it("previews without switching, imports once and restores the approved bytes without sources or index", async () => {
  const { root, data } = setup();
  const { migration, market } = await reviewPage(base);
  if (!migration?.token || !market) throw Error("No migration plan");
  expect(migration.inventory.map((i) => i.id)).toEqual([
    "okf-review-skills",
    "okf-review-skills-conformance",
  ]);
  expect(migration.inventory.every((i) => i.eligible && i.dependencies.length > 0)).toBe(true);
  expect(releaseMode()).toBe("legacy");
  expect(fs.existsSync(path.dirname(releaseFile()))).toBe(false);
  const form = new FormData();
  form.set("kind", "migrate");
  form.set("revision", "0");
  form.set("token", migration.token);
  expect(await applyReview(admin, base, form)).toBe(false);
  const before = backup(data);
  expect(fs.existsSync(path.join(before, "library.json"))).toBe(true);
  vi.stubEnv("OKF_PLUGIN_RELEASES", "1");
  expect(await applyReview(admin, base, form)).toBe(false);
  form.set("backup", "confirmed");
  expect(await applyReview({ ...admin, role: "user" }, base, form)).toBe(false);
  expect(await applyReview(admin, "https://other.example.org", form)).toBe(false);
  form.set("token", "stale");
  expect(await applyReview(admin, base, form)).toBe(false);
  form.set("token", migration.token);
  expect(await applyReview(admin, base, form)).toBe(true);
  expect(await applyReview(admin, base, form)).toBe(false);
  expect(withReleases(releaseFile(), false, releaseView).revision).toBe(2);
  const restored = backup(data);
  resetLibrary();
  fs.renameSync(root, root + "-offline");
  vi.stubEnv("OKF_DATA", restored);
  expect(fs.existsSync(path.join(restored, "index.sqlite"))).toBe(false);
  const builds = vi.spyOn(zip, "zipFiles");
  for (const review of migration.approved) {
    const res = publishedDownload(new Request(base), { file: review.id + ".zip" });
    expect(Buffer.from(await res.arrayBuffer()).equals(review.plugin.bytes)).toBe(true);
    expect(pluginLanding(review.id)?.descriptor.version).toBe("1.0.0");
  }
  expect(builds).not.toHaveBeenCalled();
}, 30000);

it("rolls the whole batch back if SQLite runs out of pages", async () => {
  setup();
  const { migration, market } = await reviewPage(base);
  if (!migration?.token || !market) throw Error("No migration plan");
  withReleases(releaseFile(), true, (db) => {
    const pages = db.pragma("page_count", { simple: true });
    db.pragma("max_page_count = " + pages);
    expect(() => importReleases(db, "test", base, market, migration.approved)).toThrow(/full/i);
    expect(releaseView(db)).toMatchObject({ revision: 0, market: null, history: [] });
    expect(db.prepare("SELECT count(*) FROM events").pluck().get()).toBe(0);
    db.pragma("max_page_count = 100000");
    importReleases(db, "test", base, market, migration.approved);
    expect(releaseView(db).plugins).toHaveLength(2);
  });
});

it("blocks stale reports and missing sources before the first approval", async () => {
  const { root } = setup();
  const { migration } = await reviewPage(base);
  if (!migration?.token) throw Error("No migration plan");
  const form = new FormData();
  for (const [k, v] of Object.entries({
    kind: "migrate",
    backup: "confirmed",
    revision: "0",
    token: migration.token,
  }))
    form.set(k, v);
  vi.stubEnv("OKF_PLUGIN_RELEASES", "1");
  fs.appendFileSync(path.join(root, "reference/okf-checklist.md"), "\nChanged after review.\n");
  expect(await applyReview(admin, base, form)).toBe(false);
  fs.renameSync(root, root + "-missing");
  resetLibrary();
  expect((await reviewPage(base)).migration?.problem).toBe("incomplete");
  expect(fs.existsSync(releaseFile())).toBe(false);
}, 15000);

it("reports both colliding legacy addresses and imports only the independent bundle", async () => {
  const { root } = setup();
  const original = fs.readFileSync(path.join(root, "plugins/conformance.md"), "utf8");
  fs.writeFileSync(
    path.join(root, "guide/conformance.md"),
    original.replace("83fb04fe", "83fb04ff"),
  );
  const { migration, market, reviews } = await reviewPage(base);
  if (!migration?.token || !market) throw Error("No migration plan");
  expect(migration.inventory.filter((p) => !p.eligible).map((p) => p.id)).toEqual([
    "okf-review-skills-conformance",
    "okf-review-skills-conformance-2",
  ]);
  expect(
    reviews.filter((r) => !r.ok && r.findings.some((f) => f.code === "collision")),
  ).toHaveLength(2);
  expect(migration.approved.map((r) => r.id)).toEqual(["okf-review-skills"]);
});
