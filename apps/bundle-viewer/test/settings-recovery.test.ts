import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import type { Role } from "@okfmono/okf-accounts/roles";
import type { BundleRow } from "@okfmono/okf-index/read";
import {
  VISIBILITY_FILE,
  configureVisibility,
  scopeOf,
  setVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import {
  configureGuestAccess,
  readGuestAccess,
  setGuestAccess,
} from "@okfmono/okf-next/guest-access";
import { cleanUp, tempDir } from "../../../test-support/helpers";
import { featureKey, readFeatured, setFeatured } from "../src/lib/featured";
import { currentLibrary, resetLibrary } from "../src/lib/library";

/**
 * The viewer started on a restored backup: each role sees the bundles it
 * saw before, guests may what the admin allowed, and the featured bundle
 * stays. An archive from before the backup held `visibility.json` opens
 * every bundle, unless the operator adds an empty one and starts strict,
 * as the page "Backup and restore" of the documentation says.
 */

const ROLES: (Role | null)[] = [null, "user", "agent", "admin"];

afterEach(() => {
  configureVisibility(null);
  configureGuestAccess(null);
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

/** Starts the library anew on a data directory. */
async function start(data: string, strict = false) {
  resetLibrary();
  vi.stubEnv("OKF_DATA", data);
  configureVisibility(data, { strict });
  configureGuestAccess(data);
  return currentLibrary();
}

/** The slugs each role sees, in the order of `ROLES`. */
const seen = (bundles: BundleRow[]) =>
  ROLES.map((role) => {
    const scope = scopeOf(role);
    return bundles.filter((b) => !scope || scope(b)).map((b) => b.slug);
  });

function restoredBackup(data: string): string {
  const target = tempDir("settings-backup");
  execFileSync(
    process.execPath,
    [path.resolve(__dirname, "../../../docker/backup-loop.mjs"), "--once"],
    { env: { ...process.env, OKF_DATA: data, BACKUP_DIR: target } },
  );
  const archive = fs.readdirSync(target).find((f) => f.endsWith(".tar.gz"))!;
  const restored = tempDir("settings-restored");
  execFileSync("tar", ["-xzf", path.join(target, archive), "-C", restored]);
  return restored;
}

/** A library of three bundles, one per level, with guests reading comments and one featured. */
async function setUp() {
  const shelf = tempDir("settings-shelf");
  for (const name of ["hidden", "internal", "open"]) {
    fs.mkdirSync(path.join(shelf, name));
    fs.writeFileSync(
      path.join(shelf, name, "index.md"),
      `---\nokf_version: "0.3"\ntitle: ${name}\ndescription: D.\n---\n# ${name}`,
    );
  }
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", shelf);
  const data = tempDir("settings-data");
  const { bundles } = await start(data);
  const key = (slug: string) => visibilityKey(bundles.find((b) => b.slug === slug)!.directory);
  setVisibility(
    new Map([
      [key("hidden"), "admin"],
      [key("internal"), "signed-in"],
    ]),
  );
  setGuestAccess("readComments", true);
  setFeatured(await currentLibrary(), featureKey(bundles.find((b) => b.slug === "open")!));
  return data;
}

const ALL = ["hidden", "internal", "open"];
const AS_SET = [["open"], ["internal", "open"], ["internal", "open"], ALL];

it("gives every role the same access after a restore", async () => {
  const data = await setUp();
  expect(seen((await currentLibrary()).bundles)).toEqual(AS_SET);
  const library = await start(restoredBackup(data));
  expect(seen(library.bundles)).toEqual(AS_SET);
  expect(readGuestAccess()).toEqual(["readComments"]);
  expect(readFeatured(library)?.bundle.slug).toBe("open");
});

it("opens every bundle of an older archive without visibility.json, strict or not", async () => {
  const data = await setUp();
  fs.rmSync(path.join(data, VISIBILITY_FILE));
  const { bundles } = await start(restoredBackup(data), true);
  expect(seen(bundles)).toEqual([ALL, ALL, ALL, ALL]);
});

it("keeps an older archive with the admins when an empty file is added and the start is strict", async () => {
  const data = await setUp();
  fs.rmSync(path.join(data, VISIBILITY_FILE));
  const restored = restoredBackup(data);
  fs.writeFileSync(path.join(restored, VISIBILITY_FILE), '{ "version": 2, "bundles": {} }');
  const { bundles } = await start(restored, true);
  expect(seen(bundles)).toEqual([[], [], [], ALL]);
});
