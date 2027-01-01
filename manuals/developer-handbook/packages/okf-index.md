---
type: Reference
title: okf-index
description: The SQLite index with the search, the contents, the tags and the graph of all bundles.
tags: [packages, reference, index, search]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:42:00Z" }
---

`@okfmono/okf-index` puts bundles into one SQLite file and answers
questions about them. Every step from [step 2](../tutorial/step-2-search.md) on
stands on it.

# Modules

| Module | What it gives |
| --- | --- |
| `config` | `configureIndex()` names the file of the index, the files of the bundles and the addresses of pages. |
| `build` | `buildIndex()` writes an index into a new file. You then rename it into place. |
| `read` | `listBundles()`, `getBundle()`, `listPages()` and `getPage()` read the rows. `edgesTo()` gives the pages that link to a page. `closeIndex()` closes the file. |
| `view` | `bundleView()`, `tableOfContents()` and `pageNavigation()` prepare a reading page. `startHref()` is the address of its start. |
| `search` | `search()` finds pages, `suggestions()` completes a title, `readFilter()` reads the filters from an address. |
| `tags` | `tagCloud()` counts the tags, `pagesWithTag()` lists the pages of one. |
| `type-pages` | `typeCounts()` counts the types, `conceptsOfType()` lists the pages of one. |
| `findings` | `bundleFindings()` gives the findings of a bundle as they are now, `countPageFindings()` their number on a page. |
| `rule-pages` | `rulesFor()` gives the rules that count for a bundle, its own and the shared ones, `statedRules()` every rule, `ownFindings()` what they find. `configureRules()` names the bundle with the shared rules. With `unseen` they also count for a reader whose lists leave that bundle out |
| `vocabulary` | `configureVocabulary()` names the bundle whose definitions count for all. `vocabulary()` answers what a type or a tag means and which name an alias stands for, `vocabularyReport()` what is not unified yet. |
| `recent` | `recentPages()` lists the pages that changed last. |
| `graph` | `bundleGraph()` gives the links of a bundle as a graph, `localGraph()` the surroundings of one page. |
| `maps` | `bundleMaps()` lists the maps of a bundle, `mapTree()` gives one as a tree. |
| `index-map` | `indexTree()` gives what an `index.md` lists, with every index below it, as a tree of the same form. |
| `hazards` | `pageHazards()` gives the safety messages that belong to a page. |
| `profile` | `pageRelations()` and `conceptCopies()` answer for bundles with the Structured Concept Profile. |
| `scope` | `configureScope()` limits which bundles a reader sees. |

# Good to know

Until `configureIndex()` ran, there is no index and the functions answer as
if it were empty. A page that shows nothing often lacks this call.
