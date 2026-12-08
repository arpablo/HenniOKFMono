---
type: Concept
title: Trust and lifecycle
description: What the badges and banners on a page mean and where they come from.
tags: [manual, guests, trust, lifecycle]
generated: { by: claude-code/2.1.337, at: "2026-12-08T06:20:00Z" }
---

# Trust

A page can say who made it (`generated`) and who checked it
(`verified`). From that the viewer computes a **trust tier** and shows
it as a badge below the title:

![The badge below the title](../images/badges.png)

| Badge | Meaning |
| --- | --- |
| Human-reviewed | a person (`human:...`) verified the page after its last change |
| Machine-confirmed | an automated check or a group (`process:...`, `team:...`) verified it after its last change, no person |
| Unverified | nobody verified it after its last change |

A click on the badge shows the provenance: who generated the page and
when, every verification, and those from before the last change. Below
the text, **Sources** lists what the page is based on.

A bundle in which no page has `generated` or `verified` shows no
badges at all.

# Lifecycle

| Mark | Meaning |
| --- | --- |
| Draft | `status: draft`; not final |
| Deprecated | `status: deprecated`; a banner says the page is kept for links and history, and leads to the replacement (`superseded_by`) if there is one |
| Due for review | the date `stale_after` has passed; it never means "wrong" |

![A deprecated page with its banner](../images/deprecated-page.png)

> [!IMPORTANT]
> These marks are advice to the reader. The viewer never
> hides a page because of them.

The rules are those of OKF 0.3, `https://okf.md`.
