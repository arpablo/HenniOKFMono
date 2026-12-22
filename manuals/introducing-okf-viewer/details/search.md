---
type: Guide
title: Searching
description: How the search of the OKF Viewer finds pages, from the suggestions while you type to the choice of folders and bundles, the filters and the search with whole questions.
tags: [search, filters, scope]
generated: { by: claude-code/2.1.353, at: "2026-12-22T15:00:00Z" }
---

# The search field

The magnifier in the header opens the search. While you type, it suggests
page titles. Enter opens the search page with every hit.

The search looks in the title, the description, the tags and the text of
every page. Words are found by their beginning, so `clean` also finds
"cleaning". A phrase in quotes is found as a whole.

![The search page with its hits and the button Filter](../images/search-results.png)

# Whole questions

You can type a whole question too. When too few pages contain every word,
pages that contain some of the words follow, and a line above the hits
says so. Filler words such as "how" or "the" do not count. Why this
matters most for AI agents is told in the
[fourth part of the series](../agents-and-search.md).

A mistyped word is no dead end either. When no page contains it, the search
takes the closest word that a page does contain and says so above the hits.

# Where it looks

Under the field stands **Search in**. On a page of a bundle that bundle is
chosen at first, in a folder that folder. **Choose** opens a list of
folders and bundles, and you can tick as many as you like. Each bundle in
the list shows how many hits it has.

![The list under Search in, with folders and bundles](../images/search-scope.png)

# Filters

The button **Filter** narrows the hits by type, status, trust tier and
review date. **Current only** leaves out deprecated pages and shows their
replacement instead.

When nothing is found, the page offers to search more widely, in all
bundles or without filters, and shows how many hits that would bring.

Back to [part 2](../a-library-of-bundles.md).
