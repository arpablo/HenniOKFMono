---
type: Concept
title: Embedded texts
description: How the viewer shows a text that a page takes in from another page, in a frame or as the box of a hazard, and how you switch to the links instead.
tags: [manual, guests, embeds]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What an embed is

A page can take in the text of another page of its bundle. The author
writes that text once and embeds it wherever it is needed. A safety
message that belongs to several steps is the usual case.

In the file an embed is a link with the title `embed` that stands alone
in its paragraph. The page "Embeds" of the bundle "Extension types of the
OKF Viewer" describes how to write one.

# On the page

The embedded text stands where its link stands, in a frame.

* The first line of the frame says "Embedded from" and names the page
  the text comes from. The name leads to that page.
* Behind the name stand the badges of that page, such as "Draft", its
  revision in a bundle with concept ids, and the number of its open
  comments if you may see comments.
* An embedded [hazard](hazards.md) stands as its box with the signal
  word. The page then does not show it a second time above its text.

A text in a frame belongs to the page it comes from. A comment on it is
written there, and the search finds it there.

# Resolved or Source

A page with embeds has the switch **Embeds** below its title.

| State | What you see |
| --- | --- |
| Resolved | the embedded texts in their place |
| Source | the links as the author wrote them |

"Resolved" is the state until you choose. The viewer remembers your
choice in this browser for every page.

# Where a link stays

Some embeds stay links in both states. The viewer sets in only pages of
the same bundle, at most three levels deep, and never a page into
itself. The findings of the bundle name each such link.

# Seeing who embeds a page

The panel of a page lists under "Linked from" the pages that embed it,
in the group "Embed it". A change to the page shows on each of them.
