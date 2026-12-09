---
type: Guide
title: Trust and provenance
description: How the OKF Viewer computes the trust tier of a page from its provenance, what the badges, the lifecycle marks and the review date mean, and why no mark ever hides a page.
tags: [trust, provenance, lifecycle]
generated: { by: claude-code/2.1.339, at: "2026-12-09T06:15:00Z" }
---

# Generated and verified

A page in OKF can say who made it and who checked it. The field
`generated` names who or what made the current content and when it last
changed in a meaningful way. The field `verified` lists the checks, each
with who and when. An actor is written with a scheme: `human:` for a
person, `team:` for a group, `process:` for an automated check.

# The trust tier

From these fields the OKF Viewer computes the [trust tier](../glossary.md#trust-tier)
and shows it as a badge below the title:

| Badge | Meaning |
| --- | --- |
| Human-reviewed | a person verified the page after its last change |
| Machine-confirmed | a team or a process verified it after its last change, no person |
| Unverified | nobody verified it after its last change |

![The badge Unverified below the title "Descaling", beside the button About the page](../images/badges.png)

A check counts only if it is not older than the last change. Older
checks stay in the history, marked as before the last change. A click on
the badge opens the [provenance](../glossary.md#provenance) in the page
panel: who generated the page and when, and every verification.

A bundle in which no page has `generated` or `verified` shows no badges
at all. A page without these fields is a good page; it simply does not
say.

# Sources

The field `sources` lists what a page is based on. The OKF Viewer shows them
under Details in the page panel. A footnote in the text that carries the
label of a source opens the panel at that source.

# The lifecycle

| Mark | Meaning |
| --- | --- |
| Draft | `status: draft`; not final |
| Deprecated | `status: deprecated`; a banner says the page is kept for links and history and leads to its replacement, `superseded_by`, if there is one |
| Due for review | the date `stale_after` has passed; it never means "wrong" |

![A deprecated metric with its banner: kept for links and history, replaced by Gross Margin](../images/deprecated-page.png)

These marks are advice to the reader. The OKF Viewer never hides a page because
of them. The search can leave deprecated pages out with **Current only**
and show their replacement instead.

# Findings instead of refusals

The OKF Viewer never refuses a bundle. Whatever in a bundle does not follow
OKF, such as a missing `index.md` or a link that leads nowhere, becomes
a [finding](../glossary.md#finding). The **i** in the header leads to
the page about the viewer, which lists the bundles with their
conformance, the sources, the folders and every finding.

![The page about the viewer with the bundles and their conformance](../images/about.png)

Back to the [article](../article.md).
