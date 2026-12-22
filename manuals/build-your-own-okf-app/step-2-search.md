---
type: Tutorial
title: Step 2, search bundles
description: The command line fetches bundles from folders, zip files and Git repositories, builds an index and searches it.
tags: [tutorial, cli, sources, search]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:50:00Z" }
---

# What you get

The command line of [step 1](step-1-check.md) reads one folder. Now it gets
a list of sources and two commands more. `sync` fetches the sources and
builds an index. `search` finds pages in all of them.

```bash
cd tutorial/step-2-search
node wiki.ts sync
node wiki.ts search restore backup
```

Two packages join. `@okfmono/okf-sources` brings bundles from where they
lie, and `@okfmono/okf-index` puts them into one SQLite file and searches
it. In your own application both go into `dependencies`, followed by
`npx npm@11 install` in the root.

# Name the sources

The file `wiki.json` lists where the bundles come from:

```json
{
  "sources": [
    {
      "id": "handbook",
      "kind": "directory",
      "directory": "../handbook",
      "layout": "bundle"
    },
    {
      "id": "manuals",
      "kind": "directory",
      "directory": "../../manuals",
      "layout": "collection"
    }
  ]
}
```

The `layout` says what lies there. A `bundle` is one bundle. A
`collection` is a folder with one bundle per subfolder, such as the manuals
of the OKF Viewer.

A source can also be a zip file or a Git repository. Add one of these
entries to the list to try it:

| Kind | Entry |
| --- | --- |
| zip file | `{ "id": "backup", "kind": "zip", "file": "handbook.zip" }` |
| Git repository | `{ "id": "examples", "kind": "git", "url": "https://github.com/arpablo/HenniOKFMono.git", "path": "examples", "layout": "collection" }` |

For a private repository the entry names an environment variable in
`tokenVariable`, whose name starts with `OKF_SOURCE_`. The token itself
never stands in the file.

# Read the list

`parseSourceList()` checks the file and explains what is wrong with an
entry:

```ts
function readSources(): Source[] {
  const { sources, errors } = parseSourceList(fs.readFileSync("wiki.json", "utf8"));
  if (errors.length > 0) throw new Error(errors.join("\n"));
  return sources;
}
```

# Fetch and index

`sync` does three things in a row. It fetches the sources, builds the index
and removes what it no longer needs:

```ts
export async function syncLibrary(): Promise<string> {
  const loaded = await loadSources(readSources(), options);
  const { counts } = buildIndex(loaded.bundles, `${INDEX}.new`, loaded.findings);
  closeIndex();
  fs.renameSync(`${INDEX}.new`, INDEX);
  cleanUpStorage(options.storage, statesOf(loaded.results));
```

The index is built in a second file and takes its place at the end. A
search that runs at the same time sees the old index or the new one, never
half of one. `closeIndex()` lets go of the old file, which Windows demands
before a file is replaced.

A source that cannot be reached does not stop the others. `loadSources()`
keeps the last state it fetched and reports the reason as a finding, which
the command prints below the counts.

Everything lands in `.data/`. The folder can be deleted at any time, the
next `sync` builds it again.

# Search

Before anything is read, the package has to know where the index lies.
`configureIndex()` tells it, once per process:

```ts
export function openLibrary(): void {
  configureIndex({
    indexFile: () => INDEX,
    bundleRoot: bundleRootOf(readSources(), options),
  });
}
```

Then one function does the work. The empty object stands for the filters,
such as a tag or a single bundle. With `correct` the search takes the
closest word of the index for a word that stands on no page:

```ts
  const result = search(words, {}, SHOWN, 0, new Date(), { correct: true });
  if (!result) return null;
```

`search()` answers `null` while there is no index. The command then asks
for a `sync`.

An excerpt comes in parts, and the parts that match carry `mark`. So every
application can show them in its own way. The command line prints them
bold.

# Try it

```text
$ node wiki.ts sync
7 bundles, 104 pages
```

The search needs no exact spelling:

```text
$ node wiki.ts search relase
20 pages found
"relase" read as "release"
Release checklist  (Team Handbook)
  The steps from the last change to the new version. Steps Run every test and wait for the result. Write down what changed, in…
...
```

In the root of the repository `npx vitest run tutorial/step-2-search` runs
the tests of the step.
