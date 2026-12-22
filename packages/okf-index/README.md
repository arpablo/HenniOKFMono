# @okfmono/okf-index

Builds one SQLite file from OKF bundles and reads it. The index answers the
full-text search, the outline, the links between pages, the tags, the graph
and the findings.

```ts
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { listBundles } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleRootOf, loadSources } from "@okfmono/okf-sources/load";
import type { Source } from "@okfmono/okf-sources/source";

const sources: Source[] = [
  { id: "docs", kind: "directory", directory: "docs", layout: "collection" },
];
const options = { storage: ".data/sources" };
const loaded = await loadSources(sources, options);

buildIndex(loaded.bundles, ".data/index.sqlite", loaded.findings);
configureIndex({
  indexFile: () => ".data/index.sqlite",
  bundleRoot: bundleRootOf(sources, options),
});

for (const bundle of listBundles()) console.log(bundle.slug, bundle.title);
for (const hit of search("install")?.hits ?? []) console.log(hit.title, hit.href);
```

`configureIndex()` is called once per process, before anything is read. Until
then the index counts as absent.

## Modules

| Module | What it gives |
| --- | --- |
| `build` | `buildIndex()` |
| `config` | `configureIndex()` with the place of the index and the addresses of pages |
| `read` | bundles, pages, outline, links, media and findings |
| `search` | `search()` with its filters, `suggestions()` |
| `view` | what a reading page needs, such as the table of contents |
| `tags`, `type-pages`, `recent` | pages by tag, by type and by their last change |
| `graph` | the graph of a bundle or around one page |
| `scope` | which bundles the reader at hand may see |

The other modules serve these and the packages above. They can change
without notice.

Needs Node.js 22 or newer.
