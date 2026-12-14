---
type: Concept
title: The index and the search
description: The tables of the SQLite index, how it is built and swapped, the full-text search with its weights and facets, and "Current only".
tags: [index, sqlite, search, fts5, facets]
generated: { by: claude-code/2.1.345, at: "2026-12-14T10:30:00Z" }
---

# The index

One SQLite file, built by `buildIndex()` from the bundles an application
names, read by every query of `@okfmono/okf-index/read`. It holds what the
reader found; the content of a page and the media are read from the
bundle when needed. The tables (`SCHEMA` in `schema.ts`):

| Table | Holds |
| --- | --- |
| `meta` | the schema version and the commit of the application that built it |
| `bundle` | one row per bundle: slug, source, location, title, version, license, cover, counts, findings per severity, the root front matter |
| `page` | one row per page: kind, title, type, description, the normalized metadata as JSON, citations, fingerprint |
| `edge` | links and path fields from a concept to a concept |
| `page_link` | every link between two pages of a bundle, once per pair |
| `node` | the outline, in order |
| `media` | the served files with type, size, width, height and version |
| `finding` | the findings |
| `search` | the FTS5 table: one document per page |

`SCHEMA_VERSION` changes with every change of the tables; an index with
another version counts as absent until it is built anew.

# The search

FTS5 with `unicode61 remove_diacritics 2`: "Ubersicht" finds "Übersicht".
Every word is a prefix, words quoted together are a phrase, and a page
must hold every term (`ftsQuery()`). A caller that takes whole questions
passes `anyWord`: the MCP tool `search`, the search page and `/api/search`
of the viewer. When fewer pages hold every term than its limit, the pages
that hold any of the terms follow them (`ftsAnyQuery()`, without the stop
words of English and German), and the result says so with the mode
`any-word` in place of `all-words`. The limit decides and not the offset,
so every page of a result is of one mode. The suggestions keep to every
term. The
columns weigh title 10, location 5, tags 5, text 1 (bm25). The text of a
page is its visible text: neither markup nor the content of code blocks
is searched. The
excerpt comes as segments with the match marked, never as HTML.

Beside the full-text search an application may rank by meaning with
[@okfmono/okf-embeddings](../packages/okf-embeddings.md). `searchDocuments()`
gives it the text of every page, `indexStamp()` names the index its vectors
match, and `pageHit()` turns a page it found into a hit. The MCP tool
`search` joins the two rankings by reciprocal rank fusion. The search page
of a reader uses the full-text search alone.

| Facet | Values |
| --- | --- |
| bundle, bundles | one slug, or a set (for example the bundles of a folder) |
| language | the content language of a page under the profile (`scp.lang`), or `unknown` where a page records none |
| type | the `type` of a concept |
| status | `stable`, `draft`, `deprecated`, `unknown` |
| tier | `unverified`, `machine-confirmed`, `human-reviewed` |
| stale | `yes`, `no`, `malformed` |

The facet of language counts every page, and a hit carries its language (`Hit.language`). The language of the interface never filters the hits.
A facet of type, status, tier or staleness keeps only concepts. Tier and
staleness are computed at query time with `now`. **"Current only"** drops
deprecated pages and those with an unknown status, and puts the
replacement of a deprecated hit in its place (`replacementFor`).

A set of bundles (`SearchFilter.bundles`, such as the folders and bundles
a search is limited to) limits the hits, not the counts per bundle
(`SearchResult.bundles`): they show where the query finds pages in every
bundle, so that a choice can be made before it is made.

`suggestions()` answers from titles only, at most eight, optionally of one
bundle or several. `readFilter()` reads the facets of an address; an
unknown value counts as not set.
