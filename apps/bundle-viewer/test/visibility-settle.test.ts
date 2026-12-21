import fs from "node:fs";
import path from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import {
  VISIBILITY_FILE,
  configureVisibility,
  readVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import { cleanUp, makeBundle, tempDir } from "../../../test-support/helpers";
import { currentLibrary, resetLibrary } from "../src/lib/library";

/**
 * A new library keeps its bundles at the default level; a library of an
 * earlier start, from the time when `everyone` was the default, keeps its
 * bundles visible, should the installation be strict.
 */

afterEach(() => {
  configureVisibility(null);
  resetLibrary();
  vi.unstubAllEnvs();
  cleanUp();
});

function setUp() {
  const root = makeBundle(
    { "index.md": '---\nokf_version: "0.3"\ntitle: Docs\ndescription: D.\n---\n# Docs' },
    "docs",
  );
  const data = tempDir("visibility-settle");
  vi.stubEnv("OKF_LIBRARY", "");
  vi.stubEnv("OKF_BUNDLE", root);
  vi.stubEnv("OKF_DATA", data);
  configureVisibility(data);
  return data;
}

const versionIn = (data: string) =>
  JSON.parse(fs.readFileSync(path.join(data, VISIBILITY_FILE), "utf8")).version;

it("leaves the bundles of a new library at the default level", async () => {
  const data = setUp();
  const library = await currentLibrary();
  expect(library.bundles).toHaveLength(1);
  expect(versionIn(data)).toBe(2);
  expect(readVisibility().size).toBe(0);
});

it("keeps the bundles of a library from an earlier start visible to everyone", async () => {
  const data = setUp();
  await currentLibrary();
  // As if the library were from before: no file of the visibility yet.
  fs.rmSync(path.join(data, VISIBILITY_FILE));
  resetLibrary();
  const library = await currentLibrary();
  const key = visibilityKey(library.bundles[0].directory);
  expect(readVisibility()).toEqual(new Map([[key, "everyone"]]));
  expect(versionIn(data)).toBe(2);
});
