---
type: Guide
title: Searching
description: How the search of the OKF Viewer finds pages - the field with its suggestions, the choice of folders and bundles under "Search in", the filters, "Current only" and what happens when nothing is found.
tags: [search, filters, scope]
generated: { by: claude-code/2.1.339, at: "2026-12-15T06:30:00Z" }
---

# The search field

The magnifier in the header opens a large field below the header. While
you type, it suggests up to eight page titles. The arrow keys choose
one and Enter opens it. Without a choice, Enter opens the search page.

![The search field below the header with three suggestions, and the open bundle chosen under "Search in"](../images/search-field.png)

The search looks in the title, the description, the tags and the text of
every page. Words are found by their beginning, so `clean` finds
"cleaning". A phrase in quotes is found as a whole.

# Where a search looks

Under the field stands **Search in**. With nothing chosen, the search
looks in all bundles. On a page of a bundle that bundle is chosen at
first, on the page of a folder that folder. The cross on its chip takes
it away.

**Choose** opens a list of the folders and bundles. Tick as many as you
like. A folder counts with all its subfolders, and several folders and
bundles are searched together. On the search page, each bundle in the
list carries the number of its hits, so you see where a word stands
before you choose.

![The list under "Search in": three folders and the bundles, with the number of hits beside two of them](../images/search-scope.png)

# Filters

The filters stand behind the button **Filter**:

| Filter | Values |
| --- | --- |
| Type | the type of the page, such as Guide |
| Status | Stable, Draft, Deprecated, Unknown status |
| Trust | Human-reviewed, Machine-confirmed, Unverified |
| Review | Due for review, Not due |

Every filter that is set stands as a chip beside the button **Filter**,
and its cross removes it. **Current only** leaves out deprecated pages and
pages with an unknown status, and shows the replacement of a deprecated
page instead. Drafts stay.

![The search page for "margin": Search in all bundles, eleven results, the button Filter, and hits with their path and the badge Human-reviewed](../images/search-results.png)

# When nothing is found

When a search finds nothing, the page offers to look more widely with the
same words: in all bundles when you chose folders or bundles, without
filters when filters are set. Each offer shows how many hits it would
bring, and only an offer that finds something is shown.

The address of the search page holds every choice, so a link to it keeps
the scope and the filters.

Back to the [article](../article.md).
