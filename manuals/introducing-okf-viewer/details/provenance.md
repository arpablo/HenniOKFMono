---
type: Guide
title: Provenance and trust
description: How the OKF Viewer reads who wrote a page, who checked it and what it is based on, and turns that into a badge you can see at a glance.
tags: [provenance, trust, lifecycle, okf-0.2]
generated: { by: claude-code/2.1.353, at: "2026-12-19T12:00:00Z" }
---

# Three questions about a page

Since version 0.2, a page in OKF can answer three questions in its front
matter. They are the reason the OKF Viewer exists, as the
[first article](../from-obsidian-to-a-viewer.md) tells.

| Field | Question | Shape |
| --- | --- | --- |
| `generated` | Who or what wrote the current text, and when? | one entry with `by` and `at` |
| `verified` | Who checked it, and when? | a list of such entries |
| `sources` | What is it based on? | a list of records, each with `resource`, and often `id`, `title` and a date |

An actor is written with a prefix. `human:` stands for a person,
`team:` for a group and `process:` for an automated check. A tool or
an agent writes its name and version, such as `claude-code/2.1.353`.

# The badge

From these fields the viewer computes the
[trust tier](../glossary.md#trust-tier) and shows it as a badge below the
description.

| Badge | Meaning |
| --- | --- |
| Human-reviewed | a person checked the page after its last change |
| Machine-confirmed | a team or a process checked it after its last change, no person |
| Unverified | nobody checked it after its last change |

![The badge Unverified below the description of a page](../images/badges.png)

A check counts only if it is not older than the last change. Rewrite a
page after its review, and it is unverified again until someone looks.
Older checks stay in the history.

A click on the badge opens the provenance in **Page details**. You see
who wrote the page, every check with its date, and every source as a link.
A footnote in the text that names a source opens the panel at that source.

![The provenance of a page, with its sources, the agent that wrote it and the person who checked it](../images/trust-provenance.png)

# Life of a page

| Mark | Meaning |
| --- | --- |
| Draft | the page is not final |
| Deprecated | the page is kept for history and links to its replacement |
| Due for review | its review date has passed, which never means it is wrong |

![A deprecated metric with the banner that leads to its replacement](../images/deprecated-page.png)

These marks advise. The viewer never hides a page because of them.

# Nothing is refused

A page without provenance is a good page that simply does not say. A
bundle in which no page has these fields shows no badges at all. And
whatever in a bundle does not follow OKF becomes a
[finding](../glossary.md#finding), never a reason to refuse the bundle.

Back to the [first article](../from-obsidian-to-a-viewer.md).
