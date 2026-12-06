---
type: Concept
title: The index and the search
description: The tables of the SQLite index, how it is built and swapped, the full-text search with its weights and facets, "Current only", and one hit per information object.
tags: [index, sqlite, search, fts5, facets]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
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
| `bundle_link` | links `okf-bundle:` to other bundles, resolved once all bundles are known |
| `finding` | the findings |
| `search` | the FTS5 table: one document per page |

`SCHEMA_VERSION` changes with every change of the tables; an index with
another version counts as absent until it is built anew.

# The search

FTS5 with `unicode61 remove_diacritics 2`: "Ubersicht" finds "Übersicht".
Every term is a prefix (`ftsQuery()`), terms are joined with AND. The
columns weigh title 10, location 5, tags 5, text 1 (bm25). The text of a
page is its visible text: neither markup nor the content of code blocks
is searched. The
excerpt comes as segments with the match marked, never as HTML.

| Facet | Values |
| --- | --- |
| bundle, bundles | one slug, or a set (for example the bundles of a folder) |
| type | the `type` of a concept |
| status | `stable`, `draft`, `deprecated`, `unknown` |
| tier | `unverified`, `machine-confirmed`, `human-reviewed` |
| stale | `yes`, `no`, `malformed` |

A facet of type, status, tier or staleness keeps only concepts. Tier and
staleness are computed at query time with `now`. **"Current only"** drops
deprecated pages and those with an unknown status, and puts the
replacement of a deprecated hit in its place (`replacementFor`).

`suggestions()` answers from titles only, at most eight. `readFilter()`
reads the facets of an address; an unknown value counts as not set.

# One hit per information object

In a knowledge base bundle one information object can lie in several
files: variants that differ only in a link. Files of one bundle with the
same `x-henni-id` in their front matter give one hit; the others stand in
its `variants`. Two objects with the same title stay two hits.
