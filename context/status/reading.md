# Status: Reading

What exists and since when, on the reading page, its panel and bars, tags, types, graph, maps as navigation.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2027-01-02: links to images open in the image viewer

A link to an image of the bundle, in a text or in a field of the panel, opens
it over the page instead of leaving the page for the file (determination NE).
The viewer closes when one goes to another page. Tested in
`packages/okf-react/test/reading.test.tsx` and `e2e/reading-tools.spec.ts`.

## 2027-01-01: a source that changed after the check

A page that names a concept of its bundle as source says above its text and
in its sources when that concept changed after the check of the page
(decision 202, determination MU). Of the bundles in `examples/` and `manuals/`
only `okf-acme-retail` has such sources, and none of them is newer than the
check. Tested in `packages/okf-index/test/okf-trust.test.ts` and
`apps/bundle-viewer/test/reading.test.tsx`, looked at in Chromium only.

## 2026-12-31: the reader for index pages

An `index.md` opens in the reader like a map, with every index below it, also
as an e-book and a PDF (decision 197, determination MP). In the 25 bundles of
`manuals/`, `examples/` and HenniOKFExamples the root index reaches every
concept that is no map. Tested in `packages/okf-index/test/index-map.test.ts`,
`apps/bundle-viewer/test/reading.test.tsx` and `e2e/map-reader.spec.ts`, looked at
in Chromium only, not in Safari.

## 2026-12-31: the layout of a PDF can be set

Margins, type, line spacing, the parts of the book and the page breaks can be
set beside the pages and, as the start for everybody, at `/settings/print`
(decision 196, determination MO), step two of three. The backup holds
`print.json`. Printed in WebKitGTK in A5 and A4 with own, narrow and wide
margins, without a white page. The user confirmed the print of step one. Open:
a PDF without the dialog in the desktop application.

## 2026-12-30: a map as a PDF

The reader opens a map laid out in pages, which the browser prints or saves as
a PDF (decision 193, determination ML), step one of three. Eight prints of six
maps of HenniOKFExamples and the documentation, up to 257 pages, were compared with their text in Chromium:
nothing is cut off. Safari printed white pages at first, which was found and
corrected in WebKitGTK 2.52.

## 2026-12-29: a map as an e-book

The reader of a map gives the whole map as an EPUB file (decision 183,
determination LZ). The books of the 22 maps in HenniOKFExamples passed
EPUBCheck 5.2.1 without an error or a warning. Tested in
`apps/bundle-viewer/test/ebook.test.tsx` and `e2e/map-reader.spec.ts`. The
pages of a book were looked at in Chromium, not in Apple Books, on a Kindle
or on another e-reader.
The page `/welcome`, the documentation and the articles introduce it since the
same day.

## 2026-12-30: the page rolls away like paper

Previous and Next roll the page away from its lower corner
(`page-curl.ts`, decision 190), in place of the leaf that swung as a whole.
Looked at in all five layouts and at the width of a phone, in Chromium only,
not in Safari.

## 2026-12-29: pages turn and concepts unfold

Previous and Next turn the page like a leaf (`PageTurn` and `TurnLink`, on
the view transitions of React), and `Unfold` swings a concept of the reader
open (decision 181, determination LY). The feature `page-turn` switches both
(decision 182). Tested in
`apps/bundle-viewer/e2e/page-turn.spec.ts`, looked at in all five layouts,
in Chromium only, not in Safari.

## 2026-12-28: the head of a page stays

`PageHead` of `@okfmono/okf-react` holds the breadcrumb, title, tags,
description and actions of a page and of the reader of a map. It stays below
the header and folds to a line (decision 176, determination LT). Tested in
`apps/bundle-viewer/e2e/page-head-stays.spec.ts`, looked at in all four
layouts, in Chromium only, not in Safari.

## 2026-12-28: a hazard in the text or above it

A concept page and the reader for maps showed a hazard once already
(decisions 161 and 162). An embed of only a section of a hazard no longer
takes its box away from above the text (decision 172, determination LP), and
the manuals name each case. The hazards of an embedded page stand before its
text (decision 174, determination LR), also in the reader, and `read_page`
names them under `embeds`. Not looked at in Safari.

## 2026-12-28: the graphs of a page in place of its text

The view Connections of Page details holds two links instead of a small
graph. `?graph=page` and `?graph=bundle` show the graph beside the contents
(decision 173, determination LQ). Tested in
`apps/bundle-viewer/e2e/library.spec.ts`, in Chromium only.

## 2026-12-28: small images in a sentence stay in the line

`OkfMarkdown` marks an image that stands beside words and shows a small one
as an icon in its line (decision 169, determination LO). Before, every image
was a block. The admin sets the height at `/settings/viewer` (decision 170).
Looked at in Chromium.

## 2026-12-28: Three views in Page details

Overview holds page facts, translations, sources, provenance and access to
comments. Connections brings together the graph, relations, copies and links
to this page. Technical holds identity, contract and front matter when
available. The panel retains the scroll position of each view (decision 167).

## 2026-12-27: Page details stay as they were

The panel shows the same on the previous and the next page (decision 166,
determination LL): the view, the unfolded parts, the two steps, the legend
and the list of the graph, the place scrolled to, and from 64rem on the open
panel itself. Tested in `apps/bundle-viewer/e2e/reading-tools.spec.ts`,
in Chromium only.

## 2026-12-27: a reader for maps

`/bundles/<slug>/reader/<map>` shows the outline of a map, and each concept
opens and closes in its place (decision 158, determination LF). The headings
of an embed before the first heading of a text and of footnotes now stand
below their place as well, and footnotes of several texts on one page keep
their IDs apart. Tested in `apps/bundle-viewer/test/reading.test.tsx` and
`apps/bundle-viewer/e2e/map-reader.spec.ts`. Looked at in Chromium only.

Since decision 161 an opened concept has no line beside it, a hazard stands
once, also where its embed leads to no page (determination LH), and a link
without a target is plain text. The page of a concept places its hazards the
same way (decision 162). An index page does not open in the reader (decision
163, determination LI).

## 2026-12-25: the current page in view in the contents

The contents beside a page went back to their beginning with every page, so
that a page far down a long list was out of view. `ReadingLayout` now keeps
their place and brings the current page into view, in the column and in the
drawer (determination KO). Tested in `apps/bundle-viewer/e2e/reading-tools.spec.ts`.

## 2026-12-22: a page opens with less work

A request reads each bundle, its outline and each file once
(`prepareReading()` in `apps/bundle-viewer/src/lib/reading.ts`), counts
the findings of its own file only (`countPageFindings`) and the open
comments of all embeds in one query (`countOpenComments`). The pages look
the same. In a synthetic bundle of about 5,000 pages an ordinary page took
163 ms instead of 306 ms, one with 20 embeds 302 ms instead of 468 ms
(medians on one machine). Priority 3 of `Optimierungen.md`, decision 115,
determination IP.

## 2026-12-16: no bookmarks in the viewer

The viewer keeps no bookmarks of its own (decision 92, determination HT,
unconfirmed). The button in the row of actions of a page, the button in
the banner of the bundle in focus, the bookmarks on the start page of a
bundle and the list under Favorites are gone, and with them
`PanoramaBookmark`, the action `bookmark` and `BookmarkIcon`. The
reading history stayed until decision 104 removed it.

## 2026-12-14: Reader interface proposal

`OptimizeUI3.md`, deleted since, proposes a staged simplification of the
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

## 2026-12-13: reading and finding manuals

The home page switches between folders and all bundles. Search shows
source names before titles and supports a content language facet. The
mobile reading bar wraps the source name and restores focus after the
contents drawer closes. Page details put translations before technical
identifiers. The graph and list share a title query. See determination GL.

## 2026-12-13: private reading tools

The viewer offers bookmarks and optional history under Favorites
(the bookmarks are gone since decision 92).
Readers can hide both columns and focus search with Ctrl+K or ⌘K.
See determination GN and the follow-up in `OptimizeUI2.md`.

## 2026-12-13: Tide and section links

The optional Tide layout adds an illustrated library overview. Readers
who enable history can return to the last section in any layout.
See determination GO and the screenshot in `OptimizeUI2.md`.

## 2026-12-10: maps as navigation

- Step 4 of decision 63: the bar of a bundle with maps offers "Contents
  by" (folders or a map, `?map=`), and the contents, breadcrumb and
  previous and next follow the map chosen. The two Fina SCP bundles hold
  the map "Your first espresso". Determination FO, unconfirmed. Open:
  step 5 (MCP and the documentation), a main map named at the root, map
  entries by id, maps that link other bundles.

## 2026-12-09: index and log apart in the graph

- The graph of a bundle shows or hides the index files and the log
  each on its own; its boxes take effect at once, without "Apply"
  (determination EY, `GraphOptions`).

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

## 2026-12-08: the tools of a bundle and the tags of a page

- The bar of the bundle in the reading view shows graph, tags and types
  as three icon buttons in a row; a concept shows its tags as chips under
  its title (decision 54, `PageTags`, `GraphIcon`, `TagIcon`,
  `TypeIcon`).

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
