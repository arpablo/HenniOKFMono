import assert from "node:assert/strict";
import path from "node:path";
import { readBundle } from "@okfmono/okf/bundle";
import { conformance } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { bundleFindings, closeIndex, listBundles } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { scpReader } from "@okfmono/okf-scp/scp";
import { bundleRootOf, loadSources } from "@okfmono/okf-sources/load";
import { parseSourceList } from "@okfmono/okf-sources/source";

/**
 * A project outside the repository that uses the installed packages.
 * `scripts/check-packages.mjs` copies it there and runs it with the path of
 * the repository, whose example bundles it reads.
 */

const root = process.argv[2];
const now = new Date("2026-12-22T00:00:00Z");

const one = readBundle(path.join(root, "examples/fina-s1-scp"), "fina-s1-scp", {
  readers: [scpReader],
});
assert.ok(one.pages.length > 0);
assert.ok(one.parts.scp, "the profile of the bundle is read");

const { sources } = parseSourceList(
  JSON.stringify({
    sources: ["examples", "faulty-examples"].map((directory) => ({
      id: directory,
      kind: "directory",
      directory: path.join(root, directory),
      layout: "collection",
    })),
  }),
);
assert.equal(sources.length, 2);

const storage = path.resolve("sources");
const loaded = await loadSources(sources, { storage });
buildIndex(loaded.bundles, path.resolve("index.sqlite"), loaded.findings);
configureIndex({
  indexFile: () => path.resolve("index.sqlite"),
  bundleRoot: bundleRootOf(sources, { storage }),
});

const bundles = listBundles();
assert.equal(bundles.length, 17);
const findings = (slug: string) => bundleFindings(slug, now);
assert.ok(conformance(findings("okf-ga4")).conformant);
assert.ok(!conformance(findings("faulty-okf")).conformant);
const found = search("bitcoin");
assert.ok(found && found.total > 0);
closeIndex();
console.log(`${bundles.length} bundles, ${found.total} pages with "bitcoin".`);
