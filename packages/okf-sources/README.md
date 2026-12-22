# @okfmono/okf-sources

Brings OKF bundles from where they lie. A source is a directory, a zip file
or a Git repository. A directory and a repository hold one bundle
(`"layout": "bundle"`) or one per subdirectory (`"layout": "collection"`).

```ts
import { loadSources } from "@okfmono/okf-sources/load";
import { parseSourceList } from "@okfmono/okf-sources/source";

const { sources, errors } = parseSourceList(
  JSON.stringify({
    sources: [{ id: "docs", kind: "directory", directory: "docs", layout: "collection" }],
  }),
);
for (const error of errors) console.error(error);

const loaded = await loadSources(sources, { storage: ".data/sources" });
for (const bundle of loaded.bundles) console.log(bundle.name, bundle.root);
for (const finding of loaded.findings) console.error(finding.text);
```

Git repositories and zip files are kept below `storage`. When fetching
fails, the last state stays in use and a finding gives the reason.

## Modules

| Module | What it gives |
| --- | --- |
| `source` | the kinds of sources, `parseSourceList()` and `checkSource()` |
| `load` | `loadSources()`, `bundleRootOf()` for the index, `cleanUpStorage()` |

The modules `git` and `zip` serve `load` and can change without notice.

Needs Node.js 22 or newer, and the program `git` for Git repositories.
