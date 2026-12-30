# Status: The library

What exists and since when, on sources, folders, the library file and its seed, reading anew.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2026-12-30: a review older than the file is named

The converter for Obsidian names notes whose review counts by their
properties although the file changed on a later day, and the example of
`modified` no longer lists the date of creation. Determination MD.

## 2026-12-27: the page of the sources as a short list

`/settings/sources` shows two lines per source, the details behind a click,
and the forms for a new source behind two buttons (`source-manager.tsx`).
Decision 155, determination LB.

## 2026-12-26: one folder of a repository as the source of a converter

`--source-path` and `--source-branch` of every converter on
`@okfmono/okf-producer`. Tried with a public repository on GitHub, for
both converters and also in their image, not with a private one and its token. Decision 154, determination LA.

## 2026-12-26: a converter for CSV files

`apps/csv-okf` turns a table into one bundle with a page per row (`npm run
csv`), with `serve` and `publish`, a configuration `csv-okf.json` and an
example table. Not there: concept ids, Excel files, several tables in one
bundle. The guide is `manuals/connect-knowledge-sources/csv-table.md`.
Decision 149, determination KV.

## 2026-12-26: a vault says how it is converted

The file `obsidian-okf.json` at the root of a vault sets which notes are
converted, their types, the maps, the property with the last change, the
description, the provenance and what becomes of an `index.md`. All
properties of a note stand under `x-origin-properties`. Decisions 145 and
146, determinations KR and KS. A map leads through the links of all its
lists and keeps the links of a text in it, decisions 147 and 148,
determinations KT and KU.

## 2026-12-25: a converter for Obsidian

`apps/obsidian-okf` turns a vault into one bundle (`npm run obsidian`), with
`serve`, `publish` and `ids`, and an example vault. It was read by a running
viewer as a web service. Not converted: Canvas, Bases, Excalidraw, blocks of
plugins, formulas, links to a single paragraph, the size of an image, and
single line breaks, which Obsidian shows and Markdown does not. The
guide is `manuals/connect-knowledge-sources`. Decision 144, determination KP.

## 2026-12-25: a framework for converters, and the check of a web service

`@okfmono/okf-producer` holds what every converter to OKF needs besides its
format: opening a folder or a Git repository, the versions, `serve` as a
web service, `publish` into a folder or a repository, and the command line
for both. `npm run check-source -- <address>` checks a service. Git
targets are tested over `file:` only, not against a host with a token.
`/about` no longer names hidden bundles of a folder to readers. Decision
144, determination KN.

## 2026-12-25: a web service as a source

The kind `service` reads a list of bundles over HTTP and fetches the
changed ones, each as a zip file or file by file (`service.ts`,
`service-list.ts` and `http.ts` of `@okfmono/okf-sources`). The admin
creates it at `/settings/sources`, and its new bundles wait for a release.
Decision 144, determination KM.

## 2026-12-25: one contract for every kind of source

Directory, zip file and Git repository are three readers of one contract
(`contract.ts` of `@okfmono/okf-sources`), without a visible change. Decision 144, determination KL.

## 2026-12-22: the description of a folder

The admin sets the `description` of a folder at `/settings/folders/<id>`
(`describeFolder`, `DescriptionForm`), beside the cover image. The library
file took both fields before. They are now documented. Decision 113, determination IN.

## 2026-12-07: the sources of the library in the data directory

- **The bundle viewer** keeps `library.json` in `OKF_DATA`, seeded once
  from the library file of `OKF_LIBRARY` (`src/lib/store.ts`), and has
  `/settings/sources` for the admin (determinations CK to CO).
- **The bundle viewer:** `POST /sync` with `OKF_SYNC_TOKEN` or the session
  of the admin; **`@okfmono/okf-next`:** `sync-route`;
  **`@okfmono/okf-react`:** `source-manager` and `adminLinks` of the menu;
  **`@okfmono/okf-accounts`:** the permission `sources`.

## 2026-12-07: the folders in the settings

- **The bundle viewer:** `/settings/folders` and `/settings/folders/<id>`
  for the admin, `src/lib/folder-store.ts`, cover images in
  `folder-images/` of the data directory (determinations CP to CS).
- **`@okfmono/okf-react`:** `folder-manager`; **`@okfmono/okf-accounts`:**
  the permission `folders`.

## 2026-12-06: sources

- **`@okfmono/okf-sources`:** a directory, a zip file or a Git repository
  as source, with one bundle or several (decision 5, determinations H to
  N): the list of sources, fetching with Git, unpacking with `yauzl`, the
  storage, `bundleRootOf()` for the index. `subBundles()` in
  `@okfmono/okf/bundle`. Pages `packages/okf-sources.md` and
  `concepts/sources.md` in `knowledge/`.
- **Tests:** 15 test files, 154 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; Git is tested against local repositories over
  `file:`, not against GitHub or Gitea.
