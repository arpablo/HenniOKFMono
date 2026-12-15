---
type: Guide
title: Search
description: The search field with its suggestions, where a search looks, the search page with its hits, filters and "Current only", and the semantic search for agents.
tags: [publishing, features, search]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What the search reads

The search reads four parts of every page: the `title`, the
`description`, the `tags` and the text. It needs nothing from you beyond
these. Its index is built anew within a minute after a source changes.

Words are found by their beginning, so `clean` finds "cleaning". A phrase
in quotes is found as a whole. A reader can also type a whole question,
such as "How do I clean the shade?". The pages that hold every word come
first. When they are few, pages that hold some of the words follow, and a
line above the hits says so. Small words such as "how" and "the" do not
count there.

# The search field

The magnifier in the header opens a large field below the header. While
the reader types, it suggests up to eight page titles. The arrow keys
choose one, Enter opens it, or the search page when nothing is chosen,
and Escape closes the field.

![The search field with suggestions](../images/search-field.png)

The start page and every folder page carry a search field of their own.

# Where a search looks

Below the field stands **Search in**. With nothing chosen, the search
looks in all bundles. On a page of a bundle that bundle is chosen at
first, on a folder page that folder. **Choose** opens a list of every
folder and bundle with the number of hits beside each bundle. A reader
ticks as many as they like, and a folder counts with its subfolders.

![The list of folders and bundles, with the number of hits](../images/search-scope.png)

The address of the search page holds the query, the choice and the
filters. A link to it shows the same hits to someone else.

# The search page

Each hit starts with the title of its page. The line below names the
language of the page, its bundle and its trust tier, so that two pages
with the same title in two manuals can be told apart. Then come up to
three lines of the text around the words. **Place and type** opens the
chapter, the type and the address of the page.

![The search page with its hits](../images/search-results.png)

The button **Filter** opens the filters.

| Filter | Values |
| --- | --- |
| Type | the types of your pages, such as Guide |
| Status | Stable, Draft, Deprecated, Unknown status |
| Trust | Human-reviewed, Machine-confirmed, Unverified |
| Review | Due for review, Not due |

**Current only** leaves out deprecated pages and pages with an unknown
status, and shows the successor of a deprecated page in its place.
Drafts stay. Each filter that is set stands as a chip with a cross.

When a search finds nothing, the page offers to look more widely with
the same words, **Search all bundles** or **Search without filters**,
each with the number of hits it would bring.

# What you control

- Good titles and descriptions make good hits, because they are what a
  reader sees first.
- Tags are searched, so a synonym in the tags helps readers who use
  another word.
- `type`, `status`, `verified` and `stale_after` feed the filters. A
  bundle without them offers fewer ways to narrow a search.
- Folders define the scopes that readers can choose.

# The semantic search for agents

With `OKF_EMBEDDING_MODEL=multilingual-e5-small` the viewer computes
vectors for every page on its own server. The tool `search` of the MCP
server then mixes in pages close in meaning, also across languages, and
says so in its answer with `mode: hybrid`. The model is fetched once,
about 135 MB, and needs no outside service. The page **Settings** shows
how many pages are ready. The search of the web pages stays a search by
words. Stemming of words is not built yet.
