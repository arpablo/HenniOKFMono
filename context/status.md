# Status

What exists, since when, and what is open. The newest state stands first.
Update after every step.

## 2026-12-22: the search for readers finds more

`tests/search-questions.ts` holds 60 searches in English and German with the
pages that answer them, and `tests/search-quality.test.ts` measures how
often one is among the first five hits. The search page and `/api/search`
correct a word that stands on no page (`words.ts` in
`packages/okf-index/src/`) and, with `OKF_EMBEDDING_MODEL`, add pages close
in meaning (`closePages()` in the viewer).

| Right page among the first five, of 60 | Before | Corrected words | With the model too |
| --- | ---: | ---: | ---: |
| Within the bundle | 34 | 42 | 56 |
| In the whole library | 36 | 44 | 52 |

Priority 6 of `Optimierungen.md`, decision 115, determinations IW and IX.
Open: related pages on a reading page. Not measured: the model on the VPS.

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

## 2026-12-22: more browsers, a Git source and load tests

The browser tests run in Firefox and WebKit too (`OKF_BROWSER`), and
`npm run load` measures the production build on synthetic libraries of up
to 50,000 pages. Both form `long.yml`, which runs at a release and by hand.
Every check now counts the statements of an operation in a small and in a
large bundle (`tests/load.test.ts`) and compares the package graph
(`tests/package-graph.test.ts`). A Git source with a token is tested in the
browser (`e2e/git-source.spec.ts`). The phone test "keeps the place" no
longer depends on when the page is hydrated. Priority 9 of
`Optimierungen.md`, decision 115, determination IT. `npm run screenshots`
takes every screenshot of the articles. Open: the long context files.

## 2026-12-22: a broad search with less work

The full-text search reads the location and the excerpt only of the hits it
returns (`search.ts` in `packages/okf-index/src/`), and `countHits()` counts
for the wider ways of an empty search page. A search for a word on all
5,000 pages of a synthetic bundle took 41 instead of 168 ms (one machine).
Priority 5 of `Optimierungen.md`, decision 115, determination IR.

## 2026-12-22: the index is built in the background

A worker thread builds the index (`index-builder.ts` and `index-worker.ts`
in `apps/bundle-viewer/src/lib/`). Readers get the last version until the
new one is in place, and wait at most half a second for a look at the
sources. The index, the sources and the state change together. An action
of the admin and "Read now" wait for the new version. During the rebuild
of a synthetic bundle of 5,000 pages the longest request for a reading page
took 1.3 s instead of 7.9 s (one machine). First step of priority 4 of
`Optimierungen.md`, decision 115, determination IQ. Open: a valid
index reused at a start.

## 2026-12-22: a page opens with less work

A request reads each bundle, its outline and each file once
(`prepareReading()` in `apps/bundle-viewer/src/lib/reading.ts`), counts
the findings of its own file only (`countPageFindings`) and the open
comments of all embeds in one query (`countOpenComments`). The pages look
the same. In a synthetic bundle of about 5,000 pages an ordinary page took
163 ms instead of 306 ms, one with 20 embeds 302 ms instead of 468 ms
(medians on one machine). Priority 3 of `Optimierungen.md`, decision 115,
determination IP.

## 2026-12-22: `search` of MCP without a query is faster

Without `query` the tool `search` builds the location, the markers and the
excerpt only for the pages it answers, not for every match. The answers
are the same, `total` included. On a synthetic bundle of 5,000 pages with
limit 20 a call took 56 ms instead of 2,430 ms (medians on one machine).
What remains is mostly reading and sorting the pages of the bundle. With
`query` nothing changed.

## 2026-12-22: the backup holds every setting

`docker/backup.sh` and `docker/backup-loop.mjs` left out `visibility.json`,
`access.json`, `featured.json` and `library-seed.json`. A restored library
without `visibility.json` gave every bundle the level everyone, hidden
ones too. Both now archive them, the tests start the library on a restored
backup and compare what each role sees. `Optimierungen.md` holds the plan
this comes from (decision 114, determination IO).

## 2026-12-22: the description of a folder

The admin sets the `description` of a folder at `/settings/folders/<id>`
(`describeFolder`, `DescriptionForm`), beside the cover image. The library
file took both fields before. They are now documented. Decision 113, determination IN.

## 2026-12-22: the tools of MCP give web addresses

Every page and bundle an answer of `/mcp` names carries its address for
people as `url`, beside the `uri` of the resource. The instructions of the
server, the skill `okf-reading` and `/agents.md` tell the agent to link
with `url` and never to show `okf://` (decision 112, determination IM).

## 2026-12-22: the descriptions for agents know MCP without a key

`/agents.md`, `/llms.txt` and `/openapi.json` say at the request whether
MCP serves reading without a key (`OKF_MCP_PUBLIC`). Before, they always
demanded one.

## 2026-12-22: releases, tested on Windows

The workflow "Release" makes a release from a version (decision 111,
determination IL, `context/releases.md`): the check on Linux, the
installation, the tests and the browser tests on Windows, the image for
`amd64` and `arm64`, a zip file with the Compose files, and the notes. The
viewer installs on Windows with Node.js without a compiler (`.npmrc`).
`docker/compose.local.yml` runs it on one's own computer. Open: the
version is not shown at `/status`, and macOS is not tested.

## 2026-12-22: every feature on the welcome page, `/install.md`

`/welcome` lists every feature in eight groups and offers a sentence with
which a language model installs a viewer (decision 110, determination IK).
`/install.md` holds the instructions: requirements, questions about the
features, commands, settings, checks. `OKF_EXTENSIONS` names the extensions
that are on until the admin switches one. `npm run viewer` reads
`apps/bundle-viewer/.env.local`.

## 2026-12-21: MCP without a key, `OKF_MCP_PUBLIC`

With `OKF_MCP_PUBLIC=true` `/mcp` serves a request without an API key as a
guest: the bundles of the level everyone, the reading tools, no comment
tools, limited per address (decision 109, determination IJ). Without the
setting every request needs the key of an agent, as before. The
documentation, `INSTALL.md`, the Compose file for a VPS and the OpenAPI
description say so.

## 2026-12-21: bundles visible by default, `OKF_VISIBILITY_STRICT`

A bundle the admin has not set is seen by everyone; the admin hides it on
`/settings/visibility` (decision 108, determination II). With
`OKF_VISIBILITY_STRICT=true` a new bundle stays with the admins until an admin
releases it, as since 2026-12-19. The settings page says which rule
applies. The documentation, the series, `README.md`, `INSTALL.md` and the
Compose file for a VPS say so.

## 2026-12-20: badges and buttons in the layout editor

The editor of a custom variant has a fifth tab, Badges and buttons
(determination IH): the form of badges, tags and chips (pill, rounded,
square), the fill of a badge of trust or status (soft, solid, outline),
capitals, the four colours of trust and status, and the form of buttons
(corner radius, pill, square). The tab Colours has the colour of lines
and frames. Values `badgeShape`, `badgeFill`, `badgeCase`, `buttonShape`,
`line`, `human`, `machine`, `unverified`, `lifecycle` in `StyleValues`,
attributes `data-badge-*` and `data-button-shape` with their rules in
`variants.css`; a badge carries its colour in `--okf-badge-tone`.

## 2026-12-20: the reference of the UI components

`manuals/okf-ui-components` documents the React components of
`@okfmono/okf-react` and of `apps/bundle-viewer/src/components/` for
developers (determination IF): how they get data and labels, which run in
the browser, the style sheet with its tokens and classes `okf-*`, how OKF
and Playground restyle the same markup, and one reference page per group
of components. It stands in the folder Documentation of both library
files, and `tests/manuals.test.ts` reads it. When a component changes, its
page changes along. Its cover photo comes from Magnific.
Each reference page ends with "How they look": a picture of each
component in OKF and in Playground, 163 pictures of 81 views, taken by
`apps/bundle-viewer/scripts/component-screenshots.mjs`
(`npm run screenshots:components`, determination IG). Components the
example library cannot show (sign up, e-mail, captcha, plugins, the
notices of an empty library) and those the viewer does not use
(`BundleFilter`, `FindingGroups`, `StyleDialog`) are named without one.

## 2026-12-19: the second layout, Playground

A second shipped style variant, Playground (`playful`), stands beside OKF
in `STYLES` of `@okfmono/okf-styles` with its token block in
`variants.css` (decision 105, determination ID). The viewer keeps its
pages and adds the rules of `apps/bundle-viewer/src/app/playful.css`, all
under `[data-style="playful"]`: round heads as cards, lifting tiles,
coloured chapter numbers, a floating header and the accents coral, sun,
mint and lilac. Seven illustrations of its own lie in
`apps/bundle-viewer/public/play/` and appear through `PlayArt` only under
the variant. It is chosen like any variant, on `/settings/styles`, by a
user for themselves, or with `OKF_STYLE=playful`. Folder tiles keep the
image of the folder or the folder photo (decision 97). Open: tested in
Chromium only, no dark variant.

## 2026-12-19: the reviews at the root are deleted

`OptimizeUI.md`, `OptimizeUI2.md`, `OptimizeUI3.md` and `Securityaudit.md`
are deleted at the user's word. Older entries here and in
`decisions.md` still name them as they were.

## 2026-12-19: bundles stay with the admins until released, no reading history

A new bundle is seen by the admins only until an admin releases it on
`/settings/visibility` (decision 104, determination IC). An existing
installation keeps its bundles visible: at its first start the viewer
writes the level of every bundle it holds into `visibility.json`, version
2. The reading history is gone with its tables, its actions, the section
under Favorites and the links "Continue reading" and "Continue". The
documentation and the series say so. `npm run check` 664 tests, browser
tests 118.

## 2026-12-19: a series of five articles

`introducing-okf-viewer` is a series of five articles for Medium
(decision 103, determination IB). New are part 2,
`a-library-of-bundles.md`, and part 5, `beyond-plain-okf.md`, the detail
pages `comments.md`, `plugins.md`, `hazards.md`, `maps.md`, `embeds.md`
and `concepts.md`, eight glossary terms, six infographics and two cover
photos. Open: `npm run screenshots` renews only the pictures of the articles
that share a name with one of the documentation, the other new
screenshots are taken by hand.

## 2026-12-19: a third article, on roles and visibility

`introducing-okf-viewer` has a third article, on the roles, the user
management and the visibility of bundles, with the detail pages
`roles-and-accounts.md` and `visibility.md` and a new cover photo. Every
article ends with a section that thanks the reader (decision 102). The
screenshot script takes the settings page of the visibility of bundles.

## 2026-12-19: the documentation as two bundles

`knowledge/` is deleted. Its consumer rules, finding codes and package
graph live on in `context/` (determination HZ). `manuals/` holds four
bundles: `okf-viewer-documentation` (Getting started with the
installation, Guests, Users, Agents, Admins, Publishing, a glossary),
`introducing-okf-viewer` (two articles in the style of Medium, ten detail
pages, a glossary) and the two specifications. The quickstart, the
manual, the guide for publishers and `introducing-henniokf` are gone
(decision 100). The example library names the folder Documentation, the
image copies `manuals/` only, and `tests/manuals.test.ts` reads the four
bundles. The screenshots were taken again in the new look.
The five bundles `faulty-…` moved from `examples/` to `faulty-examples/`
(decision 101), a source of its own in both library files, in the folder
Faulty bundles.

## 2026-12-17: Dependabot alerts on tar and sharp

The root `overrides` set `tar` 8.1.9 and `sharp` 0.35.6, which close the
25 open Dependabot alerts (24 high, 1 moderate) on the lock file.
Transformers.js stays at 3.8.1 (determination GX). `npm audit` finds
nothing. Determination HY.

## 2026-12-17: a new look for the start pages, one shipped variant

The start page of the library, a folder page and the start page of a
bundle have a new look in the colours of the variant OKF (decision 96,
determination HX, unconfirmed). The library has a dark head with the
search, then folders and bundles as tiles without a frame: an image
3:2, the kind, the name, an accent rule, the description, the extent. A
bundle without a cover gets a drawn cover with its initials. A folder
shows the image set for it, else the photo of a folder, and nothing
else (decision 97). The start page has no search field of its own, the
bundle in focus takes the place of its head with its cover, and the
magnifier of the bar stands before the gear (decision 98). The head of
the library shows the photo `public/illustrations/library.webp`. A
reading page has no block above its contents (decision 99), and the
pages of a tag and of a type have the paging of the search. The start page of a bundle
shows its cover beside the head, the contents as numbered chapters, the
maps as cards, and a column with its numbers, a search and its views.
`src/app/home.css` holds the rules and replaces `library-home.css`,
`bundle-home.css`, `panorama.css` and `icons.css`. The compact cards,
`LibraryHome` and `collectionLayout()` are gone.

The variants Standard, Elegant, Prism, Carbon and Salvia are removed.
`@okfmono/okf-styles` ships OKF alone. Custom variants, the editor and
the own choice of a visitor stay. A custom variant stored on a removed
base is read with the base `okf`. The welcome page counts the languages
of the interface in place of the style variants.

Open: `e2e/phone.spec.ts`, "the panel of the page comes from the right
and keeps the place", fails in most runs, also without this change.
`OptimizeUI3.md` still names the removed variants, as the plan it was.
The pictures of the manuals show the old look. `npm run screenshots
--workspace=apps/bundle-viewer` takes them again and needs that no other
`next dev` runs in the application.


## 2026-12-16: folder photo on the start page

A folder card of the start page shows the cover image of the folder, else
the photo of a folder, in every layout, as the tiles do (decision 95).
Bundle cards without a cover keep their symbol.

## 2026-12-16: no banner in the heads

The heads of the library start page and of a bundle start page show no
artwork and no coloured panel in any layout (decision 94). The files
`public/layouts/*.svg` remain for the previews of the layouts. The
symbols of folders and bundles and the icons of the views take the look
of each layout (`src/app/icons.css`, determination HW, unconfirmed).

## 2026-12-16: a slimmer start page of a bundle

The start page of a bundle shows the path through its folders, for the
admin only the button that features it, a head without a picture with
the search and the summary line of the library start page, then the
contents and maps, then comments and plugins (decision 93,
determination HV, unconfirmed). The section "Manage" is gone, the
visibility and the rest stay in the settings. A reading page leads its
breadcrumb with the library and the folders. The banner of the bundle
in focus has no picture, and `public/illustrations/panorama.webp` is
removed. Open: the pictures of the manuals show the old start page.

## 2026-12-16: the start page of a bundle follows the layout

In Prism, Carbon and Salvia the start page of a bundle takes up the
start page of the library (determination HU, unconfirmed), in
`apps/bundle-viewer/src/app/bundle-home.css`. Both start pages ask
`collectionLayout()` of `src/lib/layout.ts` for the layout. Choosing a
layout for everyone removes the own choice of the admin who chooses.

## 2026-12-16: no bookmarks in the viewer

The viewer keeps no bookmarks of its own (decision 92, determination HT,
unconfirmed). The button in the row of actions of a page, the button in
the banner of the bundle in focus, the bookmarks on the start page of a
bundle and the list under Favorites are gone, and with them
`PanoramaBookmark`, the action `bookmark` and `BookmarkIcon`. The
reading history stayed until decision 104 removed it.

## 2026-12-16: Tide removed

The layout Tide is gone (decision 91). Six variants ship: OKF,
Standard, Elegant, Prism, Carbon and Salvia. The picture
`tide-home.png` of the guide for publishers is removed, and
`own-layout.png` shows Tide until the pictures are taken again.

## 2026-12-16: the start page of a bundle

`/bundles/<slug>` is the start page of a bundle with the contents, the
maps, the tools, the findings, the plugins, the own comments,
and "Manage" for the admin (decision 89, determination HP,
unconfirmed). The root page moved to `/bundles/<slug>/read`. The column
beside the contents keeps the title, the maps and the folders, and the
head of a reading page no longer features the bundle. The page got a
new design the same day (determination HS, unconfirmed). Open: the pictures
of the manuals still show the old bar and head.

## 2026-12-16. Three layouts for the Viewer

Prism, Carbon and Salvia are available for the whole library, for a
single reader and as bases for custom layouts. OKF remains the default.

## 2026-12-15. PL07

The Viewer shows optional and required MCP access before download.
The release checks, archives and live read tests cover determination HL.
The [client tests](../test-support/plugins/clients.md) distinguish
installation and tool access from model invocation.

## 2026-12-06: the baseline

- **Workspace:** npm workspaces `packages/*` and `apps/*`; one
  `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`, Prettier;
  Node 22; the workflow "Check" (`.github/workflows/check.yml`). Decisions
  1 and 2, determinations A to C.
- **`@okfmono/okf`:** the reading core of OKF v0.3, without extensions of
  the format (decision 4), with the fixtures `okf-acme-retail`,
  `okf-appendix-a`, `okf-02-legacy`, `okf-01-legacy`.
- **`@okfmono/okf-index`:** the SQLite index with `configureIndex()`, the
  search, and `view.ts` with the views of a reading page (determination D).
- **`@okfmono/okf-react`:** the renderer and the components of trust,
  contract, head line, front matter and markers, with the labels
  `okfEn` and `okfDe` (determination E).
- **Tests:** 12 test files, 136 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; `tests/pipeline.test.tsx` runs the way of an
  application end to end, `tests/knowledge.test.ts` checks `knowledge/`.
- **`knowledge/`:** an OKF 0.3 bundle in the sections guide, structure,
  packages, concepts and reference (decision 2).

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

## 2026-12-06: shared components and style sheet

- **`@okfmono/okf-react`:** the modules `findings`, `sources`,
  `navigation`, `linked-from` and `search-results`, the labels `sources`
  and `search`, and `styles.css` for Tailwind CSS 4 (decision 6,
  determinations O to S). `head-line` uses classes of the style sheet
  instead of utilities.
- **`@okfmono/okf-index`:** `pageLink()` and `pageNavigation()` in `view`.
- **Tests:** 17 test files, 170 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; `tests/styles.test.ts` compiles the style sheet with
  the Tailwind CLI.

## 2026-12-06: graph and image viewer

- **`@okfmono/okf-index`:** `graph-model` and `graph`, the graph of a
  bundle and the local graph of a page (decisions 7 to 9).
- **`@okfmono/okf-react`:** `graph-canvas`, `graph-parts`, `graph-view`,
  `local-graph` and `image-viewer`, the labels `graph`, the colours of the
  graph and the rules of graph and viewer in `styles.css` (decision 9).
- **Tests:** 19 test files, 187 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`. Once by hand, in a throwaway Next.js application in
  Chromium: the drawing, the search, the local graph in one and two
  steps, full screen and Escape, a click on a node, and the image viewer
  by keyboard with the focus returning; no errors in the console. There is
  no automated browser test.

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

## 2026-12-06: examples, tags and graphs everywhere

- **`examples/`:** the four example bundles of the OKF project and the
  coffee machine bundle `fina-s1`, every front-matter key `x-` removed,
  with licences, origins and a library file (decision 13, determinations
  AN and AO).
- **Tags:** `tags` and `tag-model` in `@okfmono/okf-index`, `tags` in
  `@okfmono/okf-react`, links on the tags of `HeadLine`; `/tags` in the
  library, by bundle or folder (AP to AR).
- **Graph:** the bundle viewer has `/graph` with a choice of the bundle in the
  header, in place of `/bundles/<slug>/graph` (AS). AN to AS confirmed
  with decision 14, Y to AM with decision 15.
- **Tests:** 24 test files, 231 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; 15 browser tests of the bundle viewer pass.

## 2026-12-06: accounts, comments and MCP

- **Packages:** `@okfmono/okf-accounts` (roles, accounts, sessions,
  access tokens), `@okfmono/okf-comments`, `@okfmono/okf-mcp` (the
  protocol 2026-07-28 with skills, stateless Streamable HTTP of the 2025
  era) and `@okfmono/okf-next` (Next.js: cookie, actions, pages, MCP
  route); `accounts`, `token-issue` and `comments` in
  `@okfmono/okf-react` (decision 16, determinations AT to BG).
- **The bundle viewer:** sign-in, the own account, the accounts for an
  admin, the tokens of an agent, comments below every reading page,
  `/api/mcp`; the first admin from `OKF_ADMIN_LOGIN` and
  `OKF_ADMIN_PASSWORD`.
- **`knowledge/`:** the four package pages and the concept
  `concepts/accounts-and-mcp.md`; the package graph changed.
- **Tests:** 29 test files, 268 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; 20 browser tests of the bundle viewer pass, among them a real MCP client with a token.

## 2026-12-06: accounts on Better Auth

- **Decision 17:** the accounts follow the user management that is tried
  and tested in practice; nothing new without good reason. Determinations
  AT to BG are withdrawn, BH to BR take their place.
- **Decision 18:** the user confirmed BH to BR.
- **`@okfmono/okf-accounts`:** Better Auth 1.7.26 with username, admin,
  passkeys and API keys; the roles user, admin and agent; the first admin,
  the last admin, API keys only for agents, `identify()`.
- **`@okfmono/okf-mcp`:** the handler answers 401, 403, 405, 413 and 503
  itself and serves the revisions of 2025 without a session; `/mcp`.
- **`@okfmono/okf-comments`** on the signed-in account of the bundle viewer;
  **`@okfmono/okf-react`** with the client components of signing in, the
  first admin, the own account with passkeys and the user management;
  **`@okfmono/okf-next`** with the environment (`OKF_URL`,
  `OKF_AUTH_SECRET`, `OKF_SIGN_IN_LIMIT`, `OKF_SETUP_TOKEN`), `authRoute()`
  and the pages `/sign-in`, `/account`, `/users`.
- **The bundle viewer:** the routes `/sign-in`, `/account`, `/users`,
  `/api/auth/[...all]` and `/mcp`; `/admin/accounts` and `/api/mcp` are
  gone; the browser tests create the first admin in a project "setup".
- **Tests:** 29 test files, 271 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; 26 browser tests of the bundle viewer pass.

## 2026-12-07: suggestions in the search field

- **`@okfmono/okf-react`:** `search-field` with `SearchField`, a combobox
  in the header that suggests up to eight titles while typing; without
  JavaScript a plain form to the search page.
- **The bundle viewer:** `/api/search` gives the search as JSON and, with
  `suggest=1`, the suggestions; the header uses `SearchField`
  (determinations BS and BT).

## 2026-12-07: style variants

- **`@okfmono/okf-styles`:** the shipped variants OKF, Standard and
  Elegant with their token blocks (`variants.css`), Inter, Space Grotesk
  and JetBrains Mono as files (`fonts.css`), the values of a custom
  variant with their schema, CSS and script, the storage of the custom
  variants and of the choice (decision 19, determinations BU to CC).
- **`@okfmono/okf-react`:** the choice (`style-choice`), the editor
  (`style-editor`, `style-customize`), the dialog and the state on the
  page; the fonts as first tokens; "Layout" in the menu of the admin.
- **`@okfmono/okf-accounts`:** the permission `styles`.
- **`@okfmono/okf-next`:** `styles-route`, `StylesPage`,
  `CustomizeStylePage`, `STYLE_PATHS`, `OKF_STYLE`.
- **The bundle viewer:** `/style.js` in the head, the texts of the shell,
  `/settings/styles`, `/settings/styles/customize`, `/api/style`,
  `/api/styles`; the browser tests in the project "styles".
- **Decision 20:** the user confirmed BS to CC.

## 2026-12-07: descriptions for agents

- **`@okfmono/okf-next`:** `contract` and `contract-route`;
  **`@okfmono/okf-mcp`:** `agents` (determinations CD to CF).
- **The bundle viewer:** `/llms.txt`, `/agents.md`, `/openapi.json` and
  `src/lib/contract.ts` with the list of its routes.

## 2026-12-07: the status of the instance

- **`@okfmono/okf-next`:** `status`, `version`, `readNowAction()`,
  `STATUS_PATH`; **`@okfmono/okf-react`:** `status`;
  **`@okfmono/okf-accounts`:** the permission `status` (determinations CG
  to CJ).
- **The bundle viewer:** `/status` for the admin with "Read now", the
  last read in the state, `OKF_COMMIT` and `OKF_BUILT_AT`.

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

## 2026-12-07: ratings

- **`@okfmono/okf-comments`:** `ratings`, one to five stars per account
  and page in the table `rating`, the average open to everyone
  (determinations CT to CX).
- **`@okfmono/okf-react`:** `ratings` with `RatingLine` and
  `FavoriteList`; `AccountMenu` links the favorites.
- **`@okfmono/okf-next`:** `PageRating`, `FavoritesPage`, `rateAction()`,
  `FAVORITES_PATH`; **`@okfmono/okf-accounts`:** the permission `rate`.
- **The bundle viewer:** the stars above the comments of every reading
  page through the server action `ratePage()`, and `/favorites`.

## 2026-12-07: the image for a VPS

- **`docker/`:** `Dockerfile` (the bundle viewer), `build.sh`, `compose.vps.yml` behind Traefik,
  `compose.traefik.yml`, the templates `vps.env.example` and
  `sources.env.example`, `backup.sh` and the empty seed `library.json`
  (determinations CY to DF).
- **`.github/workflows/image.yml`:** builds after a green "Check" on
  `main`, starts the image, checks it with the backup, and publishes it.
- **`INSTALL.md`:** the installation on a VPS, step by step.
- Built and started locally without `git` in the image (the container of
  the session reaches no Debian mirror); the full image is checked only by
  the workflow.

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

## 2026-12-07: on a VPS

- **The image runs on a real VPS:** a Hostinger VPS with Docker and
  Traefik, installed through the Docker Manager without a terminal; the
  first admin signs in over https.
- **`docker/compose.vps.yml`** has the service `data-owner` (determination
  DL); `INSTALL.md` has the section "Without a terminal: the Docker
  Manager of Hostinger".

## 2026-12-08: the layout

- **The frame and the reading view** (decision 23, determination DM):
  `ReadingLayout` in `packages/okf-react/src/reading-layout.tsx`, used by
  the reading page of the bundle viewer; the header, the footer and the
  language switch restyled; the token `--container-okf-page`, the reading
  width 46rem; the rules of the body of a page stand outside every layer.
- **The menu and the search of the header** (decision 24, determination
  DN): `HeaderMenu` and the new `SearchField` in `@okfmono/okf-react`,
  `/settings` in the bundle viewer, `suggestions()` of one bundle.
- **The label of a node in a graph** opens its page like the node
  (Sigma.js `nodeLabelEvents: "extend"`).
- **The mark** of the application in the header and as the icon of the
  page, in `apps/bundle-viewer/public/icons/` and `public/favicon.ico`.
- **The concepts of a type** (decision 25, determination DO):
  `conceptsOfType()` in `packages/okf-index/src/type-pages.ts`, the type
  as a link in `HeadLine` and above the title, `/types/<type>` in the
  bundle viewer, for one bundle and for every bundle.
- **The bundle `knowledge/` in the library of the examples** (decision 26,
  determination DP): the link `examples/knowledge`, the folder Knowledge
  in `examples/library.json`, `COPY knowledge` in `docker/Dockerfile`.
- **The library from GitHub** (decision 27, determination DQ):
  `examples/library-github.json`; the link replaced by a second directory
  source; `.env` as `env_file` in `docker/compose.vps.yml`; the VPS reads
  its bundles from GitHub.
- **Backup, sync and types** (decision 28, determinations DR, DS, DT):
  the service `backup` with `docker/backup-loop.mjs`, the workflow
  "Sync", `/types` with `typeCounts()` and `TypeCloud`.

## 2026-12-08: the comment mode

- **The comment mode** (decision 29, determinations DU to DY): the speech
  bubble of `HeaderMenu`, `comment-mode` and `comment-mode-state` in
  `@okfmono/okf-react`, `model` and the new storage with replies and the
  states open and archived in `@okfmono/okf-comments`, `comments-route`
  and `PageCommentMode` in `@okfmono/okf-next`, `/api/comments` in the
  bundle viewer. `CommentsPanel`, `PageComments` and the comment actions
  are gone.
- **The list of all comments** (decision 30, determination DZ):
  `/comments` with `CommentsPage`, `CommentList` and `COMMENT_PARAM`;
  the filter by bundle and author (decision 31, determination EA);
  paging, 20 to a page (decision 32, determination EB).
- **Comments in the MCP tools** (decision 33, determination EC):
  `list_comments`, `get_comment`, `comment_on_page` and
  `reply_to_comment` in `comments` of `@okfmono/okf-mcp`, the store
  `mcpComments` in `@okfmono/okf-next`, the permission `review`; the
  agent comments and answers as its own account.
- **Three bundles in the folder Knowledge** (decision 35, determination
  ED): `knowledge/` as HenniOKFMono, and in `manuals/` the bundles
  HenniOKFQuickstart and HenniOKFManual.
- **Alerts of GitHub** (decision 37, determination EE): `> [!TIP]` and
  the other kinds in their colours, in `OkfMarkdown`.
- **"Search in"** (decisions 39 and 41, determination EF): the search on any
  number of folders and bundles, in the field of the header and on the
  search page.
- **Screenshots in the handbooks** (decisions 40 and 41, determination EG), from
  `apps/bundle-viewer/scripts/manual-screenshots.mjs`.
- **After a review** (2026-12-08, determinations EH to EJ): a broken
  library file keeps the last state with its index and fetched sources,
  and `POST /sync` names each source as `read`, `cached` or `failed`
  (EH); the backup service removes old archives only after a backup that
  succeeded, runs once with `--once`, and the workflow "Image" restores
  its archive into a fresh container, `tests/backup.test.ts` with
  accounts, comments and replies (EI); the list of all comments and
  `list_comments` let the database filter, count and page (EJ).
- **The lasting identity of a page** (decision 42, determinations EK
  and EL): comments and ratings hang on `dir:<source id>/<name>` and
  `route:<route>` from `identity` of `@okfmono/okf-index`, through
  `places` of `@okfmono/okf-comments`; earlier records are adopted where
  the index knows their bundle. The comment mode finds a place whose
  text changed again by its excerpt (`comment-place`). No bundle changes.
- **The panel of a page** (decision 43, determination EM): "About the
  page" opens a panel on the right with "Details" and "Graph"
  (`page-panel` of `@okfmono/okf-react`), over the page or pinned as a
  column from 90rem on; the reading bar on a phone has "Contents" and
  "About the page"; the head of a page keeps the title, the badges and
  the notices; the view is kept from page to page (decision 44).
- **The search page** (decision 45, determination EN): the count with
  where the search looked below the field, the filters set as chips,
  the facets behind "Filter", and after no hit the same words in every
  bundle or without the filters.
- **Comments at their place** (decision 46, determination EO): a speech
  bubble with the number of open comments beside each place, also
  outside the comment mode; its thread in the panel of the page, in place
  of a pinned view until it closes. Next, each after the user's
  agreement: the start page, boxes of warnings.
- **The start page** (decision 47, determination EP): a search field
  over every bundle, the folders and the loose bundles as compact cards
  with what is inside and an image only of their own. Every determination
  up to EO is confirmed.
- **An article** (decision 47, determination EQ): the bundle
  `introducing-henniokf` in `manuals/`, in the folder Knowledge.
- **A variant of the espresso machine** (decision 53, determination
  EW): the example bundle `fina-s2`, without keys of the profile.
- **The packages read the profile** (decision 63, determination FK):
  `@okfmono/okf/scp`, `ReadBundle.profile`, findings `scp-...`; step 1
  of 5. The index, the viewer and MCP do not use it yet.
- **Relations in the profile** (decision 60, determinations FH and FI):
  the page "Relations" of `okf-structured-concept-profile`.
- **Maps in the profile** (decision 59, determination FE): the page
  "Maps" of `okf-structured-concept-profile`, a concept marked with
  `role: map` that holds the structure of a bundle.
- **The espresso machines with the profile** (decision 58,
  determination FD): `fina-s1-scp` and `fina-s2-scp`, copies with the
  map `x-okf-scp`; pages with the same text share their concept id,
  the others relate as `variant-of` (decision 62, determination FJ).
- **The draft of the OKF Structured Concept Profile** (decision 48,
  determinations ER and ES): the bundle `okf-structured-concept-profile`
  in `manuals/`, version 0.1, with the answers of decision 49
  and the concept id as a URN of decision 50 (determination EU) and its keys in one map `x-okf-scp` of decisions 51 and 52
  (determination EV); no package reads the profile yet.

## 2026-12-08: the tools of a bundle and the tags of a page

- The bar of the bundle in the reading view shows graph, tags and types
  as three icon buttons in a row; a concept shows its tags as chips under
  its title (decision 54, `PageTags`, `GraphIcon`, `TagIcon`,
  `TypeIcon`).

## 2026-12-09: index and log apart in the graph

- The graph of a bundle shows or hides the index files and the log
  each on its own; its boxes take effect at once, without "Apply"
  (determination EY, `GraphOptions`).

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

## 2026-12-09: a second article, on the profile

- `manuals/introducing-henniokf` holds a second article,
  `structured-concept-profile.md`: why the OKF Structured Concept Profile
  exists, what it adds, what it is meant to do in the OKF Viewer and for
  agents (described as planned, since no package reads the profile yet),
  and why it stays simple. Its examples use readable URNs and it explains
  why `urn:uuid:` is recommended. A generated photo
  `photo-two-machines.jpg`; five terms more in the glossary.

## 2026-12-09: the profile in the index and on a page

- Step 2 of decision 63: the index keeps the declaration of the
  Structured Concept Profile, the id, revision, language and role of each
  concept, its relations and the entries of its maps (schema version 2);
  `profile` of `@okfmono/okf-index` finds the places of an id and the
  relations of a page across bundles. The panel "Concept" stands in the
  details of a page, `/concept/<id>` leads to the best place of an id or
  lists them. Determination FL, unconfirmed. Open: steps 3 to 5 (copies
  across bundles with "Also in", translations, `scp-revision-diverged`,
  comments on the id; maps as navigation; MCP and the documentation).

## 2026-12-09: writing rules

- `context/writing-rules.md` holds the binding writing rules (decision
  64, determination FM), named in `AGENTS.md`. The second article of
  `introducing-henniokf` follows them and says what of the profile the
  viewer shows already.

## 2026-12-09: the profile across bundles

- Step 3 of decision 63: copies that differ, outdated translations and a
  revision that went down are findings across bundles. The panel
  "Concept" shows the copies ("Also in") with their comments and the
  translations, a page behind the newest revision has a notice, and
  comments and ratings on a concept hang on its id and language. Schema
  version 3. Determination FN, unconfirmed. Open: step 4 (maps as
  navigation) and step 5 (MCP and the documentation).

## 2026-12-10: maps as navigation

- Step 4 of decision 63: the bar of a bundle with maps offers "Contents
  by" (folders or a map, `?map=`), and the contents, breadcrumb and
  previous and next follow the map chosen. The two Fina SCP bundles hold
  the map "Your first espresso". Determination FO, unconfirmed. Open:
  step 5 (MCP and the documentation), a main map named at the root, map
  entries by id, maps that link other bundles.

## 2026-12-10: skills for agents

- `.claude/skills/` holds three skills in English (decision 65,
  determination FP): `vps-deploy` updates the OKF Viewer on a Hostinger
  VPS after a green image, `article-writing` writes the articles of
  `introducing-henniokf` by the writing rules, and
  `scp-bundle-authoring` writes bundles with the OKF Structured Concept
  Profile.

## 2026-12-10: the profile for agents, and its documentation

- Step 5 of decision 63, the last: MCP gives the concept of a page,
  `find_concept` and `bundle_maps`; the skill, the handbook (page
  "Concepts with an id", the tools) and `knowledge/` (page "The
  Structured Concept Profile") describe it. Determination FQ,
  unconfirmed. The plan of decision 63 is done. Open: a main map at the
  root, map entries by id, maps that link other bundles, the questions
  of the draft.

## 2026-12-10: sample folders with faulty bundles

- **`examples/`:** the folder Machines of `library.json` and
  `library-github.json` is OKF Samples (`okf-samples`); SCP Samples
  (`scp-samples`) is new and holds `fina-s1-scp` and `fina-s2-scp`.
  Five bundles break the rules on purpose: `faulty-okf`,
  `faulty-okf-no-index`, `faulty-scp`, `faulty-scp-copy` and
  `faulty-scp-root`. Together they raise every finding code but
  `path-case-clash`, `scp-revision-decreased` and those of the
  application; `tests/examples.test.ts` checks which codes each raises.
  Decision 66, determination FR.

## 2026-12-10: fixes after a review of the profile

A code review of the five steps of decision 63 found eight points. Fixed
(decision 67, determination FS): `scp-revision-decreased` is reported
once and the lower revision taken over; a relation between two pages of
one concept shows; the nodes of `mapTree()` have ids of their own below a
linked map; the text of `scp-version-unknown` for a version without
quotes; the class `okf-concept` has its rule; comments and ratings on an
id the index no longer finds are adopted to the page at their last
address, and `adoptable()` asks once for each place. Not fixed yet:
`read_page` of MCP picks copies, translations and relations before it
leaves out the bundles an agent may not see. No application limits the
bundles of an agent today, so this shows nowhere.

## 2026-12-10: skills and plugins in the profile

- **`manuals/okf-structured-concept-profile/`:** the page "Skills and
  plugins" defines the roles `skill` and `plugin`; a plugin names its
  skills with `contains`. Maps, the overview, the open questions and the
  skill `scp-bundle-authoring` follow.
- **`@okfmono/okf`:** `SCP_ROLES` holds `map`, `skill` and `plugin`; the
  details of a page name the role. Nothing else reads skills or plugins
  yet. Decision 68, determination FT.

## 2026-12-10: a public repository

- The repository is public (at the wish of the user, as GitHub Actions
  cost nothing there). `image.yml` now builds only after a green "Check"
  of a push to `main` of this repository: the filter `branches` of
  `workflow_run` matches only the name of a branch, so a pull request from
  a fork with a branch called `main` would have published its code as
  `latest`. The package in the GitHub Container Registry stays private.

## 2026-12-10: findings per bundle

- **`apps/bundle-viewer`:** the page `/bundles/<slug>/findings` shows the
  findings of one bundle by file, with conformance, counts and a filter by
  severity and code, `stale` of now included, without paths of the server.
  The bar of a bundle has a fourth button "Findings" and the counts, a
  page with findings names their number and leads to its section.
  `/about` and `/status` name the bundles with findings in a table and
  list only the findings of the sources. Decision 69, determination FU.
- **`@okfmono/okf-react`:** `FindingsByFile`, `FindingFilter`,
  `FindingCounts`, `FindingSummary`, the icon `FindingIcon`.
- **`@okfmono/okf-index`:** `bundleFindings()`.
- **`@okfmono/okf-mcp`:** the tool `list_findings`.
- **Tests:** the browser tests read `examples/faulty-okf` in the folder
  Lamps of their library.

## 2026-12-10: German translations of the espresso machines

- **`examples/`:** `fina-s1-scp-de` and `fina-s2-scp-de`, German
  translations of `fina-s1-scp` and `fina-s2-scp` as parallel bundles,
  with the concept ids, revisions and relations of the English pages and
  the root language `de`, in the folder SCP Samples of `library.json` and
  `library-github.json`. Decision 70, determination FV.
- **Tests:** `tests/examples.test.ts` compares each translation with its
  English bundle, checks that the German manuals share a text exactly
  where they share an id, and finds no finding `scp-…` in one index of
  all four.
- **Dependencies:** `postcss-selector-parser` is overridden to 6.1.6
  (Dependabot alert, from another thread).

## 2026-12-10: the bundles with the profile in one bundle

- **`examples/`:** `fina-scp-combined` unites `fina-s1-scp`,
  `fina-s2-scp`, `fina-s1-scp-de` and `fina-s2-scp-de`, a folder for each,
  a shared page only once, with four maps for the former bundles, in the
  folder SCP Samples. It raises no finding `scp-…`, alone or with the
  four, and twelve `link-broken` for links of the Fina S2 to shared
  pages. Decision 71, determination FW.
- **Tests:** `tests/examples.test.ts` compares every concept with its
  former page and checks the maps and the findings.

## 2026-12-10: skills as plugins

- **`@okfmono/okf-plugins`:** new. Makes plugins for Claude Code and
  Codex from the concepts with `role: skill` and `role: plugin` in the
  index, a marketplace as one file and as a directory, a zip file
  without a clock and the instructions for an agent (decision 72,
  determination FX).
- **`@okfmono/okf-next`:** `plugins-route` with `GET /plugins/<file>`,
  the paths of the plugins, and `pluginsPath` for `/agents.md`.
- **OKF Viewer:** the page `/plugins`, the route `/plugins/[file]`,
  "Plugins" under "Explore", the tool "Plugins" of a bundle with a
  plugin, a line on the page of a skill or a plugin. `/llms.txt`,
  `/agents.md` and `/openapi.json` name the plugins.
- **`examples/okf-review-skills`:** three skills, a plugin concept, four
  reference pages and a guide, in the folder SCP Samples. On a VPS the
  admin sorts it into its folder at `/settings/folders`.
- **Tests:** `packages/okf-plugins/test/plugins.test.ts`, the route in
  `apps/bundle-viewer/test/app.test.ts`, the bundle in
  `tests/examples.test.ts`.

## 2026-12-11: types in place of the role

- **Decision 73:** the viewer, its extensions and the profile are three
  layers. Step 1 of four is done: a map, a skill and a plugin are marked
  by their type, `OKF-Map`, `OKF-Skill` and `OKF-Plugin`, in every
  bundle. The register with the switches of the admin, the type
  `OKF-Hazard` with the relation `has-hazard`, and moving the profile out
  of the core follow (determination FY).
- **`@okfmono/okf`:** `extension-types`, `maps` (`ReadBundle.maps`, the
  findings `map-empty`, `map-entry`, `map-cycle`) and `cycles`. `scp`
  reads draft 0.2 without `role` and reports `scp-role-retired`.
- **`@okfmono/okf-index`:** schema 4, the module `maps`, `extension` of a
  page row, the table `map_entry`.
- **`@okfmono/okf-plugins`:** skills and plugins by their type. A plugin
  holds the skills its body links, with or without the profile.
- **`@okfmono/okf-mcp`, `@okfmono/okf-react`, OKF Viewer:** no role in
  `read_page` and in the panel "Concept", the `type` in `find_concept`.
- **`manuals/`:** the new bundle `okf-viewer-extensions` with the pages
  "Maps" and "Skills and plugins" of the profile. The bundle of the
  profile is draft 0.2. The manual, the article and the glossary follow.
- **`examples/`:** ten maps, three skills and a plugin carry their type,
  every bundle with the profile declares 0.2, `faulty-scp` shows
  `scp-role-retired`.
- **Tests:** `packages/okf/test/okf-maps.test.ts`, a bundle without the
  profile in `packages/okf-plugins/test/plugins.test.ts`.

## 2026-12-11: the register and the switches

- **Decision 73:** step 2 of four. The extensions `maps`, `skills` and
  `scp` stand in a register, and the admin switches each at
  `/settings/extensions` (determination FZ).
- **`@okfmono/okf`:** `extensions`, and `readBundle()` with the set that
  is on.
- **`@okfmono/okf-index`:** `buildIndex()` with `BuildOptions`, the list
  in `meta`, `indexExtensions()` and `extensionOn()`.
- **`@okfmono/okf-mcp`, `@okfmono/okf-next`, `@okfmono/okf-accounts`:**
  the tools `find_concept` and `bundle_maps` only while their extension is
  on, `extensions` in the descriptions for agents, the permission
  `extensions`.
- **OKF Viewer:** `/settings/extensions`, `extensions.json` in the data
  directory, a new index after a switch, no plugins while Skills and
  plugins is off.
- **`manuals/`:** the page "Extensions" for admins in the manual.
- **Tests:** `tests/extensions.test.ts`, `e2e/extensions.spec.ts`.

## 2026-12-11: hazards

- **Decision 73:** step 3 of four. A safety message is a concept of the
  type `OKF-Hazard`, and the relation `has-hazard` of the profile
  connects it with any concept (determination GA).
- **`@okfmono/okf`:** `hazards`, the extension `hazards`, the findings
  `hazard-level`, `hazard-image`, `hazard-block` and `scp-hazard-target`,
  the relation `has-hazard` with its inverse `hazard-of`.
- **`@okfmono/okf-index`:** `hazards`, `hazard` of a page row, schema 5.
- **`@okfmono/okf-react`:** `hazard-box`, `HazardIcon`, a block `warning`
  as a box.
- **`@okfmono/okf-mcp`:** `hazards` in `read_page`, the tool
  `bundle_hazards`.
- **OKF Viewer:** a hazard as a box, the hazards of a concept above its
  body, `/bundles/<slug>/hazards`, the tool "Hazards" of a bundle.
- **`examples/`:** the bundles with the profile hold their hazards as
  pages under `safety/hazards/`, `faulty-scp` raises the four findings.
- **`manuals/`:** the page "Hazards" in `okf-viewer-extensions`, the
  relation in the draft of the profile, the manual.
- **Tests:** `packages/okf/test/okf-hazards.test.ts`,
  `packages/okf-index/test/hazards.test.ts`.

## 2026-12-11: the profile as a package

- **Decision 73:** step 4 of four. The reader of the profile is the
  package `@okfmono/okf-scp` (determination GB).
- **`@okfmono/okf`:** no module `scp`; `ReadOptions.readers`,
  `BundleReader`, `ReadBundle.parts`.
- **`@okfmono/okf-index`:** stands on `@okfmono/okf-scp` and hands its
  reader to the core.
- **Tests:** `packages/okf-scp/test/`.

## 2026-12-11: the second article and the documentation

- **`manuals/introducing-henniokf`:** the article "Four switches and a
  plain core" is the second part of the series, the article on the
  profile the third, with the detail page "Extensions and hazards" and
  17 screenshots. Decision 74, determination GC.
- **Later the same day:** the second part is titled "Five switches and a
  plain core", explains skills and plugins first, has a section on
  embeds, and none of the three parts refers to unpublished earlier
  states. Its screenshots, those of the hazards in the handbooks and the
  picture of the page Extensions show the subtle form of the safety
  messages and five extensions.

## 2026-12-11: the handbooks after decision 73

- **`manuals/henniokf-manual`:** the pages "Hazards" and "Maps" for
  readers, the extensions in "What the viewer does", the hazards in the
  working rules for agents, eight new pictures.
- **`manuals/henniokf-quickstart`:** safety messages and reading paths in
  "Using it every day", three words in the glossary.
- **Screenshots:** every picture of the two handbooks is taken anew. The
  pictures of the article `introducing-henniokf` are left as they were.

## 2026-12-11: embeds

- **Decision 75:** a page takes in the text of another concept with a
  link of the title `embed` alone in its paragraph (determination GD).
- **`@okfmono/okf`:** `embeds`, the extension `embeds`, the edge kind
  `embed`, the findings `embed-...`, and `headingId()` and `sections()`
  in `markdown`.
- **`@okfmono/okf-scp`:** the finding `scp-embed-language`.
- **`@okfmono/okf-react`:** `embed-frame`, `RenderContext.embed` and
  `headingShift`, the group "Embed it" of "Linked from".
- **`@okfmono/okf-mcp`:** `embeds` and `resolved` in `read_page`.
- **OKF Viewer:** embeds set in on the reading page, the switch
  "Embeds" with "Resolved" and "Source", the cookie `okf-embeds`.
- **`examples/`:** the copies with the profile embed their hazards where
  the blocks stood, `faulty-scp/embeds/` shows the findings.
- **`manuals/`:** "Embeds" in `okf-viewer-extensions`, "Embedded texts"
  in the manual.
- **Tests:** `packages/okf/test/okf-embeds.test.ts`,
  `packages/okf-scp/test/embed-language.test.ts`, the embeds in
  `e2e/extensions.spec.ts`.

## 2026-12-11: the forms of a safety message

- **Decision 76:** a safety message is subtle or follows ISO 3864 or
  ANSI Z535.6 (determination GE).
- **`@okfmono/okf-styles`:** `HAZARD_FORMS`, the value `hazardForm`, the
  attribute `data-hazard-form`.
- **`@okfmono/okf-react`:** the three forms and the safety colours
  `--okf-safety-*` in the style sheet, the choice in the editor of a
  variant.

## 2026-12-11: the safety messages as in the earlier viewer

- **Decision 77:** structure, folding, the sign of a notice and the
  preview (determination GF).
- **`@okfmono/okf`:** `WarningBlock.environment`.
- **`@okfmono/okf-styles`:** `hazardsCollapsible` and `noticeSign` with
  their attributes, folding preset in Elegant.
- **`@okfmono/okf-react`:** `collapsible-hazards`, the new structure of
  `hazard-box`, the tab "Safety messages" and the preview of the editor.
- **OKF Viewer:** `CollapsibleHazards` in the layout.

## 2026-12-12: trusted origins and request limits

- **Decision 78:** the two urgent points of small effort of the security
  audit (determination GG).
- **`@okfmono/okf-accounts`:** `limits` with the sliding window, the MCP
  requests at the same time and the answer 429, `trustedOrigins()`, the
  sign-in limit per user name.
- **`@okfmono/okf-next`:** `OKF_TRUSTED_ORIGINS` and the five limits in
  the environment, 429 in the routes of MCP, comments and `/sync`, which
  checks `Origin` against the trusted origins.
- **OKF Viewer:** the upload of a cover image is limited, Compose passes
  `OKF_TRUSTED_ORIGINS`, the browser tests set high limits.
- Open from the audit: private access, admin authentication, a Content
  Security Policy, scopes of agent keys, a log of security events, the
  checks in CI.

## 2026-12-12: a new password twice

- **Decision 79:** every form that sets a password asks for it twice.
- **`@okfmono/okf-accounts`:** the rejection code `passwordMismatch`.
- **`@okfmono/okf-react`:** the field "Repeat the password" in the four
  forms, labels in English and German.
- **`@okfmono/okf-next`:** the actions compare `passwordRepeat`.
- **OKF Viewer:** browser tests for a differing repetition.

## 2026-12-12: signing up, e-mail and a forgotten password

- **Decision 80:** self-registration by configuration, off by default
  (determination GH).
- **`@okfmono/okf-accounts`:** signing up with a confirmed address, the
  approval by an admin, a forgotten password, a new address, an address
  given by the admin, an optional captcha, the delivery of e-mail as a
  function of the application.
- **`@okfmono/okf-next`:** `mail` with SMTP over Nodemailer, the
  variables `OKF_SIGN_UP`, `OKF_SMTP_*`, `OKF_MAIL_*`, `OKF_CAPTCHA*`,
  the pages to sign up, for a forgotten password and a new one,
  `approveAction()`.
- **`@okfmono/okf-react`:** the forms to sign up and for a new
  password, the own address, the approval in the user management,
  `captcha`.
- **OKF Viewer:** the routes `/sign-up`, `/forgot-password`,
  `/reset-password`; tried in Chromium against a local mail server.
- Open: no browser test of these pages, no test against a real mail
  provider or a captcha service, mails of an approval in the language of
  the admin.

## 2026-12-12: fewer and stronger MCP tools

- **Decision 81:** after the tools of another MCP server for OKF bundles
  (determination GI).
- **`@okfmono/okf-mcp`:** the description of `search` names the bundles,
  types and tags; `search` with `tags` and without words;
  `bundle_overview`; `recent_changes`; `read_page` with `section`,
  `sections` and `siblings`. `page_links`, `bundle_outline`, `list_tags`
  and `pages_with_tag` are gone, nine tools of reading remain.
- **`@okfmono/okf-index`:** `recent` with `recentPages()`.
- Open: `recent_changes` does not read `log.md`; the tools are not tried
  with a small model.

## 2026-12-12: the reason of a passkey that was not added

- On the VPS adding a passkey on an iPad failed with "That did not
  work." Better Auth adds a passkey only within a day of signing in
  (`freshAge`, `SESSION_NOT_FRESH`), reproduced locally. Determination
  GJ.
- **`@okfmono/okf-react`:** the reason of the device or the server, and
  "Sign in again" for a sign-in older than a day.
- **OKF Viewer:** a browser test adds a passkey with a virtual
  authenticator.

## 2026-12-12: saving a layout, and the title of the library

- The editor of a style variant has "Save", which writes over the custom
  variant that applies, and "Save as new layout", which asks for a name
  no variant has. A shipped variant has only the second (the user,
  2026-12-12, determination GK).
- The admin sets or removes the title of the library at the top of
  `/settings/folders` (`setLibraryTitle()`, `LibraryTitleForm`). Without
  a title the viewer is called OKF Viewer. A copy of `library.json`
  seeded before the example libraries were renamed keeps the title "OKF
  examples" until the admin removes or changes it there.

## Open

- Embeds: no embed across bundles and none of an address in the web. A
  page of the Fina S2 in `fina-scp-combined` shows its embed of a shared
  hazard as a broken link. The articles of `introducing-henniokf` and
  the picture `extensions.png` of the manual show four extensions.

- The tables and the questions of the profile lie in
  `@okfmono/okf-index`, its finding codes and its entry of the register
  in `@okfmono/okf`.

- Pages with hazards carry no mark in the navigation, the search and the
  graph yet.

- The tile "Extensions" of `/settings` shows the photo of the sources,
  since it has none of its own.

- The bundle viewer is tested with small bundles
  only, not with large ones, and not in Firefox or Safari; the bundle viewer not
  with a Git source in the browser.
- The image is built for amd64 only; the backups lie on the VPS only,
  without a copy on another machine; a restore is tried in the workflow
  "Image" and in `tests/backup.test.ts`, not on the VPS.
- A page is identified by the source and name of its bundle and its
  route: a page that moves within its bundle loses its comments and
  ratings. A profile that gives a concept an id, a revision and a
  language (decision 42) is to separate identity from position.
- Finding a place again by its excerpt is tested in Vitest, not in the
  browser.
- The page of findings is tested in the browser with `faulty-okf` only;
  the four other faulty bundles in Vitest. The pictures `about.png` and
  `status.png` of the manual show the earlier list of findings.
- Extensions: on a VPS the
  admin sorts the bundle `okf-viewer-extensions` into its folder at
  `/settings/folders`.
- Plugins: the files follow the documentation of Claude Code and Codex
  and were not installed with either program. No browser test of
  `/plugins`. A plugin of Codex is updated by fetching the zip file
  again, a Git address of the viewer is not built. Delivering a skill
  over MCP is open.
- A dark variant of the tokens.
- Publishing the packages to a registry.
- Search: stemming was measured and brings little (determination IW).
- Accounts: passkeys are tested only with a virtual authenticator of
  Chromium; no sign-in
  through another provider; the
  transport HTTP+SSE of MCP is not served; MCP is tested with the clients of the SDK, not with Claude
  Code or another agent; agents see every bundle of the index.
- A view of the ratings of all accounts;
  removing a rating whose page left the index; the comment mode on a
  phone in the browser tests; a comment on a place of a page over MCP
  (only the whole page now).
- Style variants: the editor is tested in the browser only on a desktop;
  a dark variant is not there.
- Sources: fetching from GitHub and Gitea over the network and with a
  token is not tested; downloading a zip file from an address is not part
  of the package.

## 2026-12-13: reading and finding manuals

The home page switches between folders and all bundles. Search shows
source names before titles and supports a content language facet. The
mobile reading bar wraps the source name and restores focus after the
contents drawer closes. Page details put translations before technical
identifiers. The graph and list share a title query. See determination GL.

## 2026-12-13: reader drafts and layout preview

Comment drafts survive closing the dialog or panel on the same page.
Layout cards preview locally before publication. Admin settings fit
narrow screens and Favorites can reveal all rated pages in one action.
See determination GM and the follow-up in `OptimizeUI2.md`.

## 2026-12-13: private reading tools

The viewer offers bookmarks and optional history under Favorites
(the bookmarks are gone since decision 92).
Readers can hide both columns and focus search with Ctrl+K or ⌘K.
See determination GN and the follow-up in `OptimizeUI2.md`.

## 2026-12-13: Tide and section links

The optional Tide layout adds an illustrated library overview. Readers
who enable history can return to the last section in any layout.
See determination GO and the screenshot in `OptimizeUI2.md`.

## 2026-12-13: comments for every account, a layout for oneself

Every signed-in account sees every comment. A user replies to the own
ones, the admin and agents to every one. Users and the admin choose one
of the layouts for themselves on `/layout`, kept in a cookie. On
`/settings/access` the admin allows guests to read the comments and to
choose a layout, both off by default. Decision 82, determination GP.
`npm run check` 591 tests, browser tests 96.

## 2026-12-13: Panorama

Admins can select, replace or clear the featured bundle from Settings.
Tide replaces its greeting with the banner while a bundle is featured.
The other layouts show the banner above search. See determination GQ.

## 2026-12-14: Featuring as a toggle

On a reading page the admin features the bundle with a button and takes
it off with the same button. It replaces the link to Settings. See
determination GR.

## 2026-12-14: comments on the fields of a concept

In the comment mode the fields of the panel "Concept" are places too:
the concept as a whole, its translations, its copies, each relation and
the technical details. They open the same dialog and carry the same
speech bubbles. Decision 83, determination GS.

## 2026-12-14: a comment on the whole concept

The head of a reading page has the button "Comment on the whole concept"
with the number of the open comments on it, without the comment mode.
"Page details" shows the number of the open comments on the panel
"Concept". Determination GT.

## 2026-12-14: the search answers whole questions over MCP

The tool `search` of the MCP server lets the pages that hold any of the
words follow when too few hold every word, without the stop words of
English and German, and names the mode in its result. Words quoted
together are searched as a phrase, for readers too. The search of a
reader is otherwise unchanged. Determination GU.

## 2026-12-14: the search of a reader answers whole questions

The search page and `/api/search` let the pages that hold some of the
words follow when fewer than one page of hits holds every word, and the
search page says so in a line above the hits. The suggestions are
unchanged. Decision 84.

## 2026-12-14: semantic search over MCP

`@okfmono/okf-embeddings` ranks pages by meaning with a local embedding
model, multilingual E5 Small. The MCP tool `search` mixes that ranking
into the full-text search by reciprocal rank fusion and reports the mode
`hybrid`. The viewer switches it on with `OKF_EMBEDDING_MODEL`, fetches
the model at the first start, computes the vectors in the background and
shows the state on `/settings`. Off by default. Decision 84,
determinations GW to GZ.

Measured with the real model on the 34 questions of the retrieval
proposal, each within its one bundle, top five: the fusion finds 18 of 19
development questions (16 by words alone) and 10 of 10 held-out ones (7
by words alone). The one miss is a literal concept id. Not measured: the
memory and the time on the VPS, and a library much larger than 800 pages.

## 2026-12-14: Reader interface proposal

[OptimizeUI3.md](../OptimizeUI3.md) proposes a staged simplification of the
viewer, starting with the article header. The scope covers OKF, Standard
and Elegant. Tide retirement is separate. No runtime changes in this plan.

Extended the same day after a second review in the browser, with
measurements of the reading page for a guest and an admin at three
widths, one action row in place of two in the head of a page, and five
open decisions D1 to D5 with a recommendation each: type and tags
(decisions 25 and 54), the feature toggle (GR), Tide (GO), reading mode
(GN) and the sections "Next" of the quickstart. The user accepted the
five recommendations the same day, decision 85. Whether Tide goes stays
open.

## 2026-12-14: the head of a reading page (U0 and U1 of the plan)

A reading page shows its title, one row with the type and the tags, the
description and one row with every action of the page. Below 1024 pixels
the reading bar names the bundle and the chapter in place of the
breadcrumb, and the position stands once. The eight pages of
`henniokf-quickstart` lost their section "Next". Measured before and
after in OKF, Standard, Elegant and Tide as an admin and in OKF as a
guest, at 1440, 890 and 390 pixels. Decision 85, determination HA.
The screenshots in the manuals still show the old head.
`npm run check` 631 tests, browser tests 103.

## 2026-12-14: no reading mode, bars that leave (U2 of the plan)

Reading mode is removed. Below 1024 pixels the header and the reading
bar leave while the reader scrolls down and return on the way up. A
section link lands below the header and the bar, where it landed under
them before. The line "No findings." above the contents is gone.
Decision 85, determination HB. `npm run check` 631 tests, browser tests
104.

## 2026-12-15: search results that can be told apart (U3 of the plan)

A hit of the search page leads with its title and names language,
bundle and trust in one line. Place, type and path stand behind "Place
and type". The button "Filter" and the filters set share a line, and
the introduction stands only without a query. Determination HC. The
screenshots of the search page in the manuals still show the old hit.
`npm run check` 631 tests, browser tests 109.

## 2026-12-15: a guide for publishers

The bundle `manuals/henniokf-publishing`, "Publishing Bundles with the
OKF Viewer", describes the viewer and its features for people who make
their bundles available to others: what readers get, preparing a
bundle, the extensions, running the viewer, sources, the library,
people and access, agents and plugins, a comparison with Obsidian and
Obsidian Publish, and a checklist. It stands in the folder Knowledge of
`examples/library.json` and `examples/library-github.json`. On a viewer
that was seeded earlier, an admin adds it to its folder at
`/settings/folders`. Determination HK.

## 2026-12-15: the guide for publishers in full, pictures anew

On the user's request the guide `manuals/henniokf-publishing` gains the
folder `features/` with seventeen pages, one per area of the viewer,
from the start page to the settings. "What readers get" became an
overview of every feature with links there. `scripts/manual-screenshots.mjs`
was broken by the repeated password of the forms and showed the welcome
page in place of the start page. It is repaired, takes eleven pictures
for the guide alone, and its run renewed the pictures of the manual and
the quickstart. The pictures of the article `introducing-henniokf` were
left as they are, since the article is published elsewhere.

## Plugin distribution

[The specification](../plugin-distribution.md) and
[implementation plan](../plugin-distribution-plan.md) describe sharing
one Viewer URL with Claude Code and Codex users. The Editor remains
separate. Decision 86 records the five approved choices.

PL00 uses the configured origin and preserves previous Codex downloads.
The [PL01 matrix](../test-support/plugins/clients.md) records local CLI
installations and open checks.

PL02 now prepares versioned archives for review without changing public
downloads. Both CLIs installed the two local examples. A new Codex app
server reported three and two enabled skills respectively. Hosted
Claude checks, interactive sessions and the Editor contract remain open.

PL03 adds an opt-in release store, admin review and versioned ZIPs.
Both Docker backup paths include the store. PL04 still needs the shared
resolver, legacy rewrites, descriptors and latest redirect. Keep live
deployments on the existing configuration until PL06 migration.

PL04 adds the first landing page, installation documents, a temporary
redirect and a proxy rewrite for old file paths. PL05 covers the client
instructions on the page, copying the link, the file inventory and the
remaining client checks. The trial still requires explicit activation.

PL05 provides the bilingual plugin page with copy fallback, a verified
file list and keyboard-accessible instructions. Both CLIs installed,
updated, reverted and removed a local example. Public HTTPS registration,
desktop use and model invocation are still open. PL06 starts with a
migration inventory and dry run.

PL06 has a local migration and recovery rehearsal, including measured
standalone delivery and legacy URL checks. See
[the report](../test-support/plugins/recovery.md). Actual client owners,
VPS measurements and the production rollout remain unverified.

An admin can block one older version of a plugin at `/settings/plugins`
(determination HM). The Codex block falls back to `shasum` on macOS. The
user confirmed the determinations HE to HJ and HL on 2026-12-15.

## 2026-12-15: plugins only after approval

Decision 87 removes what served a state before the releases. The viewer
offers approved plugins only. The export without approval, the switch
`OKF_PLUGIN_RELEASES`, the report and batch import of earlier plugins and
`pluginsRoute()` are gone. An approval works over HTTP on the loopback
host (determination HN). To suspend downloads an admin switches the
extension off. On a deployed viewer the plugins disappear with this
version until an admin approves them. The measurements in
[the report](../test-support/plugins/recovery.md) were taken with the
batch import and were not repeated. Still untested: Claude Code against a
public HTTPS marketplace with `archive` and `sha256`.

The functions of `@okfmono/okf-plugins` that built plugins without a
review (`pluginsOf()`, `pluginsOfBundle()`, `pluginArchive()`,
`marketplaceFiles()`, `marketplaceArchive()`) are removed as well, at the
user's word on 2026-12-15. Their tests use `pluginCandidates()`,
`pluginFiles()`, `assembleMarketplace()` and `zipFiles()`.

## 2026-12-15: which bundles guests and users see

The admin gives each bundle a level on `/settings/visibility`:
"Everyone" (the default until decision 104), "Signed-in accounts" (users and agents alike)
or "Admins only". An admin sees every bundle. A hidden bundle is missing
for that reader everywhere, MCP and the plugins included, and its
addresses answer 404. The index leaves it out of every query through
temporary views per connection (`scope` of `@okfmono/okf-index`), and the
viewer runs every page, route and action with the scope of its account
(`bundle-visibility` of `@okfmono/okf-next`). Comments, ratings and saved
pages on a hidden bundle stay stored and unseen. The levels stand in
`visibility.json` of the data directory. Decision 88, determination HO.
`npm run check` 647 tests, browser tests 114.
