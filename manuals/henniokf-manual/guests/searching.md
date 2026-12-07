---
type: Guide
title: Searching
description: The search field with its suggestions, the search page, its filters and "Current only".
tags: [manual, guests, search]
generated: { by: claude-code/2.1.337, at: "2026-12-08T20:00:00Z" }
---

# The search field

The **magnifier** in the header opens a large field below the header.
While you type, it suggests up to eight page titles; the arrow keys
choose one, Enter opens it, or the search page when nothing is chosen,
and Escape closes the field. On a page of a bundle the box **Search only
this bundle** is ticked at first; untick it to search everywhere.

# The search page

The search finds words in the title, the description, the tags and the
text of every page. Words are found by their beginning, so `clean`
finds "cleaning"; quote a phrase to find it as a whole.

The filters narrow the hits:

| Filter | Values |
| --- | --- |
| Bundle | every bundle with hits |
| Type | the type of the page, such as Guide |
| Status | Stable, Draft, Deprecated, Unknown status |
| Trust | Human-reviewed, Machine-confirmed, Unverified |
| Review | Due for review, Not due |

**Current only** leaves out deprecated pages and pages with an unknown
status, and shows the replacement of a deprecated page instead. Drafts
stay.

The results come in pages; **Previous** and **Next** turn them.

> **Tip:** the search field of a folder page searches only the bundles of
> that folder and its subfolders.
