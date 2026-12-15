import fs from "node:fs";
import { readConfig } from "../src/lib/config";
import { switchExtension } from "../src/lib/extensions";
import { buildIndex } from "@okfmono/okf-index/build";
import { listBundles } from "@okfmono/okf-index/read";
import { reviewReleases } from "@okfmono/okf-plugins/releases";
import path from "node:path";
import { afterAll, expect, it, vi } from "vitest";
import { cleanUp, tempDir, makeBundle, setIndex } from "../../../test-support/helpers";
import { resetLibrary } from "../src/lib/library";
import { applyReview, approvalToken, reviewPage } from "../src/lib/release-admin";
import {
  changeRelease,
  releaseFile,
  releaseView,
  storedArchive,
  withReleases,
} from "../src/lib/release-store";
import { parseDescriptor } from "@okfmono/okf-next/plugin-release";
import {
  pluginDocument,
  pluginLanding,
  publishedDownload,
  publishedPlugin,
} from "../src/lib/published-plugins";
import { sha256 } from "@okfmono/okf-plugins/export";

afterAll(() => {
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});
const base = "https://docs.example.org";
const admin = { id: "a", role: "admin", username: "a", name: "A", via: "session" } as const;
function download(file: string, version?: string, artifact = "plugin.zip", etag = "") {
  return publishedDownload(new Request(base, { headers: { "if-none-match": etag } }), {
    file,
    version,
    artifact,
  });
}
it("publishes reviewed bytes atomically and enforces withdrawal on every download", async () => {
  vi.stubEnv("OKF_DATA", tempDir("release-admin"));
  vi.stubEnv("OKF_LIBRARY", path.join(__dirname, "../../../examples/library.json"));
  vi.stubEnv("OKF_PLUGIN_RELEASES", "1");
  vi.stubEnv("OKF_URL", base);
  expect(download("marketplace.json").status).toBe(404);
  const { market, reviews } = await reviewPage(base);
  const [first, second] = reviews.filter((r) => r.ok);
  if (!first || !second || !market) throw Error(JSON.stringify(reviews.filter((r) => !r.ok)));
  const { id, version } = first;
  const form = new FormData();
  for (const [k, v] of Object.entries({
    kind: "approve",
    id,
    revision: "0",
    token: approvalToken(first),
  }))
    form.set(k, v);
  expect(await applyReview(null, base, form)).toBe(false);
  expect(await applyReview({ ...admin, role: "user" }, base, form)).toBe(false);
  expect(await applyReview({ ...admin, via: "apiKey" }, base, form)).toBe(false);
  expect(await applyReview(admin, "https://other.example", form)).toBe(false);
  form.set("token", "invalid");
  expect(await applyReview(admin, base, form)).toBe(false);
  form.set("token", approvalToken(first));
  expect(await applyReview(admin, base, form)).toBe(true);
  const landing = pluginLanding(id)!;
  expect(landing.files.map((f) => f.path)).toEqual(Object.keys(first.files).sort());
  for (const file of landing.files) {
    const original = first.files[file.path];
    expect(file.bytes).toBe(Buffer.byteLength(original));
    expect(original.startsWith(file.preview)).toBe(true);
    expect(file.partial).toBe(file.preview !== original);
  }
  const descriptor = parseDescriptor(await pluginDocument(id, "json").json(), base, id);
  expect(descriptor.skills).toEqual(first.definition.skills.map((s) => s.name));
  expect(descriptor.artifacts.codexMarketplace.name).toBe(market.name + "-" + id);
  for (const change of [
    { schemaVersion: 2 },
    { id: "another" },
    { version: "01.0.0" },
    { state: "deprecated" },
    { requiresMcp: true },
  ]) {
    expect(() => parseDescriptor({ ...descriptor, ...change }, base, id)).toThrow();
  }
  for (const change of [
    { bytes: -1 },
    { sha256: "invalid" },
    { url: "https://other.example/plugin.zip" },
  ]) {
    const artifacts = {
      ...descriptor.artifacts,
      plugin: { ...descriptor.artifacts.plugin, ...change },
    };
    expect(() => parseDescriptor({ ...descriptor, artifacts }, base, id)).toThrow();
  }
  const old = download(id + ".zip");
  const etag = old.headers.get("etag")!;
  expect(sha256(Buffer.from(await old.arrayBuffer()))).toBe(first.plugin.sha256);
  expect(download(id, version, "plugin.zip", etag).status).toBe(304);
  expect(
    sha256(Buffer.from(await download(id, version, "marketplace.zip").arrayBuffer())),
  ).toBe(first.marketplace.sha256);
  switchExtension(readConfig(), "skills", false);
  expect(pluginLanding(id)).toBeNull();
  expect(pluginDocument(id, "json").status).toBe(404);
  expect(download(id, "latest").status).toBe(404);
  expect(download(id, version, "plugin.zip", etag).status).toBe(404);
  expect(download("marketplace.json").status).toBe(404);
  switchExtension(readConfig(), "skills", true);
  const catalog = await download("marketplace.json").text();
  expect(catalog).toContain(base + "/plugins/" + id + "/" + version + "/plugin.zip");
  expect(catalog).toContain(first.plugin.sha256);
  withReleases(releaseFile(), true, (db) => {
    const approve = { kind: "approve", market, review: second } as const;
    expect(() => changeRelease(db, "b", base, 0, approve)).toThrow("Stale review");
    expect(() => changeRelease(db, "a", base, 1, { ...approve, review: first })).toThrow(
      "Stale candidate",
    );
    db.exec(
      "CREATE TEMP TRIGGER fail BEFORE UPDATE OF catalog ON settings BEGIN SELECT RAISE(ABORT,'interrupted'); END",
    );
    expect(() => changeRelease(db, "b", base, 1, approve)).toThrow("interrupted");
    expect(releaseView(db).revision).toBe(1);
    expect(storedArchive(db, second.id, null, "plugin")).toBeNull();
    expect(storedArchive(db, id, null, "plugin")).toEqual(first.plugin.bytes);
  });
  expect(await download("marketplace.json").text()).toBe(catalog);
  withReleases(releaseFile(), true, (db) => {
    changeRelease(db, "b", base, 1, { kind: "approve", market, review: second });
    changeRelease(db, "a", base, 2, { kind: "deprecate", id, successor: second.id });
    expect(releaseView(db).plugins).toHaveLength(2);
    expect(publishedPlugin(id)?.descriptor.successor).toBe(second.id);
    changeRelease(db, "a", base, 3, { kind: "rename", id, successor: second.id });
    expect(releaseView(db).renames[id]).toBe(second.id);
    changeRelease(db, "a", base, 4, { kind: "removal-policy", force: true });
    changeRelease(db, "a", base, 5, { kind: "withdraw", id: second.id });
    expect(db.prepare("SELECT count(*) FROM events").pluck().get()).toBe(6);
  });
  expect(await download("marketplace.json").json()).toMatchObject({
    plugins: [],
    renames: { [id]: null, [second.id]: null },
    forceRemoveDeletedPlugins: true,
  });
  for (const name of [id, second.id]) {
    expect(download(name + ".zip").status).toBe(404);
    expect(download(name, version, "plugin.zip", etag).status).toBe(404);
    expect(download(name, version, "marketplace.zip").status).toBe(404);
  }
  fs.writeFileSync(releaseFile(), "unreadable store");
  expect(pluginLanding(id)).toBeNull();
  expect(pluginDocument(id, "json").status).toBe(404);
  expect(download("marketplace.json").status).toBe(404);
  vi.stubEnv("OKF_PLUGIN_RELEASES", "");
  expect(download("marketplace.json").status).toBe(404);
}, 30000);

it("keeps five versions and never reassigns a version after rollback", () => {
  const market = {
    name: "docs",
    title: "Docs",
    owner: "Owner",
    description: "Plugins of Docs.",
  };
  vi.stubEnv("OKF_DATA", tempDir("retention"));
  vi.stubEnv("OKF_PLUGIN_RELEASES", "1");
  vi.stubEnv("OKF_URL", base);
  withReleases(releaseFile(), true, (db) => {
    let id = "";
    let previous = "";
    let pinned = "";
    for (let i = 0; i < 6; i++) {
      const root = makeBundle({
        "index.md":
          '---\nokf_version: "0.3"\ntitle: Docs\ndescription: A library.\n---\n# Docs',
        "task.md":
          "---\ntype: OKF-Skill\ntitle: Task\ndescription: When to run.\n---\n# Task " + i,
      });
      const dir = tempDir("retention-index");
      const restore = setIndex(dir, { docs: root });
      try {
        buildIndex(
          [
            {
              name: "docs",
              directory: "docs",
              root,
              source: "",
              location: "docs",
              commit: null,
              rank: 0,
            },
          ],
          path.join(dir, "index.sqlite"),
        );
        const [review] = reviewReleases(
          listBundles(),
          market,
          { base },
          releaseView(db).versions,
        );
        if (!review?.ok) throw Error(JSON.stringify(review));
        id = review.id;
        expect(review.version).toBe("1.0." + i);
        changeRelease(db, "a", base, i, { kind: "approve", review, market });
        if (i === 1) {
          previous = review.plugin.sha256;
          pinned = publishedPlugin(id)!.descriptor.artifacts.plugin.url;
        }
        if (i === 2) {
          expect(download(id, "latest").headers.get("location")).not.toBe(pinned);
          expect(download(id, pinned.split("/").at(-2)).headers.get("etag")).toBe(
            '"' + previous + '"',
          );
        }
      } finally {
        restore();
      }
    }
    expect(releaseView(db).history).toHaveLength(5);
    expect(() =>
      changeRelease(db, "a", base, 6, { kind: "rollback", id, version: "1.0.0" }),
    ).toThrow("Version unavailable");
    changeRelease(db, "a", base, 6, { kind: "rollback", id, version: "1.0.1" });
    expect(sha256(storedArchive(db, id, null, "plugin")!)).toBe(previous);
    expect(releaseView(db).versions.get(id)).toBe("1.0.6");
    // One bad version can leave: not the selected one, and its number stays taken.
    expect(() =>
      changeRelease(db, "a", base, 7, { kind: "block", id, version: "1.0.1" }),
    ).toThrow("Activate another version first");
    expect(storedArchive(db, id, "1.0.5", "plugin")).not.toBeNull();
    changeRelease(db, "a", base, 7, { kind: "block", id, version: "1.0.5" });
    expect(storedArchive(db, id, "1.0.5", "plugin")).toBeNull();
    expect(storedArchive(db, id, "1.0.5", "marketplace")).toBeNull();
    expect(storedArchive(db, id, "1.0.4", "plugin")).not.toBeNull();
    expect(sha256(storedArchive(db, id, null, "plugin")!)).toBe(previous);
    expect(releaseView(db).history.map((r) => r.version)).not.toContain("1.0.5");
    expect(releaseView(db).versions.get(id)).toBe("1.0.6");
    expect(() =>
      changeRelease(db, "a", base, 8, { kind: "block", id, version: "1.0.5" }),
    ).toThrow("Version unavailable");
    expect(db.prepare("SELECT action,version FROM events WHERE revision=8").get()).toEqual({
      action: "block",
      version: "1.0.5",
    });
  });
});
