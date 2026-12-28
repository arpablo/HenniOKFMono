---
type: Guide
title: Embeds
description: Text written once and shown on several pages, and the switch between Resolved and Source.
tags: [embeds, extensions]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:20:00Z" }
---

# Write once, show everywhere

Copy the same paragraph into five pages, and sooner or later the five
copies drift apart. An **embed** avoids that. A page takes in the text of
another page of its bundle, so the author writes it once and embeds it
wherever it is needed.

In the file an embed is a link with the title `embed` that stands alone
in its paragraph. The page "Embeds" of the bundle "Extension types of the
OKF Viewer" shows how to write one.

# On the page

The embedded text stands where its link stands, in a frame.

- The first line of the frame says "Embedded from" and names the page the
  text comes from, with a link to it.
- Behind the name stand the badges of that page, such as "Draft", and the
  number of its open comments if you may see comments.
- An embedded [hazard](hazards.md) shows as its box with the signal word.
- A hazard of the embedded page stands before the embedded text, unless the
  page shows it already.

A text in a frame belongs to the page it comes from. A comment on it is
written there, and the search finds it there.

# Resolved or Source

A page with embeds has the switch **Embeds** below its title.

| State | What you see |
| --- | --- |
| Resolved | the embedded texts in their place |
| Source | the links as the author wrote them |

"Resolved" is the default. The viewer remembers your choice in this
browser.

# Where a link stays a link

The viewer sets in only pages of the same bundle, at most three levels
deep, and never a page into itself. Anything else stays a link, and the
findings of the bundle name it.

# Who embeds this page?

**Linked from** in **Page details** lists the pages that embed the page
you are reading, in the group "Embed it". A change to the page shows on
each of them.
