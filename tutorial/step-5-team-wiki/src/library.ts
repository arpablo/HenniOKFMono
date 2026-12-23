import fs from "node:fs";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { closeIndex } from "@okfmono/okf-index/read";
import { bundleRootOf, cleanUpStorage, loadSources, statesOf } from "@okfmono/okf-sources/load";
import { type Source, parseSourceList } from "@okfmono/okf-sources/source";

const INDEX = ".data/index.sqlite";
const options = {
  storage: ".data/sources",
  token: (source: { tokenVariable?: string }) =>
    (source.tokenVariable && process.env[source.tokenVariable]) || null,
};

/** The sources of `wiki.json`; an entry that is wrong stops the command. */
function readSources(): Source[] {
  const { sources, errors } = parseSourceList(fs.readFileSync("wiki.json", "utf8"));
  if (errors.length > 0) throw new Error(errors.join("\n"));
  return sources;
}

/** Tells the packages where the index and the files of the bundles lie. */
export function openLibrary(): void {
  configureIndex({
    indexFile: () => INDEX,
    // Reads wiki.json anew, so a running website finds a source that joined later.
    bundleRoot: (bundle) => bundleRootOf(readSources(), options)(bundle),
    bundleHref: (bundle) => `/read/${bundle}`,
  });
}

/** Fetches every source and builds the index anew. */
export async function syncLibrary(): Promise<string> {
  const loaded = await loadSources(readSources(), options);
  const { counts } = buildIndex(loaded.bundles, `${INDEX}.new`, loaded.findings);
  closeIndex();
  fs.renameSync(`${INDEX}.new`, INDEX);
  cleanUpStorage(options.storage, statesOf(loaded.results));

  const problems = loaded.findings.map((finding) => `  ${finding.scope}  ${finding.text}`);
  return [`${counts.bundles} bundles, ${counts.concepts} pages`, ...problems].join("\n");
}
