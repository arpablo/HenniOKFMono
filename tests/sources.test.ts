import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import yazl from "yazl";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { clearIndexConfig, configureIndex } from "@okfmono/okf-index/config";
import { closeIndex, listBundles, listFindings, readPageSource } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleRootOf, cleanUpStorage, loadSources, statesOf } from "@okfmono/okf-sources/load";
import { parseSourceList } from "@okfmono/okf-sources/source";
import { FIXTURES, cleanUp, tempDir } from "../test-support/helpers";

/**
 * From a list of sources to the index: a directory with several bundles, a
 * directory that is one bundle and a zip file, as "Using the packages"
 * shows it. If this test changes, the page changes along.
 */

describe("from a list of sources to the index", () => {
  const dir = tempDir("sources");
  const storage = path.join(dir, "storage");
  const indexFile = path.join(dir, "index.sqlite");

  beforeAll(async () => {
    const zip = new yazl.ZipFile();
    zip.addBuffer(
      Buffer.from('---\nokf_version: "0.3"\ntitle: Lamp\n---\n\n* [Care](care.md)\n'),
      "index.md",
    );
    zip.addBuffer(Buffer.from("---\ntype: Task\ntitle: Care\n---\n\nWipe it.\n"), "care.md");
    zip.end();
    await pipeline(zip.outputStream, fs.createWriteStream(path.join(dir, "lamp.zip")));

    // 1. The list of sources, as an application keeps it in a JSON file.
    const { sources, errors } = parseSourceList(
      JSON.stringify({
        sources: [
          { id: "legacy", kind: "directory", directory: FIXTURES, layout: "collection" },
          {
            id: "retail",
            kind: "directory",
            directory: path.join(FIXTURES, "okf-acme-retail"),
            layout: "bundle",
          },
          { id: "lamp", kind: "zip", file: "lamp.zip" },
        ],
      }),
    );
    expect(errors).toEqual([]);
    // 2. Fetch and read the sources; tell the index where their bundles lie.
    const options = { storage, base: dir };
    const loaded = await loadSources(sources, options);
    configureIndex({ indexFile: () => indexFile, bundleRoot: bundleRootOf(sources, options) });
    // 3. Build the index; then remove the states nothing points to.
    buildIndex(loaded.bundles, indexFile, loaded.findings);
    cleanUpStorage(storage, statesOf(loaded.results));
  });
  afterAll(() => {
    closeIndex();
    clearIndexConfig();
    cleanUp();
  });

  it("holds the bundles of every source; a name twice gets the id of its source", () => {
    const bundles = listBundles().map((b) => [b.slug, b.source]);
    expect(bundles.sort()).toEqual([
      ["lamp", "lamp"],
      ["okf-01-legacy", "legacy"],
      ["okf-02-legacy", "legacy"],
      ["okf-acme-retail", "legacy"],
      ["okf-acme-retail-retail", "retail"],
      ["okf-appendix-a", "legacy"],
    ]);
    expect(listFindings().filter((f) => f.code === "bundle-duplicate")).toHaveLength(1);
  });

  it("reads and searches a page that came from the zip file", () => {
    const hit = search("wipe")!.hits.find((h) => h.title === "Care")!;
    expect(hit.href).toBe("/read/lamp/care");
    const lamp = listBundles().find((b) => b.slug === "lamp")!;
    expect(lamp.location).toMatch(/^state-[0-9a-f]{16}$/);
    const page = { file: "care.md" } as Parameters<typeof readPageSource>[1];
    expect(readPageSource(lamp, page)?.body).toContain("Wipe it.");
  });
});
