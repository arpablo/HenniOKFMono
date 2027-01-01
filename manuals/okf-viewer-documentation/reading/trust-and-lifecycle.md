---
type: Guide
title: Trust and lifecycle
description: What the badges Human-reviewed, Machine-confirmed and Unverified mean, the marks Draft, Deprecated and Due for review, and the notice about a changed source.
tags: [trust, provenance, lifecycle]
generated: { by: claude-code/2.1.358, at: "2027-01-01T13:09:00Z" }
---

# Can I trust this page?

That is the question the OKF Viewer wants to answer at a glance. A page
can say who made it (`generated`) and who checked it (`verified`). From
that the viewer computes a **trust tier** and shows it as a badge below
the description.

![The badge Unverified below the description of a page](../images/badges.png)

| Badge | Meaning |
| --- | --- |
| Human-reviewed | a person (`human:...`) checked the page after its last change |
| Machine-confirmed | a group or an automated check (`team:...`, `process:...`) checked it after its last change, no person |
| Unverified | nobody checked it after its last change |

The words "after its last change" matter. Rewrite a page after its review,
and it is unverified again until someone looks at the new text.

A click on the badge shows the provenance in **Page details**. Who wrote
the page and when, every check, and the checks from before the last
change. **Sources** lists what the page is based on.

A bundle in which no page has `generated` or `verified` shows no badges
at all.

# When a source has changed

A page can be based on other pages of its bundle, which it names under
`sources`. When such a source changes after the page was checked, a notice
above the text says **Source changed since the check**, with a link to the
source and the date. **Sources** in Page details marks the same source.

The page may still be right. Its check does not cover the change, so
compare the two. The badge stays as it is, because OKF computes the trust
tier from the page alone. A new check of the page removes the notice.

The viewer compares the `generated.at` of the source with the check of the
page. On a human-reviewed page the latest check by a person counts, also
when an automated check ran later. The notice is missing when the source
has no `generated.at`, and for sources outside the bundle.

# Where a page stands in its life

| Mark | Meaning |
| --- | --- |
| Draft | `status: draft`, the page is not final |
| Deprecated | `status: deprecated`, a banner says the page is kept for links and history, and leads to its replacement (`superseded_by`) if there is one |
| Due for review | the date `stale_after` has passed, which never means "wrong" |

![A deprecated page with its banner and the link to its replacement](../images/deprecated-page.png)

> [!IMPORTANT]
> These marks advise. The viewer never hides a page because of them.

The rules are those of OKF 0.3 at https://okf.md.
