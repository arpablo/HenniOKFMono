# OKF Viewer optimization plan

This plan describes proposals for the viewer. The priorities reflect the
cost of losing settings, the work measured on large bundles and the value
of each change to readers and agents. Keep the existing package boundaries.

The original priority numbers stay stable. Priority 7 was withdrawn.
Decision 104 rules out reading history. Keep page visits, reading
positions and past searches out of the application. Do not add a
personal activity log or track changes since a reader's last visit.

Status on 2026-12-22: priorities 1 to 6, 8 and 9 are done. Decision 118 settles
the rest: section links in MCP and a check command are built, and
priority 10 has one since the same day, the tutorial of decision 127.

Since the review, three decisions changed what the plan builds on.
Bundles are visible by default (decision 108). MCP can serve guests
without a key (decision 109). MCP answers carry the web address of each
page (decision 112).

For the longer term, see [Strategic potential](#strategic-potential).
It compares three investments, the work each would save and how to test
the case for further development.

| Priority | Change | Expected benefit | Effort |
| --- | --- | --- | --- |
| [1](#1-restore-all-administrative-settings) | Restore all administrative settings from a backup | Preserve access rules and library settings | Done |
| [2](#2-speed-up-mcp-browsing) | Speed up MCP browsing | Return short lists quickly, even in large bundles | Done |
| [3](#3-reduce-the-work-to-open-a-page) | Reduce the work to open a page | Faster reading and navigation | Done |
| [4](#4-build-the-index-in-the-background) | Build the index in the background | Keep the viewer responsive during updates | Done |
| [5](#5-reduce-full-text-search-costs) | Reduce full text search costs | Keep broad searches fast | Done |
| [6](#6-improve-search-for-readers) | Improve search for readers | Find relevant pages across terms and languages | Done |
| [8](#8-group-administrative-tasks) | Group administrative tasks | Find settings and diagnose problems faster | Done |
| [9](#9-extend-browser-and-load-tests) | Extend browser and load tests | Catch regressions before deployment | Done |
| [10](#10-prepare-packages-for-external-use) | Prepare packages for external use | Let other applications reuse the reader and components | Large, waits for a consumer |

## What the measurements show

The local review used Node.js 26.10.0 and SQLite. The example library
contained 21 bundles, 769 pages and 354 media files. A full index build
took 1.18 seconds in one run. This excludes fetching remote sources.

The following measurements used synthetic bundles. Each had one root
index and short concept pages with a common search term, a type and a
tag. The page counts include the root. The index was already open.

| Operation | 1,001 pages | 5,000 pages |
| --- | ---: | ---: |
| Full text search for the common term, first 20 hits | 5.3 ms | 30.1 ms |
| One call to `bundleView()` | 3.5 ms | 18.0 ms |
| One call to `bundleFindings()` | 2.9 ms | 14.4 ms |
| MCP search with a term, limit 20 | 9 ms | 40 ms |
| MCP search with only a bundle filter, limit 20 | 66 ms | 1,276 ms |
| Isolated location lookups for all pages in title order | 58.3 ms | 1,251.1 ms |
| Isolated location lookups for the first 20 pages | 0.24 ms | 0.24 ms |

The MCP figures are medians of three timed calls through the SDK client
and the local handler after one warm-up. The other rows measure individual
functions. The isolated lookups used a separate run. The rows overlap
and cannot be added to estimate a page load. Browser rendering, network
latency and production traffic remain unmeasured.

## 1. Restore all administrative settings

**Done on 2026-12-22.** Both backups, the
[backup service](docker/backup-loop.mjs) and the
[shell script](docker/backup.sh), left out `visibility.json`,
`access.json`, `featured.json` and `library-seed.json`. They now archive
all four.

The risk was real. A library restored without `visibility.json` counts as
an installation from before that file existed. The first start then
[gives every bundle the level everyone](packages/okf-next/src/bundle-visibility.ts)
and saves it, even with `OKF_VISIBILITY_STRICT=true`. A test confirmed that
bundles hidden by an admin were open to guests after such a restore.

What was built:

- [The backup test](tests/backup.test.ts) runs both backups on the same
  settings, compares every file after the restore and compares the two
  lists of parts.
- [The recovery test](apps/bundle-viewer/test/settings-recovery.test.ts)
  starts the library on the restored data and compares the bundles that
  a guest, a user, an agent and an admin see.
- [The image check](docker/check-image.sh) hides a bundle, backs up,
  restores into a second container and asks for the bundle as a guest.
- [The installation guide](INSTALL.md#backup-and-restore) says how to
  bring an older archive back without opening its bundles.

What remains open:

- Show the time and outcome of the last verified backup to the admin.
- Rehearse a restore on the real server.
- A second copy off the VPS was part of this proposal. Decision 42 rules
  it out. `BACKUP_COPY_TO` of the shell script stays available.

## 2. Speed up MCP browsing

**The first change is done on 2026-12-22.** A search without `query` counts
every match and prepares only the pages it returns. On a synthetic bundle
of 5,000 pages with limit 20 the whole call took 56 ms instead of 2,430 ms.
Both are medians of nine calls on one machine, which is slower than the
one of the measurements above. The location lookups for all 5,000 pages
took about 2,400 ms of it. [The browse test](packages/okf-mcp/test/browse.test.ts)
covers the order, the total, the limits, hidden bundles and the number of
lookups.

**The further work is done on 2026-12-22.** Tags are a filter of the
full-text search and narrow the hits before the limit. The ranking by
meaning learns which pages it may choose from one statement instead of one
per page. A search without `query` reads only the columns it filters by,
and the locations of an answer share one scan. The schema stayed.

| MCP search, limit 20, in ms | 1,001 pages before | after | 5,000 pages before | after |
| --- | ---: | ---: | ---: | ---: |
| A word on every page, a tag on every page | 97 | 15 | 455 | 38 |
| A word on every page, a tag on every tenth | 82 | 15 | 587 | 42 |
| A word and an unknown tag | 110 | 8 | 726 | 57 |
| A word and a tag, with a ranking by meaning | 273 | 30 | 1,674 | 73 |
| A word alone, with a ranking by meaning | 100 | 17 | 507 | 78 |
| A tag without a word | 17 | 7 | 72 | 18 |
| A bundle without a word | 15 | 12 | 83 | 22 |

These are medians of nine calls through the SDK client and the local
handler after two for warm-up, on one machine with 4 cores. The figures
before with 5,000 pages are a single call each, because the process ran
out of memory at 16 GB with more. It grew by about 400 MB per search with
a ranking. The ranking was a stand-in that asks for every page, without a
model. The old and the new server gave the same hits for 3,532
combinations of query, tags, filters, limit and hidden bundles on the
bundles of this repository. With tags, `mode` and `total` now follow the
same rule as without: pages with any of the words count only when too few
hold every word. The text below describes the state before.

### Where the time goes

An agent can call `search` with a bundle, type or tags and omit `query`.
For example, the following request asks for the first 20 pages of one bundle.

```json
{ "name": "search", "arguments": { "bundle": "fina-s1", "limit": 20 } }
```

In [the MCP server](packages/okf-mcp/src/server.ts), `browse()` loads,
filters and sorts pages. It calls `locationOf()` and `markersOf()` for every
match. The handler then takes the first 20 hits. Finally, `hitOf()` reads
each returned page again for its route and URI.

[The location lookup](packages/okf-index/src/search.ts) searches the FTS5
table by bundle and page ID. Both columns are `UNINDEXED` in the
[schema](packages/okf-index/src/schema.ts). The local query plan showed a
scan. Repeating this lookup for all 5,000 pages took almost as long as
the entire MCP call.

### First change in the MCP server

Keep the first change local to the branch where `query` is absent.
It needs no schema change. Preserve the response shape, the exact total
and the ordering used by existing clients.

1. Pass the validated limit into `browse()`. Keep the default of 20 and
   the maximum of 50. Keep the requirement for at least one of bundle,
   type or tags and the existing error for an unavailable bundle.
2. List bundles through the scoped index and apply the bundle set allowed
   to the agent, or to a guest when `OKF_MCP_PUBLIC=true`. Keep the current title order. Exclude hidden bundles from
   both the hits and the total.
3. For each eligible bundle, apply the existing filters to its pages.
   A type selects concepts of that type. All normalized tags must match.
   With `current`, exclude deprecated and unknown status as today.
4. Add the number of matches to `total` before limiting the list.
   Continue counting later bundles even when the response is full.
   Skip sorting later bundles once no slots remain.
5. Where slots remain, use the existing title comparison and take only
   the remaining number of pages. Preserve the file order for equal titles.
   Switching to a different SQL collation could change which pages make the cut.
6. Build locations, markers and excerpts only for the selected rows.
   Use the route already present on each selected `PageRow` to construct
   the URI. Let the response formatter accept a known route so callers
   that only have a search hit can still resolve it as before.
7. Return `{ total, hits }` directly. Keep lexical search, semantic
   ranking and the replacement of deprecated hits on their existing paths.

For example, if the first bundle contributes 13 matches and the next
contributes 40, a limit of 20 returns 13 plus 7. The total is 53, and
only 20 pages need location lookups. A third matching bundle increases
the total even though it contributes no displayed rows.

### Further work if profiling still shows a bottleneck

The first change still reads every eligible page to count matches.
Measure this cost separately from the remaining location lookups.

- If page decoding dominates, add a narrow query to `okf-index` for the
  fields needed by the filters and ordering. Load full rows only for
  selected pages. Check parity with the current tag normalization.
- If location lookups dominate, store the outline path alongside the
  indexed page or use a table keyed by bundle and page ID. Reuse the
  names already calculated in [the index builder](packages/okf-index/src/build.ts).
  Preserve the exclusion of the page's own name and the empty path fallback.
  Update the schema version and scope any new bundle table in
  [the index scope](packages/okf-index/src/scope.ts).
- Profile searches that combine text and tags separately. They currently
  request every lexical hit and check tags afterwards. Apply tags before
  limiting candidates, with tests for totals and hybrid ranking.

### How to verify priority 2

Extend [the MCP tests](packages/okf-mcp/test/mcp.test.ts) and
[the scope tests](packages/okf-index/test/scope.test.ts).

- [x] Compare the complete response before and after with a fixed clock.
  Cover no matches, limits 1, 20 and 50, equal titles, multiple bundles,
  combined tags, status filters and pages outside the outline.
- [x] Include a hidden bundle that would sort first. Verify both the
  total and the returned routes, locations and URIs.
- [x] Count calls to the location lookup. For 5,000 matching pages and
  limit 20, at most 20 calls are allowed. With no matches there are none.
- [x] Run searches with a query as a regression check, including the
  optional semantic ranking and tag filters.
- [x] Repeat the local benchmark on the same machine. A proposed target
  is at least a tenfold reduction in median time for the 5,000 page
  browse request. Record the full call time separately from the lookup time.

## 3. Reduce the work to open a page

**Done on 2026-12-22.** A request prepares what a page needs once and
shares it. The rendered content did not change. The old and the new build
answered 3,079 requests for all 783 pages of the example library, with the
embeds shown and as links and with every map, with the same markup.

| Page, signed in | Median before | Median after | 95th percentile before | 95th percentile after |
| --- | ---: | ---: | ---: | ---: |
| Ordinary page, bundle of 951 pages | 89 ms | 64 ms | 116 ms | 76 ms |
| Page with 20 embeds, bundle of 951 pages | 272 ms | 202 ms | 316 ms | 241 ms |
| Ordinary page, bundle of 4,951 pages | 306 ms | 163 ms | 354 ms | 194 ms |
| Page with 20 embeds, bundle of 4,951 pages | 468 ms | 302 ms | 529 ms | 352 ms |

These are 30 timed requests each after 4 for warm-up, against two
production builds on one machine with 4 cores and Node.js 22.24, in turn,
on synthetic bundles. Peak memory was the same, 517 and 513 MB.

| Work of one request, bundle of 4,951 pages | Ordinary, before | Ordinary, after | 20 embeds, before | 20 embeds, after |
| --- | ---: | ---: | ---: | ---: |
| Prepared SQL statements | 39 | 29 | 158 | 72 |
| Reads of all pages of the bundle | 3 | 1 | 3 | 1 |
| Reads of the outline | 5 | 1 | 5 | 1 |
| Queries for comments and replies of embeds | 0 | 0 | 40 | 1 |
| Reads of Markdown files | 3 | 1 | 63 | 21 |

What the rest of the time goes to is not profiled. Each request still
reads all pages of the bundle once, and its contents list every page. The
answer has 1.5 MB in the bundle of 4,951 pages. The text below describes the state before.

### What a single request does today

The [reading route](apps/bundle-viewer/src/app/bundles/%5Bslug%5D/read/%5B%5B...route%5D%5D/page.tsx)
collects comment counts for embedded pages. The
[reading component](apps/bundle-viewer/src/components/reading-page.tsx)
then prepares the page, its navigation and notices. Several operations
repeat within the same request.

| Work | Current behavior | Proposed result |
| --- | --- | --- |
| Bundle data | Both the route with embeds enabled and the component call `bundleView()`. Hazard messages can build further views. | One view per distinct visible bundle used by the request |
| Outline | The view, contents, sequence and breadcrumb each read outline rows on the ordinary reading path. | One outline read per bundle, reused to build the tree and navigation |
| Findings | The component collects all findings and checks every concept for staleness to display one file's count. | One stored count for the current file plus its time dependent finding |
| Embeds | The route and the component both discover embedded pages. Rendering reads their sources again. | One discovery pass and shared source reads within the request |
| Comments | The route awaits a list with replies for every embedded page and uses its length. | One grouped count of visible open comments for the requested pages |

### 3.1. Prepare the reading data once

1. After the route has established the visitor's scope and resolved the
   bundle and page, construct a request-local object for the reading view.
   Keep the existing missing page and missing bundle behavior.
2. Put the `BundleView`, current page source, one timestamp and distinct
   embedded pages in that object. Pass it to `ReadingPage` as server data.
   Keep the full page maps out of client component props.
3. Give [hazard messages](apps/bundle-viewer/src/components/hazards.tsx)
   access to the same lookup by bundle slug. A hazard in a different
   bundle needs its own visible bundle and resolver for links and media.
4. In [the embed helpers](apps/bundle-viewer/src/components/embeds.tsx),
   reuse the source of each page by bundle and page ID for this request.
   Still select the fragment and calculate heading depth for each occurrence.
   Preserve cycle detection, depth limits and the fallback to the original link.
5. Keep source mode, resolved mode and the embeds switch distinct. With
   embeds disabled, skip discovery. In source mode, retain the option to
   switch views and show hazards that would otherwise appear inline.

Start with request-local reuse. If measurements justify reuse across
requests later, key immutable data by index version and bundle identity.
Check visibility on every request. Never share a visitor's comments,
permissions or time dependent badges across requests.

### 3.2. Build navigation from the same outline

In [the index reader](packages/okf-index/src/read.ts), `outlineTree()`,
`sequence()` and `trail()` each load the outline. In
[the view helpers](packages/okf-index/src/view.ts), `bundleView()` also
uses the outline to collect directories for link resolution.

1. Extract a pure tree builder that accepts ordered outline rows.
   Keep the existing slug-based entry point for other callers.
2. Read the rows once and pass them to both the directory collector and
   the tree builder. Retain folders without their own index page.
3. Pass the selected tree to `pageNavigation()` for an ordinary outline
   as well as for a map. Its existing `treeSequence()` and `treeTrail()`
   helpers can derive the order and breadcrumb from the supplied tree.
4. Use this same tree for the contents, current position, previous and
   next links. Preserve the map query on navigation links. Check the first
   occurrence of repeated pages and the behavior of an unlisted page.

### 3.3. Count findings for the current file

The reading page uses only the number of findings whose file equals
`page.file`. Keep `bundleFindings()` for the full findings page and
other callers that display the complete list.

1. Add a scoped reader in `okf-index` that counts stored findings with
   `SELECT COUNT(*) FROM finding WHERE bundle = ? AND file = ?`.
   Bind the current slug and file. Use the same scoped connection as
   `listFindings()`.
2. For a concept, evaluate `computeStaleness(conceptFields(page).staleAfter, now)`
   using the loaded page and request timestamp. Add one only for the
   `stale` state. Preserve the handling of missing and malformed dates.
3. Keep the existing link to the file's findings and hide it at zero.
   Compare the new count with the old filtered list at a fixed time.
   Repeat immediately before and after the review deadline.

### 3.4. Count open comments in one query

Add a helper to [the comments package](packages/okf-comments/src/comments.ts)
that accepts the visitor and a set of bundle and route pairs. Return counts
by requested page. The caller can then map them to embed files.

1. Check `mayRead()` and return no counts when reading is forbidden.
   Skip the query if the embed list is empty or no counts will be shown.
2. Use [the place helpers](packages/okf-comments/src/places.ts) to expand
   each page through `identitiesOf()`. Preserve both its lasting identity
   and older records stored under its address.
3. Pass distinct tuples of target key, bundle reference and page reference
   as a bound JSON array. Join them to `page_comment` by both references.
   Apply `visibleCondition()` and `state = 'open'`. Group by target key.
   Count each comment once per target, even when the embed occurs twice.
4. Treat an absent group as zero. Avoid loading comment bodies and replies
   for these counters. Leave the main comment thread and
   `commentsOnCopies()` independent.
5. Replace the sequential `listComments()` loop in the route. Keep the
   current fallback when comment counts are unavailable so reading still works.

### How to verify priority 3

Land the changes separately so a regression can be traced to one step.
Use [the comments tests](packages/okf-comments/test/comments.test.ts),
[the identity tests](apps/bundle-viewer/test/places.test.ts),
[the trust tests](packages/okf-index/test/okf-trust.test.ts) and
[the browser tests](apps/bundle-viewer/e2e/reading-tools.spec.ts).

- [x] Instrument a normal reading request. Expect one bundle view and
  one outline read for the main bundle. Checking the findings count must
  trigger no additional listing of all concepts.
- [x] Compare the contents, breadcrumb, position and adjacent links for
  the first, middle and last pages, an unlisted page and a selected map.
- [x] Test no embeds, a repeated embed, two fragments of one page, nested
  embeds, a cycle and a missing source. Check source and resolved modes.
  Verify that a hazard appears once and links to the correct bundle.
- [x] For 20 distinct embedded pages, expect one grouped comment query
  and no reply reads for counters. Compare each count with the previous
  list length for guests with and without access, users and admins.
  Include replies, archived comments and records with older identities.
- [x] Read the same address as different visitors, change visibility and
  replace the index between requests. Verify fresh content and permissions.
- [x] Compare median and 95th percentile response times before and after
  on the same production build configuration. Measure ordinary pages and
  pages with embeds separately. Record query counts and memory use too.

## 4. Build the index in the background

**First step done on 2026-12-22.** A [worker thread](apps/bundle-viewer/src/lib/index-worker.ts)
builds the index. A request that finds a look at the sources due waits at
most half a second for it and otherwise gets the last version. The index,
its sources and the state of the library change together. The fetched
state that a new version replaces stays for five minutes. Changes of the
admin and "Read now" still answer with the new version.

| A reading page during a rebuild | Median before | Median after | Longest before | Longest after |
| --- | ---: | ---: | ---: | ---: |
| One bundle of 5,000 pages, 30 requests in 6 s | 6.5 s | 0.12 s | 7.9 s | 1.3 s |

One of its files was changed before each of three rounds. The table shows
the middle of the three medians and the longest request of all rounds, on
production builds on one machine with 4 cores and Node.js 22.24. With four
bundles of 5,000 pages each and a wait of one second the longest request
took 2.2 s instead of 28.4 s. The peak memory of the server grew from 687
to 956 MB with 5,000 pages, because the thread has a heap of its own.

While a new index is being built, the status page says so and since when.
It shows a failure too. The fingerprint of
a directory source and the hash of a zip file are still computed in the
server process. The text of a page of a directory source is read from
the directory itself, so it can be newer than the index until the build
ends, as before.

**Second step done on 2026-12-22.** The viewer goes on with
[the index of the run before](packages/okf-index/src/origin.ts) after a
restart when neither a source, an extension nor the viewer itself changed
and the file is whole. An update of the viewer builds anew.

| First answer after a restart, one run each | Before | After |
| --- | ---: | ---: |
| One bundle of 5,000 pages | 12.4 s | 1.3 s |
| 50,000 pages in ten bundles | 118 s | 2.2 s |

The production build ran on one machine with 4 cores and Node.js 22.24.
`npm run load` measures it.

**Third step done on 2026-12-22.** A new index
[takes over the bundles](packages/okf-index/src/reuse.ts) whose files did
not change from the one in use, and only the others are read. Slugs, counts,
the findings across bundles and the media are worked out again each time.
[A test](packages/okf-index/test/reuse.test.ts) compares the result row for
row with a full build. "Read now" still reads every bundle.

| One page changed, four bundles of 5,000 pages, one run each | Before | After |
| --- | ---: | ---: |
| Until the new index is in use | 39.3 s | 12.2 s |
| Peak memory of the server | 944 MB | 723 MB |

Both are production builds on one machine with 4 cores and Node.js 22.24.
A library with a single bundle gains nothing, because the bundle is read as
a whole. The text below describes the state before.

The [library refresh](apps/bundle-viewer/src/lib/library.ts) checks sources
on a due request, by default after 60 seconds. A change to a source version
can trigger a synchronous rebuild of the entire index.

Move the build to a worker and keep serving the last consistent version.
Publish the index and its corresponding sources together. Retain old
sources while active readers need them. Keep visibility changes effective
immediately. Expose progress and failures on the status page.

Next, reuse a valid index on restart. Consider incremental builds after
measuring full builds. Recheck slug collisions, cross-bundle relations,
revision checks and embedding updates whenever bundles change.

## 5. Reduce full text search costs

**Done on 2026-12-22.** A search reads of every match only what ranks,
filters and counts it. It reads the location and the excerpt for the hits
it returns. The wider ways of an empty search page are counted without
ranking.

| Median (95th percentile) in ms | 1,001 pages before | after | 5,000 pages before | after |
| --- | ---: | ---: | ---: | ---: |
| A word on every page, first 20 hits | 30 (47) | 10 (14) | 168 (213) | 41 (56) |
| A question answered by any of its words | 59 (87) | 9 (13) | 308 (399) | 46 (53) |
| A word on every page, "Current only" | 60 (63) | 17 (19) | 220 (265) | 100 (136) |
| A count for a wider search | 29 (44) | 3 (4) | 174 (233) | 19 (22) |

These are 30 timed calls of the function after two warm-up calls, on one
machine with Node.js 22.24, with synthetic pages of about 250 words. With
20,000 pages in four bundles the first row fell from 703 to 168 ms.

The former search and the new one gave the same result for 4,056
combinations of query, filter, page and mode. They ran on 25 bundles of
this repository and two synthetic ones, also with a hidden bundle. What
remains grows with the number of matches: ranking, reading their columns
and counting the facets. The text below describes the state before.

[Full text search](packages/okf-index/src/search.ts) prepares excerpts
and decodes page data before pagination. Separate matching, ranking and
facet counts from the work needed to display one page of hits.

Generate snippets only for the selected rows. Preserve totals, bundle
counts, facet semantics, replacement chains and the fallback to any word.
Use a count-only path for wider search suggestions on the
[search page](apps/bundle-viewer/src/app/search/page.tsx).

## 6. Improve search for readers

**Done on 2026-12-22.** [60 searches](tests/search-questions.ts)
in English and German with their expected pages measure the search, ten
each with plain words, inflected words, misspellings, synonyms, whole
questions and another language than the bundle. 24 of them were held back
while choosing. The table counts the searches with a right page among the
first five hits.

| Of ten each, within the bundle | Before | Corrected words | With the model too |
| --- | ---: | ---: | ---: |
| Plain words | 10 | 10 | 10 |
| Inflected words | 8 | 8 | 9 |
| Misspellings | 3 | 10 | 10 |
| Synonyms | 4 | 4 | 8 |
| Whole questions | 9 | 9 | 10 |
| Another language | 0 | 1 | 9 |
| All 60 | 34 | 42 | 56 |
| All 60, in the whole library | 36 | 44 | 52 |

What was built:

- A word that stands on no page gives way to the closest one. This needs no
  model and no new index.
- With `OKF_EMBEDDING_MODEL` the search page adds up to ten pages close in
  meaning. Visibility and filters hold for both rankings. Without the
  model, or until it is ready, the search goes by words.
- Stemming answered one more search and made whole questions in the library
  worse, so it was left out. A list of synonyms is not needed beside the
  model.

[The test](tests/search-quality.test.ts) keeps these results from getting
worse. The questions come from the bundles of this repository, so real
searches may do better or worse.

**Related pages, built on 2026-12-22.** With the model, a page names up to
three pages of its bundle below its text that are close in meaning and not
linked there. How well the ranking works was measured on the links the
authors set: for 479 concepts of the example bundles and manuals, 47 percent
of the linked pages stood among the five closest. Comparing whole pages did
slightly better than comparing single passages (46 percent). The text below
describes the proposal.

Build a small set of English and German questions with expected results.
Measure how often a relevant page appears in the first five hits.
Include misspellings, inflected words, synonyms and queries in a language
different from the source.

Evaluate stemming, typo tolerance and synonyms against these examples.
Offer the existing semantic ranking from MCP in the viewer when the
model is ready. Preserve visibility and filters across both rankings.
Keep text search available when the model is disabled or unavailable.
Explore related pages after evaluating search quality.

## 8. Group administrative tasks

| Area | Tasks |
| --- | --- |
| Library | Sources, folders, bundles and the featured bundle |
| People and access | Accounts, agents, guest permissions and visibility |
| Appearance | Style variants and customization |
| Extensions | Plugins, OKF extensions and semantic search status |
| System | Indexing, synchronization, backups and errors |

**Done on 2026-12-22.** The page `/settings` shows the pages of the admin
in these five areas. An overview above them names failed readings and
sources, errors in the library file, pages past their date of review and
a backup that failed or is overdue. The addresses of the pages, the
permission checks and the read-only model status stayed.

The viewer learns about backups from `backup-state.json` in the data
directory. The [backup service](docker/backup-loop.mjs) and the
[shell script](docker/backup.sh) write it after every run. The status page
shows the last backup too.

## 9. Extend browser and load tests

**Done on 2026-12-22.**

- The phone panel test failed when the page was hydrated before the test
  scrolled. The reading bar then left, and the click on its button scrolled
  the page to the top. The test now scrolls down and up as a reader does.
- `OKF_BROWSER` runs the browser tests in Firefox or WebKit. Together with
  the load test they form [the long tests](.github/workflows/long.yml),
  which run at a release and by hand, not on every push.
- [A Git host](apps/bundle-viewer/e2e/git-host.ts) of the tests asks for a
  token. [The test](apps/bundle-viewer/e2e/git-source.spec.ts) creates the
  source, follows a new commit and keeps the last state after a refusal.
- [The load test](apps/bundle-viewer/scripts/load.mjs), `npm run load`,
  measures the production build over HTTP on a synthetic library.
- [Counts of statements](tests/load.test.ts) run with every check. They
  must not grow with the bundle.
- [The package graph](tests/package-graph.test.ts) is compared with the
  imports and the `package.json` files. Two undeclared dependencies were found and added.

| Median (95th percentile) in ms | 1,000 pages | 5,000 pages | 50,000 pages in 10 bundles |
| --- | ---: | ---: | ---: |
| Reading page | 54 (72) | 128 (188) | 118 (147) |
| Reading page during a rebuild | 55 (82) | 143 (191) | 121 (169) |
| Start page of a bundle | 48 (52) | 150 (201) | 375 (452) |
| Search page, word on every page | 29 (48) | 46 (64) | 336 (572) |
| MCP search with a word | 23 (27) | 73 (94) | 626 (933) |
| MCP search of a bundle, no word | 22 (25) | 66 (79) | 333 (440) |
| First answer after the start, once | 3,400 | 13,100 | 101,000 |
| Peak memory in MB | 468 | 658 | 1,708 |

These are 30 timed requests after 4 for warm-up, during a rebuild as many
as fit in, on one machine with 4 cores and Node.js 22.24. A bundle of the
large library has 5,000 pages, as in the middle column. Its start page and
the MCP search without a word still take longer there. The cause is not profiled.
`npm run screenshots` now takes the last four pictures of the articles as
well. The long context files are split by topic, their numbers unchanged, and
[a test](tests/context.test.ts) checks the references. The text below
describes the plan as it was.

Add Firefox and WebKit coverage alongside Chromium. Stabilize the
[phone panel test](apps/bundle-viewer/e2e/phone.spec.ts) by tracing focus,
scroll position and layout changes during opening and closing.
Add a controlled Git source to the browser suite. Restores with different
access levels are covered below the browser since priority 1.

For performance comparisons, use approximately 1,000 and 5,000 pages
in a single bundle and 50,000 across several bundles. Respect the limit
of 5,000 Markdown files per bundle, including the root index.
Keep fixtures outside the repository. Record the runtime, revision,
page count, query, result count and cache state. Use at least 30 timed
runs after warm-up for new comparisons. Prefer deterministic operation
counts in CI and track elapsed times on a consistent machine.

Check package dependencies against [the package graph](context/package-graph.md).
Automate the remaining manual screenshots and split long context files
by topic while retaining stable decision references.

## 10. Prepare packages for external use

**In work since 2026-12-22** (decision 127). `npm run pack-packages` builds
the four packages below the interface for a project outside this
repository. Before that the priority waited for a consumer (decision 118). A trial packed
the reading core and the profile and installed them outside the workspace.
Node.js 22 refused them, because it strips no types below `node_modules`.
Bundled with esbuild they read all 22 bundles of this repository. A
publication therefore needs a build step first. What a publisher needs
most exists without it: `npm run check-bundle -- <path>` lists the findings
of a bundle without a viewer. The text below describes the proposal.

Start with the reading core, validation and React components. Document
public entry points, supported runtimes, versioning and minimal examples.
Test a consumer outside the workspace before deciding on registry publication.

## Suggested delivery order

These are rough engineering estimates. The first phase covers the small
MCP change and the first reading improvements. Reassess the later work
with measurements from those changes.

| Phase | Scope | Estimated effort |
| --- | --- | --- |
| 1 | Backups (done), bounded MCP result preparation (done) and repeated reading queries (done) | 2 to 4 days for the whole phase |
| 2 | Background indexing (done), search costs (done) and load tests (done) | 5 to 10 days |
| 3 | Hybrid search in the viewer and relevance tests (done) | 5 to 10 days |
| 4 | Group administrative settings and show system status (done) | 3 to 7 days |
| 5 | Revision comparisons, navigation and agent tools | 10 to 20 days |

## Strategic potential

The viewer can help people compare sources, help agents show the
evidence behind an answer and let developers check bundles in other
applications. Each direction has a different first user and a different
reason to invest.

| Direction | Who benefits first | First result to test | Pilot | Total including pilot |
| --- | --- | --- | ---: | ---: |
| [A. Knowledge platform](#a-a-knowledge-platform-for-readers-and-reviewers) | Readers and documentation teams | Compare two accessible copies of a concept | 2 to 3 days | 4 to 7 days |
| [B. Knowledge source for agents](#b-a-knowledge-source-for-ai-agents) | People who verify answers from an agent | Open the exact passage behind an answer and check its status | 3 to 5 days | 10 to 17 days |
| [C. Reusable packages](#c-reusable-okf-packages) | Publishers and application developers | Check a bundle in a separate project using the same rules as the viewer | 3 to 5 days | 13 to 24 days |

These are estimates in person-days for one developer familiar with the
repository. They include implementation, tests, documentation and English
and German labels where needed. Recruiting users, waiting for feedback,
hosting and ongoing support fall outside the estimates.

Each total covers the steps in its table below. The estimates overlap
the delivery phases above. Count the comparison work only once in
phase 5 when the viewer and an agent share the same implementation.

### A. A knowledge platform for readers and reviewers

**What a reviewer gains.** Two manuals contain the same concept.
A reviewer wants to know whether the wording differs and which manual
needs a correction. The [concept panel](packages/okf-react/src/concept-panel.tsx)
already links copies, translations and newer revisions. Comparing the
visible texts together saves the reviewer from switching between tabs.

| Step | Work and benefit | Effort |
| --- | --- | ---: |
| A1. Compare two sources | Show two accessible copies in the same language, their source bundles, revisions and links. Reviewers can check which text belongs to which manual. | 2 to 3 days |
| A2. Highlight differences | Mark differing paragraphs and link each passage to its original page. Reviewers can identify the exact wording to discuss. | 2 to 4 days |

**What limits the benefit.** Both texts must already be present in
visible bundles. Compare them on demand and discard the result after
the request. Keep translations and model-specific variants distinct,
since their wording can differ by design.

**Counted on 2026-12-22.** In the bundles of this repository 138 concepts
have a copy in the same language. Two of them differ, both in the faulty
examples, and the finding `scp-revision-diverged` names them already.
Decision 118 therefore leaves the comparison out for now.

**How to decide.** Count how many concepts have two accessible copies
in the same language. If pairs are common, ask reviewers to locate a
known discrepancy in two sample manuals. Compare task time and accuracy
in an observed trial. If pairs are rare, prioritize search quality.

### B. A knowledge source for AI agents

**What a reviewer gains.** An agent answers a question about a manual.
The reviewer opens the cited section, checks the model and revision,
and sees whether the publisher has replaced the page. When two sources
differ, the reviewer can inspect both passages before using the answer.

The [MCP server](packages/okf-mcp/src/server.ts) already supports
`read_page` with a section, `recent_changes` with a date, review status,
replacements and concept references. Since decision 112 every tool that
names a page also gives its web address as `url`, and the server tells
agents to link with it. Since decision 118 each section that `read_page`
lists has its own `url` too. The opportunity is to make the
evidence easy to follow in a client and measure how often retrieval
leads to the right source.

| Step | Work and benefit | Effort |
| --- | --- | ---: |
| B1. Verify a citation | The links to the page and to its sections exist as `url`. Include available source, revision and review information in a documented response example. Test the link in one client. A reviewer can go straight to the evidence. | 3 to 5 days, estimated before the page link existed |
| B2. Measure answer quality | Build a bilingual set of questions with expected sections and cases where the right answer is unknown. Compare lexical and hybrid retrieval, then inspect citations in sample answers. The team can see which retrieval changes help. | 3 to 5 days |
| B3. Compare sources | Pair passages for one concept, label copies and variants, and link both sources. A reviewer can locate discrepancies and check the publisher's dates. | 4 to 7 days |

**A concrete test case.** The [MCP fixtures](packages/okf-mcp/test/mcp.test.ts)
show that the Fina S1 and S2 troubleshooting pages share a concept.
Their introductory pages have a variant relation. Ask the agent which
instructions apply to the S2. Check that it cites the requested model
and distinguishes a shared passage from model-specific text.

**What limits the benefit.** A working link establishes where the text
came from. A reviewer must still check whether the passage supports the
answer. Flag a source that changed after indexing. Keep review dates,
deprecation and differing claims separate. A later date alone cannot
settle a disagreement.

Use only the source metadata supplied by the bundles. Leave the judgment
about conflicting claims to the reviewer.

**How to decide.** Start with 20 representative questions split across
English and German. Include an outdated page, an unavailable source
and a question whose only matching page is hidden from the test account.
Record three results separately.

- How often does the expected section appear among the first five results
  for questions with an accessible answer?
- How often does the cited passage actually support the answer, and how
  long does a reviewer take to check it?
- How often does the agent acknowledge missing evidence? Reject any
  result that exposes a hidden page through text, links or metadata.

If retrieval finds the right passage but the answer cites another one,
improve citation handling first. If retrieval misses the passage,
invest in search quality under priority 6. Reuse the same questions
there. Repeat the checks when the model, ranking or client changes.

### C. Reusable OKF packages

**What a publisher gains.** A documentation team checks its bundle
before handing it to the viewer. Its build report names the same file,
finding code and severity that the viewer will show. An editor can
correct the source while the change is still under review. A second
application can reuse the same checks without running a viewer instance.

The [reading core](packages/okf/package.json) already reads bundles
without another workspace package. It ships TypeScript source and is
private. The [React package](packages/okf-react/package.json) also relies
on several workspace packages, Next.js and Tailwind CSS. This makes the
core the smaller first commitment.

| Step | Work and benefit | Effort |
| --- | --- | ---: |
| C1. Test an independent consumer | Pack the reader locally and install it in a clean sample project. Run a small validation script on valid and faulty bundles. Compare findings with repository tests. This exposes missing files and implicit workspace dependencies early. | 3 to 5 days |
| C2. Stabilize the reader and validator | Define supported imports, runtime and type declarations. Document findings and conformance, package checks and the upgrade policy. Test installation and upgrades in CI. Publishers gain a predictable integration. | 4 to 7 days |
| C3. Test a small React integration | Render one page, its source links and findings in a separate application. Document CSS, localization, routing and dependency requirements. A second team can evaluate embedding the viewer components in its own interface. | 6 to 12 days |

**What limits the benefit.** Each supported import creates maintenance
work when the format, runtime or framework changes. Keep the pilot
private. Choose the supported build format from the consumer's actual
environment. Preserve the [distinction between findings and conformance](packages/okf/src/findings.ts)
and leave source files untouched. A publisher can choose which findings
fail its own build.

C3 assumes one compatible application and a small set of components.
Supporting multiple frameworks or releasing all workspace packages
would require a new estimate. Registry publication also needs a release
owner, a support policy and a decision about which packages to publish.

**How to decide.** Have a developer outside the viewer install the
package using only its documentation. Record setup time, workarounds
and differences in findings. Continue to C2 when another project needs
repeatable checks. Start C3 only when a consumer needs to render pages.
If validation alone solves the problem, support the smaller interface.

### Which investment to make first

The backup correction is complete. If reviewers regularly compare
manuals, test A1 for **2 to 3 person-days** with copies from two bundles.
Add paragraph highlighting only if reviewers struggle to spot differences.

If agent answers are the main use case, start with B1 and B2 for
**6 to 10 person-days**. If another application already needs a
validator, C1 gives that team something to try in **3 to 5 person-days**.
Delay the larger package commitment until someone has tried that integration.

Estimate time saved using observed trials with sample bundles. For
citations, also count unsupported answers caught during review. For
packages, include ongoing compatibility work in the comparison.
