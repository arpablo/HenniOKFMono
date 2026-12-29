---
type: Guide
title: Searching
description: The search field, where a search looks, whole questions, mistyped words, the filters and what happens when nothing is found.
tags: [search, filters, scope]
generated: { by: claude-code/2.1.358, at: "2026-12-29T15:00:00Z" }
---

# Just start typing

The **magnifier** in the header opens a large search field. While you
type, it suggests up to eight page titles. The arrow keys choose one and
Enter opens it. Without a choice, Enter opens the search page. Escape
closes the field.

![The search field below the header with its suggestions](../images/search-field.png)

The search looks in the title, the description, the tags and the text of
every page. Words are found by their beginning, so `clean` finds
"cleaning". Put a phrase in quotes to find it as a whole.

# Ask a whole question

You do not have to think in keywords. Type "How do I clean the shade?"
and see what happens. The pages that contain every word come first. When
there are few of them, pages that contain some of the words follow, and a
line above the hits says so. Small words like "how" and "the" do not count.

Where the admin has switched on the [semantic search](../running/semantic-search.md),
up to ten pages close in meaning follow as well, also in another language.
Search for "limescale", and the page about descaling can turn up. The line
above the hits says that too.

# Mistyped a word?

When no page holds a word of yours, the search takes the closest word that
a page does hold. Swap two letters of "descaling", and you still get its
pages. A line above the hits names both words. The first letter must be right, and a word
needs at least four letters. A phrase in quotes is never changed.

# Choose where to look

Under the field stands **Search in**. With nothing chosen, the search
covers every bundle. On a page of a bundle that bundle is chosen at first,
in a folder that folder. The cross on a chip takes it away.

**Choose** opens a list of folders and bundles. Tick as many as you like.
A folder counts with all its subfolders. **All bundles** clears the
choice, **Done** closes the list.

![The list of folders and bundles, with the number of hits beside each bundle](../images/search-scope.png)

On the search page each bundle in this list shows its number of hits, so
you see where a word stands before you choose.

# Reading the hits

![The search page with Search in, the button Filter and the first hits](../images/search-results.png)

A line above the hits says how many there are and where, such as "12
results in Knowledge". Each hit starts with the title of its page. Below
it you see the language, the bundle and the trust tier, then up to three
lines of text around your words. **Place and type** opens the chapter,
the type and the path of the page. The results come in pages, with
**Previous** and **Next**.

# Filters

The button **Filter** narrows the hits.

| Filter | Values |
| --- | --- |
| Type | the type of the page, such as Guide |
| Status | Stable, Draft, Deprecated, Unknown status |
| Trust | Human-reviewed, Machine-confirmed, Unverified |
| Review | Due for review, Not due |

**Current only** leaves out deprecated pages and pages with an unknown
status, and shows the replacement of a deprecated page instead. Drafts
stay. A type or a tag with [other names](exploring.md#what-a-type-or-a-tag-means)
stands in the filters once. Every filter that is set shows as a chip, and its cross removes it.

# When nothing is found

The page offers to look more widely with the same words, also when only
pages close in meaning are left. **Search all
bundles** when you chose folders or bundles, **Search without filters**
when filters are set, each with the number of hits it would bring. Only a
way that finds something is offered.

> [!TIP]
> The address of the search page holds your choices. Send the link to a
> colleague, and they see the same scope and filters.
