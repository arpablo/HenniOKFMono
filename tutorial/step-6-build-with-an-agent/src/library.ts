import fs from "node:fs";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { closeIndex } from "@okfmono/okf-index/read";
import { bundleRootOf, cleanUpStorage, loadSources, statesOf } from "@okfmono/okf-sources/load";
import { type Source, parseSourceList } from "@okfmono/okf-sources/source";

const SOURCES = "sources.json";
const INDEX = ".data/index.sqlite";
const options = { storage: ".data/sources" };

/** The sources of `sources.json`; an entry that is wrong stops the command. */
function readSources(): Source[] {
  const { sources, errors } = parseSourceList(fs.readFileSync(SOURCES, "utf8"));
  if (errors.length > 0) throw new Error(errors.join("\n"));
  return sources;
}

/** Tells the packages where the index and the files of the bundles lie. */
export function openLibrary(): void {
  configureIndex({
    indexFile: () => INDEX,
    // Reads sources.json anew, so a running website finds a source that joined later.
    bundleRoot: (bundle) => bundleRootOf(readSources(), options)(bundle),
    bundleHref: (bundle) => `/read/${bundle}`,
  });
}

/**
 * Reads every source and builds the index anew. A source that cannot be read
 * or holds no bundle stops it and the index stays as it was: without its
 * bundles the list would look as if nothing needed attention.
 */
export async function syncLibrary(): Promise<string> {
  const loaded = await loadSources(readSources(), options);
  if (loaded.findings.length > 0) {
    const problems = loaded.findings.map((finding) => finding.text);
    throw new Error([...problems, "The list was not changed."].join("\n"));
  }
  const { counts } = buildIndex(loaded.bundles, `${INDEX}.new`, loaded.findings);
  closeIndex();
  fs.renameSync(`${INDEX}.new`, INDEX);
  cleanUpStorage(options.storage, statesOf(loaded.results));
  return `${counts.bundles} bundles, ${counts.concepts} pages`;
}
