---
type: Guide
title: Searching
description: The search field with its suggestions, where a search looks - folders and bundles -, the search page, its filters and "Current only".
tags: [manual, guests, search]
generated: { by: claude-code/2.1.337, at: "2026-12-15T06:30:00Z" }
---

# The search field

The **magnifier** in the header opens a large field below the header.
While you type, it suggests up to eight page titles; the arrow keys
choose one, Enter opens it, or the search page when nothing is chosen,
and Escape closes the field.

![The search field below the header, with three suggestions and the bundle that is open under "Search in"](../images/search-field.png)

# Where a search looks

Under the field stands **Search in**. With nothing chosen, the search
looks in **all bundles**. On a page of a bundle that bundle is chosen at
first, on the page of a folder that folder; the cross on its chip takes
it away.

**Choose** opens a list of the folders and the bundles. Tick as many as
you like: a folder counts with all its subfolders, and a search in
several folders and bundles looks in all of them together. **All
bundles** clears the choice, **Done** closes the list. The suggestions
and the search page keep to the choice.

![The list of folders and bundles, with the number of hits beside each bundle](../images/search-scope.png)

# The search page

The search finds words in the title, the description, the tags and the
text of every page. Words are found by their beginning, so `clean`
finds "cleaning"; quote a phrase to find it as a whole.

You can type a whole question, such as "How do I clean the shade?". The
pages that hold every word come first. When they are few, the pages that
hold some of the words follow, and a line above the hits says so. Small
words such as "how" and "the" do not count there.

![The search page with the field, "Search in", the filters and the first hits](../images/search-results.png)

The search page shows the same **Search in** as the field. Each bundle
in its list carries the number of its hits, so you see where a word
stands before you choose, and a change searches again at once. Below
it stand the button **Filter** and the filters that are set, and then a
line that says how many hits there are and where they were found, such
as "12 results in Knowledge".

A hit starts with the title of its page. The line below names the
language of the page, its bundle and its trust tier, so you can tell
apart pages with the same title from several manuals. Then come up to
three lines of the text around the words you searched. **Place and
type** opens the chapter, the type and the path of the page. It stands
open where two hits differ in nothing else.

![A search in the folder Knowledge](../images/search-in-folder.png)

The filters narrow the hits further. They stand behind the button
**Filter**, which says how many are set; **Apply** searches with them.

| Filter | Values |
| --- | --- |
| Type | the type of the page, such as Guide |
| Status | Stable, Draft, Deprecated, Unknown status |
| Trust | Human-reviewed, Machine-confirmed, Unverified |
| Review | Due for review, Not due |

**Current only** leaves out deprecated pages and pages with an unknown
status, and shows the replacement of a deprecated page instead. Drafts
stay.

Every filter that is set stands as a chip below the count; its cross
removes it and searches again, **Remove all filters** removes them all.

When a search finds nothing, the page offers to look more widely with
the same words: **Search all bundles** when you chose folders or
bundles, **Search without filters** when filters are set, each with the
number of hits it would bring. Only a way that finds something is
offered.

The results come in pages; **Previous** and **Next** turn them.

> [!TIP]
> The search field of a folder page searches only the bundles of
> that folder and its subfolders. The address of the search page holds
> the choice, so a link to it keeps it too.
