# Status: The application

What exists and since when, on the one application, its name and start, addresses, start page of the library, landing page, status page.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2027-01-02: images from the internet

An image on another server shows while the feature `web-images` is on: on at
first in the desktop app, off at first on the web (decision 207,
determination ND).

## 2027-01-01: the checks in modules

What is checked on a bundle that was read stands in modules in
`packages/okf/src/checks/`, apart from the reader, and maps, hazards, embeds,
the vocabulary and the profile have the same form (decision 203, step 2 of 4,
determination MW). No finding changed, compared as for step 1, and neither did
anything else `readBundle()` gives for the same 36 bundles.

## 2027-01-01: the register of the rules

Every finding code is a rule in a module of `packages/okf/src/rules/`, with
its severity, source, labels and versions of OKF (decision 203, step 1 of 4,
determination MV). No finding changed: the 36 bundles of this repository, its
fixtures and HenniOKFExamples gave the same ones before and after, under both
settings of the version and with each extension off once.

## 2026-12-31: how complete a bundle is

The page of the findings of a bundle has a section "Completeness": three
bars, described, reviewed and sourced, each of which opens the pages with
gaps (decision 199, determination MR). Looked at in Chromium only.

## 2026-12-31: checks against other versions of OKF

The switch "Check against OKF 0.1 and 0.2" of `/settings/viewer`, off at
first, adds a section to the page of the findings of a bundle: what a reader
of an earlier version would find (decision 194, determination MM). The switch
"Check against the version of the bundle", off as well, has findings and
conformance follow the declared version (decision 195, MN). Looked at
in Chromium only.

## 2026-12-29: the welcome page with the features since 2026-12-22

`/welcome` has eight chapters in place of six. The new ones introduce maps
with their reader and the converters for Obsidian and CSV files, each with a
picture in every layout that has its own (decision 180, determination LX).
The list of every feature, the roles and the other chapters name what came
since. Looked at in Chromium only.

## 2026-12-28: a switch for the reader for maps

The section "Extensions" of `/settings/viewer` also switches the reader for
maps (decision 168, determination LM). On by default. Looked at in Chromium
only.

## 2026-12-27: a switch for the pictures inside SVG files

An SVG file opened on its own shows the photos it holds, and the section
"Extensions" of `/settings/viewer` switches that off (decision 165,
determination LK). Checked in Chromium. The policy itself was checked in
Safari 27.2 with made-up files, the switch was not.

## 2026-12-27: switches for ratings and related pages

The section "Extensions" of `/settings/viewer` also switches the ratings
with the favorites, and the related pages (decision 164, determination LJ).
Both are on by default. Looked at in Chromium only.

## 2026-12-27: guests and extensions on one page

`/settings/viewer`, "Viewer Configuration", holds the toggles for guests
and those of the extensions in two sections that fold, with the
explanations behind "?" (decision 160, determination LG). The former
addresses `/settings/access` and `/settings/extensions` lead to its
sections. Looked at in Chromium only.

## 2026-12-24: every option in both Compose files

`docker/compose.local.yml` and `docker/compose.vps.yml` show the same list
of every option of the viewer, the optional ones commented out (decision
138, determination KD). `tests/compose.test.ts` compares both with the page
"Settings" of the manual.

## 2026-12-24: the semantic search on `/status`

The page says whether the semantic search is on, which library and version
compute the vectors, the model and the pages with vectors (decision 136,
determination KB). `src/lib/semantic-rows.tsx` makes the rows, `engine.ts`
of `@okfmono/okf-embeddings` names the library.

## 2026-12-24: the release on `/status`

The version comes from the Git tag and links to its release on GitHub
(decision 135, determination JZ): `OKF_VERSION` in the image,
`src/lib/release-version.ts` in an installation from the source code.
`docker/compose.local.yml` passes on every setting of `.env` and
`sources.env` and fetches a newer image at `up -d`.

## 2026-12-23: visits per day on `/status`

The start page and the welcome page are counted per day, without names
(decision 134, determination JY). `src/lib/visits.ts` keeps the numbers in
`visits.json`, both backups archive it.

## 2026-12-23: `/install.md` asks about the configuration in plain words

The agent asks up to ten questions in three groups without naming a
variable, repeats the answers and builds `apps/bundle-viewer/.env.local`
with a comment above each line (decision 132, determination JW). New are
private Git servers, other devices, e-mail and signing up. `npm run viewer`
now works from another device at an address of `OKF_TRUSTED_ORIGINS`
(`src/lib/dev-origins.ts`).

## 2026-12-22: the settings in five areas, with what needs attention

`/settings` groups the pages of the admin into Library, People and access,
Appearance, Extensions and System. A box above them
(`src/components/attention-overview.tsx`, `src/lib/attention.ts`) names
failed readings and sources, pages due for review and a failed or overdue
backup. Both backups note each run in `backup-state.json`
(`src/lib/backup.ts` reads it), and `/status` shows it. Priority 8 of
`Optimierungen.md`, decision 115, determinations IY and IZ.

## 2026-12-22: the status page shows a build of the index

While a new index is being built, the first row of the reading on
`/status` says since when, and that everyone reads the last version until
then (`buildingSince()` in `library.ts`). It does not reload by itself.
The user agreed to the row. Priority 4 of `Optimierungen.md`,
decision 116.

## 2026-12-22: every feature on the welcome page, `/install.md`

`/welcome` lists every feature in eight groups and offers a sentence with
which a language model installs a viewer (decision 110, determination IK).
`/install.md` holds the instructions: requirements, questions about the
features, commands, settings, checks. `OKF_EXTENSIONS` names the extensions
that are on until the admin switches one. `npm run viewer` reads
`apps/bundle-viewer/.env.local`.

## 2026-12-09: "Explore" in the header menu

- Graph, Tags and Types stand in the header menu under "Explore", a
  button that opens them as a small list; on a phone under the word in the
  open menu (decision 55, determination EZ, `MenuGroup`).

## 2026-12-09: the OKF Viewer and its start configuration

- The application is named **OKF Viewer** in the interface, for passkeys
  and agents, in the handbooks (OKF Viewer Quickstart, OKF Viewer Manual,
  Introducing the OKF Viewer), `knowledge/`, `README.md`, `INSTALL.md` and
  the library files of `examples/`; directory, package, image, container
  and the slugs of the handbooks keep their names (decision 56,
  determination FA).
- `npm run viewer -- <path>` starts the development server on a bundle,
  a directory of bundles, a zip file or a library file; `OKF_BUNDLE`
  takes a directory of bundles too. The library file may write its
  folders as an outline; another seed seeds the library anew, the old one
  kept as `library.previous.json` (determinations FB, FC). The new page
  "The start configuration" of the manual describes it with examples.
- The screenshots of the handbooks are taken anew with the new name.

## 2026-12-09: "Read now" on About and Sources

- The admin reads the sources anew from `/about` and `/settings/sources`
  too, not only from `/status`.

## 2026-12-09: a landing page

- `/welcome` introduces the OKF Viewer to new visitors, after the welcome
  page of the earlier application of the user: the same structure, motion
  and way of hooking it in (the first visit to `/` leads there once, the
  info sign of the header leads there). Texts from the article
  `introducing-henniokf`; determination FF, unconfirmed.

## 2026-12-07: the status of the instance

- **`@okfmono/okf-next`:** `status`, `version`, `readNowAction()`,
  `STATUS_PATH`; **`@okfmono/okf-react`:** `status`;
  **`@okfmono/okf-accounts`:** the permission `status` (determinations CG
  to CJ).
- **The bundle viewer:** `/status` for the admin with "Read now", the
  last read in the state, `OKF_COMMIT` and `OKF_BUILT_AT`.

## 2026-12-07: one application

- **The bundle viewer** is the only application (decision 21): it
  takes `OKF_BUNDLE` as the short way to one bundle and opens it from the
  start page when the library holds one bundle and no folder
  (determinations DG to DJ); 49 browser tests pass.
- **`docker/`:** `compose.vps.yml` and
  `vps.env.example` pass `OKF_BUNDLE`, `INSTALL.md` shows one mounted
  bundle. The workflow "Image" passes the variables of the backup with
  `sudo env`, since `sudo -E` dropped them on the runner.

## 2026-12-07: the name bundle viewer

- **`apps/bundle-viewer`** is the new name of the application, package
  `@okfmono/bundle-viewer`, image `okf-bundle-viewer`, MCP server
  `okf-bundle-viewer` (decision 22, determination DK). The container, the
  Compose project, the data directory `/srv/okf-bundle-viewer` and the
  backups carry the name too; the interface is titled "OKF Bundle Viewer".

## 2026-12-06: the bundle viewer

- **`apps/bundle-viewer`:** the application (decision 12,
  determinations AG to AM): a Next.js web application that shows several
  bundles from the sources of a library file (`OKF_LIBRARY`), sorted into
  folders, with tiles that show the photos `folder.webp` and
  `bundle.webp`, reading pages, search over all bundles, one bundle or a
  folder, graphs, the image viewer, a page about the library, English and
  German. Page `apps/bundle-viewer.md` in `knowledge/`.
- **Tests:** 21 test files, 210 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; 12 browser tests of the bundle viewer pass
  (`npm run test:e2e`).
