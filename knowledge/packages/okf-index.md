---
type: Package
title: "@okfmono/okf-index"
description: The SQLite index of read bundles; its configuration, its tables, reading it, the full-text search with facets, the graph of a bundle or a page, the tags of the pages, and the views a reading page needs.
tags: [package, index, sqlite, search, fts5, tags]
generated: { by: claude-code/2.1.345, at: "2026-12-15T11:00:00Z" }
---

# What it is for

`@okfmono/okf-index` writes what `@okfmono/okf` read of many bundles into
one SQLite file and answers the questions of an application from it: which
bundles, which pages, the outline, the edges, the media, the findings, and
the full-text search. Reading opens the file read-only; building writes a
new file.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `config` | what the index needs of the application: the file, where a bundle lies, the addresses | `configureIndex()`, `indexConfig()`, `clearIndexConfig()`, `pageHrefOf()`, `mediaHrefOf()`, `bundleHrefOf()`, `IndexConfig` |
| `schema` | the tables and the FTS5 table `search`; the schema version | `SCHEMA`, `SCHEMA_VERSION`, `SEARCH_SEPARATOR` |
| `build` | building the index from bundle locations; slugs that stay unique across sources. `BuildOptions.extensions` names the extensions that are on, and the index keeps the list in its table `meta` | `buildIndex()`, `BuildOptions`, `assignSlugs()`, `BundleLocation`, `Counts` |
| `scope` | which bundles the reader at hand sees. The application names a provider of a scope, asked at every query; every connection gets temporary views by the names of the tables with a column `bundle` (`bundle`, `page`, `edge`, `page_link`, `scp_relation`, `map_entry`, `node`, `media`, `finding`), which keep only the rows of visible bundles, so that every query leaves a hidden bundle out without a condition of its own. The table `search` has no view, since MATCH needs it; its queries join `page` or `bundle`. Without a provider every bundle is seen | `configureScope()`, `currentScope()`, `installScope()`, `hiddenIn()`, `BundleScope` |
| `read` | the open connection and every query: bundles, pages, outline, sequence, trail, edges, media, findings, the source of a page | `openIndex()`, `closeIndex()`, `bundleVisible()`, `hiddenBundles()` (the bundles the scope of the reader hides), `indexStamp()` (what names the index in use, for derived data such as vectors), `indexExtensions()`, `extensionOn()`, `listBundles()`, `getBundle()`, `listPages()`, `getPage()`, `pageByRoute()`, `pageByFile()`, `readPageSource()`, `conceptFields()`, `outlineTree()`, `sequence()`, `trail()`, `edgesFrom()`, `edgesTo()`, `getMedia()`, `listMedia()`, `listFindings()`, `staleFindings()`, `bundleFindings()`, `bundleRoot()` |
| `profile` | the OKF Structured Concept Profile in the index. It finds every page that carries a concept id across the bundles, compared by its key, the highest revision first, and the best place of an id as seen from a bundle and a language. It gives the relations of a page, also those another bundle states about its id, and leads an id at the other end to its best place. A relation between two pages of one concept, such as two languages, shows on both and leads to the page it names. It gives the copies of a concept in the same language, its translations by language and a place of a higher revision. | `conceptPlaces()`, `bestPlace()`, `pageRelations()`, `conceptCopies()`, `ConceptPlace`, `ConceptCopies`, `PageRelation`, `RelationTarget` |
| `maps` | the maps in the index, the concepts of the type `OKF-Map` of any bundle. It lists the maps of a bundle and gives the structure of a map as a tree in the shape of the outline, a linked map taken in once, each node with an id of its own | `bundleMaps()`, `mapByRoute()`, `mapTree()`, `MapRow` |
| `hazards` | the hazards in the index, the concepts of the type `OKF-Hazard`. It lists the hazards of a bundle, the gravest first, and gives the hazards of a page and the concepts of a hazard. A page and a hazard belong together through the relation `has-hazard` of the profile from either end, also across bundles by an id, or through a link in the body of a concept that is no hazard and no map. Nothing is inherited over `contains` | `bundleHazards()`, `pageHazards()`, `hazardConcepts()`, `HazardRow`, `HazardConcept` |
| `profile-check` | the rules of the profile across bundles and readings, called by `buildIndex()`. Copies with the same id, language and revision and another text are `scp-revision-diverged`, a translation behind the newest revision is `scp-translation-outdated`, a revision below the one a bundle showed before is `scp-revision-decreased`. What a bundle showed is read from the index before (`readSeen()`), and what it shows now is carried on, so a decrease is reported once | `checkAcrossBundles()`, `nextSeen()`, `readSeen()`, `seenKey()`, `ScpEntry`, `Seen` |
| `identity` | the lasting identity of a page apart from its address, and the address of an identity now. The bundle is `dir:<directory>`, its source and name, the same whatever the order of the sources. A concept with an id of the profile is `id:<key>#<language>`, without `#<language>` when it has none, and keeps its records when it moves. Any other page is `route:<route>`. Nothing is written into a bundle | `bundleIdentity()`, `pageIdentity()`, `pageAt()`, `bundleSlugOf()`, `pageAddressOf()`, `PageIdentity`, `PageAddress` |
| `search` | the full-text search with facets of content language, type, status, tier and staleness, "Current only", markers, suggestions; with `anyWord` the pages with any of the words follow those with every word | `search()`, `suggestions()` (optionally of one bundle or several), `readFilter()`, `markersOf()`, `replacementOf()`, `searchDocuments()` (every page with the text the search looks through), `pageHit()` (a page as a hit with its text from an offset, for a ranking that is not the full-text search), `ftsQuery()`, `ftsAnyQuery()`, `Hit`, `SearchFilter`, `SearchOptions`, `SearchMode`, `SearchResult`, `Markers` |
| `graph` | the graph of a bundle and the local graph of a page, the request of a graph from an address | `bundleGraph()`, `localGraph()`, `readGraphRequest()`, `graphFor()`, `GraphOptions`, `GraphRequest`, and everything of `graph-model` |
| `tags` | the tag cloud and the pages of a tag, from the tags in the front matter, over every bundle, one bundle or a set of bundles; null without an index | `tagCloud()`, `pagesWithTag()`, and everything of `tag-model` |
| `type-pages` | the concepts of one type, over every bundle, one bundle or a set of bundles, by title and then bundle, in the shape of a tagged page; the type is compared as written; and the types of the concepts with their counts under the same filter, by name; null without an index | `conceptsOfType()`, `typeCounts()`, `TypeCount` |
| `recent` | the pages by their last change (`generated.at`, or `timestamp` in its place), the latest first, under the filter of the tags, with a limit and `since`; pages without a last change are left out; null without an index | `recentPages()` |
| `tag-model` | the shape of a tag count and of a tagged page, a tag in its normal form (trimmed, lowercase, single spaces), and the step of a tag in a cloud (1 to 5, logarithmic, 3 when every count is equal); imports no module that needs SQLite | `TagCount`, `TaggedPage`, `TagFilter`, `normalizeTag()`, `cloudStep()` |
| `graph-model` | the shape of a graph and the colour slots of its types; imports nothing, so a component in the browser can use it | `GraphData`, `GraphNode`, `GraphEdge`, `GraphType`, `ColourSlot`, `GRAPH_LIMIT`, `TYPE_COLOURS`, `typeSlots()`, `degreesOf()` |
| `view` | what a reading page needs: the files a bundle knows for the resolver, addresses of pages and media, the start page, the table of contents, a page as title and address, the navigation of a page (bundle, trail, previous and next, position), also from a map in place of the outline with a query that every address keeps | `bundleView()`, `pageHref()`, `mediaView()`, `startHref()`, `tableOfContents()`, `pageLink()`, `pageNavigation()`, `treeSequence()`, `treeTrail()`, `BundleView`, `TocSectionView`, `PageLink`, `PageNavigation` |

# How it behaves

- **Configure first.** Until `configureIndex()` was called the index
  counts as absent; `indexConfig()` itself throws then. The configuration and the open
  connection live on `globalThis`, so every bundle of a framework sees the
  same.
- **Swapping the file.** Every access checks whether the file under the
  name is still the one that is open (by its inode); a new file is opened
  anew. On Windows an open file cannot be replaced: call `closeIndex()`
  before renaming.
- **No index, no answer.** While the file is missing or has another
  `SCHEMA_VERSION`, the queries answer `null` or an empty list, and
  `search()` answers `null`.
- **Slugs.** A bundle's slug comes from its directory name. When two
  sources hold the same name, the first in source order keeps it, the
  others get a suffix and the finding `bundle-duplicate`.
- **Time.** Staleness and tier are computed at query time from the stored
  instants and `now`; `search()` and `markersOf()` take `now`.
- **The profile.** A bundle under the OKF Structured Concept Profile
  keeps its declaration (`scpVersion`, `scpLang` of a bundle row), each of
  its concepts the id, the key of the id (RFC 8141), the revision, the
  language (`scp` of a page row, null outside the profile).
  The table `scp_relation` keeps each relation once in the direction of
  the vocabulary. An end that is a page also keeps the key of its own id,
  so that a relation stated about one copy of a concept shows on every
  copy. A page keeps the fingerprint of its text (`scp_text`) for the
  comparison of copies.
- **Extension types.** A page row says what its `type` makes of a concept
  (`extension`: `map`, `skill`, `plugin` or null), in every bundle. The
  table `map_entry` keeps the entries of the maps as a tree.
- **Across bundles and readings.** `buildIndex()` takes the index in use
  as `previous` and carries the revision each bundle shows for an id and
  a language into the table `scp_seen` of the new one. A revision below
  the one before is `scp-revision-decreased` in that index only. The next
  one compares with the lower revision (decision 67).
- **Source of a page.** `readPageSource()` reads the file through
  `bundleRoot()` of the configuration and says whether it changed since the
  index was built.

More in [The index and the search](../concepts/index-and-search.md).

# Tests

`packages/okf-index/test/`: `profile` (the profile of two bundles with the fields of bundle and page, the places of an id by its key, the best place, the relations of a page across bundles and the entries of a map, then copies that differ, translations behind, copies and translations of a page, the identity by id, a revision that went down from index to index, and the copies of the espresso machine in `examples/` without a finding), `tags` (the normal form, the steps, the cloud and the pages of a tag per bundle and across bundles, no index), `recent` (the latest first, the filter, the limit and `since`, no index), `type-pages` (the concepts of a type per bundle and across bundles, a type in other letters or unknown, the counts of the types, no index), `graph` (colour slots, the request, the graph of a bundle and the local graph on the index of the fixtures, no index), `okf-trust` (tiers, staleness, replacements,
the worked example with a fixed clock, on the index of the fixtures) and
`search` (query, weights, diacritics, facets, "Current only", paging,
suggestions, no index). `tests/pipeline.test.tsx` uses the configuration
and the view; `packages/okf-react/test/components.test.tsx` uses
`pageLink()` and `pageNavigation()`.

# Extensions

`buildIndex()` takes the set of the extensions that are on
(`@okfmono/okf/extensions`) and passes it to the reader, with the reader
of the profile of [@okfmono/okf-scp](okf-scp.md). The index keeps
the list under `extensions` in its table `meta`, and `indexExtensions()`
reads it once per open file. An index that does not say has every
extension on.

A page row carries `hazard`, the level, sign, symbol and standard of a
hazard, or null (`PageHazard`, schema 5).

What reads the index follows that list. `extension` of a page row is null
while the extension of its type is off, so `@okfmono/okf-plugins` finds no
skill and no plugin. `bundleMaps()` and `mapByRoute()` find no map. With
`scp` off no row carries a field of the profile, since the reader read none.
