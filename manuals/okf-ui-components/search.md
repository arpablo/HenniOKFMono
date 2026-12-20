---
type: Reference
title: Search
description: "The components of the search. The search field of the header with its suggestions, the choice of the folders and bundles to search, and the parts of the search page from the count to the paging."
tags: [components, search, reference]
generated: { by: claude-code/2.1.353, at: "2026-12-20T15:00:00Z" }
---

# The search field

**`SearchField`** (`search-field.tsx`, client) is the search of a header.
The magnifier opens a panel below the header with a field. While the
reader types, it suggests up to eight titles from the address `suggest`.
It is a combobox. The arrow keys choose, Enter opens the chosen suggestion
or else the search page, and Escape closes the panel and gives the focus
back to the magnifier.

| Prop | What it is |
| --- | --- |
| `action` | the search page, such as `/search` |
| `suggest` | the address of the suggestions, answering `{ suggestions: SearchSuggestion[] }` |
| `title` | the name of the magnifier |
| `label`, `placeholder` | the accessible name and the placeholder of the field |
| `scope` | the choice of folders and bundles, with `options` and `initial`, or null |
| `t` | `Pick<OkfLabels, "search">` |

The viewer wraps it in `HeaderSearch`, which chooses the open bundle or
folder at first ([Components of the viewer](viewer-components.md)).

# Where to search

**`ScopePicker`** (`search-scope.tsx`, client) chooses any number of
folders and bundles. None chosen means every bundle. The chosen ones stand
as chips with a cross. "Choose" opens a list of the folders, indented by
level, and of the bundles, each with a box.

| Prop | What it is |
| --- | --- |
| `options` | the folders and bundles to choose from, `ScopeOptions` |
| `value` | the current choice, `ScopeChoice` |
| `onChange` | called with every new choice |
| `counts` | the hits per bundle, shown beside the bundle |
| `inputs` | hidden fields `folder` and `bundle`. A change then sends the form. |
| `locale`, `t` | language and labels |

`scopeQuery()` turns a choice into `folder=a&bundle=b`. `NO_SCOPE` is the
empty choice.

# The search page

The parts of the search page come from `search-results.tsx`. They render
on the server and take the `SearchResult` of `@okfmono/okf-index` and
functions `href` for the addresses. The state of a search stays in the
address.

| Component | What it shows | Main props |
| --- | --- | --- |
| `ResultCount` | how many hits, which of them the page shows and where the search looked | `q`, `total`, `from`, `to`, `where`, `filtered`, `t` |
| `ActiveFilters` | the filters that are set, as chips, each a link to the search without it | `filter`, `href`, `t` |
| `SearchFacets` | the facets type, status, trust, review and "Current only", behind the button "Filter" | `result`, `filter`, `open`, `applyAction`, `t` |
| `BundleFilter` | one link per bundle with the number of its hits, and "All" | `result`, `active`, `href`, `t` |
| `SearchHits` | the hits with title, language, bundle, markers, excerpt and the place in the outline | `hits`, `t`, `shortTitles` |
| `Excerpt` | the excerpt of a hit with the matches marked | `segments` |
| `WiderSearch` | what to try when nothing was found, such as every bundle or no filters, each with its count | `ways`, `t` |
| `Paging` | previous and next page of the results | `page`, `pages`, `href`, `t` |

`SearchFacets` is an element `details`, so it opens without JavaScript.
