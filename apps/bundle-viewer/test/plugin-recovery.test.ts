import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import * as zip from "@okfmono/okf-plugins/zip";
import { resetLibrary } from "../src/lib/library";
import { applyReview, approvalToken, reviewPage } from "../src/lib/release-admin";
import {
  changeRelease,
  releaseFile,
  releaseView,
  withReleases,
} from "../src/lib/release-store";
import { approveAll, type Approved } from "./plugin-approve";
import { publishedDownload, pluginLanding } from "../src/lib/published-plugins";

const base = "https://docs.example.org";
const admin = {
  id: "recovery-test",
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

/** The form an admin sends to approve one candidate. */
function approval(review: Approved, revision: number) {
  const form = new FormData();
  form.set("kind", "approve");
  form.set("id", review.id);
  form.set("revision", String(revision));
  form.set("token", approvalToken(review));
  return form;
}

it("previews without switching, approves as an admin and restores the approved bytes without sources or index", async () => {
  const { root, data } = setup();
  const { reviews } = await reviewPage(base);
  const approved = reviews.filter((r): r is Approved => r.ok);
  expect(approved.map((r) => r.id)).toEqual([
    "okf-review-skills",
    "okf-review-skills-conformance",
  ]);
  // A review alone writes nothing.
  expect(fs.existsSync(path.dirname(releaseFile()))).toBe(false);
  expect(await applyReview({ ...admin, role: "user" }, base, approval(approved[0], 0))).toBe(
    false,
  );
  expect(await applyReview(admin, "https://other.example.org", approval(approved[0], 0))).toBe(
    false,
  );
  const stale = approval(approved[0], 0);
  stale.set("token", "stale");
  expect(await applyReview(admin, base, stale)).toBe(false);
  expect(await applyReview(admin, base, approval(approved[0], 0))).toBe(true);
  // The same form again meets a newer revision.
  expect(await applyReview(admin, base, approval(approved[0], 0))).toBe(false);
  expect(await applyReview(admin, base, approval(approved[1], 1))).toBe(true);
  expect(withReleases(releaseFile(), false, releaseView).revision).toBe(2);
  const restored = backup(data);
  expect(fs.existsSync(path.join(restored, "library.json"))).toBe(true);
  resetLibrary();
  fs.renameSync(root, root + "-offline");
  vi.stubEnv("OKF_DATA", restored);
  expect(fs.existsSync(path.join(restored, "index.sqlite"))).toBe(false);
  const builds = vi.spyOn(zip, "zipFiles");
  for (const review of approved) {
    const res = publishedDownload(new Request(base), { file: review.id + ".zip" });
    expect(Buffer.from(await res.arrayBuffer()).equals(review.plugin.bytes)).toBe(true);
    expect(pluginLanding(review.id)?.descriptor.version).toBe("1.0.0");
  }
  expect(builds).not.toHaveBeenCalled();
}, 30000);

it("leaves nothing behind if SQLite runs out of pages", async () => {
  setup();
  const { reviews, market } = await reviewPage(base);
  const review = reviews.find((r): r is Approved => r.ok);
  if (!review || !market) throw Error("No candidate");
  withReleases(releaseFile(), true, (db) => {
    const pages = db.pragma("page_count", { simple: true });
    db.pragma("max_page_count = " + pages);
    expect(() =>
      changeRelease(db, "test", base, 0, { kind: "approve", market, review }),
    ).toThrow(/full/i);
    expect(releaseView(db)).toMatchObject({ revision: 0, market: null, history: [] });
    expect(db.prepare("SELECT count(*) FROM events").pluck().get()).toBe(0);
    db.pragma("max_page_count = 100000");
    expect(approveAll(db, "test", base, market, reviews)).toHaveLength(2);
    expect(releaseView(db).plugins).toHaveLength(2);
  });
});

it("refuses an approval whose source changed after the review", async () => {
  const { root } = setup();
  const { reviews } = await reviewPage(base);
  const review = reviews.find((r): r is Approved => r.ok);
  if (!review) throw Error("No candidate");
  fs.appendFileSync(path.join(root, "reference/okf-checklist.md"), "\nChanged after review.\n");
  expect(await applyReview(admin, base, approval(review, 0))).toBe(false);
  expect(fs.existsSync(releaseFile())).toBe(false);
}, 15000);

it("reports both colliding ids and passes only the independent plugin", async () => {
  const { root } = setup();
  const original = fs.readFileSync(path.join(root, "plugins/conformance.md"), "utf8");
  fs.writeFileSync(
    path.join(root, "guide/conformance.md"),
    original.replace("83fb04fe", "83fb04ff"),
  );
  const { reviews } = await reviewPage(base);
  expect(
    reviews.filter((r) => !r.ok && r.findings.some((f) => f.code === "collision")),
  ).toHaveLength(2);
  expect(reviews.filter((r) => r.ok).map((r) => r.id)).toEqual(["okf-review-skills"]);
});

it("approves and serves on this computer over HTTP, and nowhere else without HTTPS", async () => {
  setup();
  const local = "http://localhost:3382";
  vi.stubEnv("OKF_URL", local);
  const { reviews } = await reviewPage(local);
  const review = reviews.find((r): r is Approved => r.ok);
  if (!review) throw Error("No candidate");
  expect(await applyReview(admin, local, approval(review, 0))).toBe(true);
  const res = publishedDownload(new Request(local), {
    file: review.id,
    version: "1.0.0",
    artifact: "plugin.zip",
  });
  expect(res.status).toBe(200);
  expect(pluginLanding(review.id)?.descriptor.artifacts.plugin.url).toBe(
    `${local}/plugins/${review.id}/1.0.0/plugin.zip`,
  );
  vi.stubEnv("OKF_URL", "http://docs.example.org");
  expect(publishedDownload(new Request(local), { file: review.id + ".zip" }).status).toBe(404);
});
