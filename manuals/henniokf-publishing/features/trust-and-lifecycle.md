---
type: Guide
title: Trust and lifecycle
description: The trust badges, the provenance behind them, the marks Draft, Deprecated and Due for review, and how to write front matter that earns them.
tags: [publishing, features, trust, lifecycle, provenance]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# Why it matters to a publisher

OKF lets a page say who wrote it, who checked it and whether it is still
current. The viewer turns these fields into marks a reader understands
without knowing OKF. A reader who sees "Human-reviewed" on one page and
"Unverified" on another knows what to rely on. The marks are advice. The
viewer never hides or refuses a page because of them.

# The trust tier

The viewer computes one of three tiers for every page, from `generated`
and `verified`.

| Badge | When |
| --- | --- |
| Human-reviewed | a verification by a person, `human:<name>`, that is not older than the last change |
| Machine-confirmed | current verifications only by others, such as `process:`, `team:` or a tool |
| Unverified | no verification that is current |

![The badge below the title](../images/badges.png)

"The last change" is the time `at` in `generated`. A verification older
than that time counts as "before the last change". It stays in the
history but gives no tier. So a reviewed page that is changed falls back
to Unverified until someone checks it again, which is exactly what a
reader should know.

```yaml
generated: { by: "process:assistant", at: "2026-12-10T09:00:00Z" }
verified:
  - { by: "human:anna", at: "2026-12-11T14:00:00Z" }
```

This page is Human-reviewed. Change the text and move `generated.at`
forward, and it is Unverified again until Anna verifies anew.

A bundle in which no page has `generated` or `verified` shows no trust
badges at all, so a bundle that does not use trust does not look
untrusted.

# The provenance

A click on the badge opens the panel of the page at its provenance:
who generated the page and when, every verification with its actor and
time, and those from before the last change. Below the text, **Sources**
lists the entries of `sources` with their title and resource. A footnote
whose label is the `id` of a source opens it in the panel.

```yaml
sources:
  - id: manual-2024
    title: Operating manual of the machine, edition 2024
    resource: https://example.org/manual-2024.pdf
```

# The lifecycle

| Mark | From | What the reader sees |
| --- | --- | --- |
| Draft | `status: draft` | a badge "Draft" beside the title |
| Deprecated | `status: deprecated` | a banner that the page is kept for links and history, with a link to its successor from `superseded_by` |
| Due for review | the date `stale_after` has passed | a notice that the page is due for review. It never means "wrong" |

![A deprecated page with its banner](../images/deprecated-page.png)

A missing `status` counts as stable. A deprecated page stays in the
search, but **Current only** in the search shows its successor in its
place. A chain of successors is followed to the newest page.

# Good practice for publishers

- Mark what an assistant wrote with `process:` or the name of the tool,
  and let a person add `verified` after reading it.
- Move `generated.at` forward when the meaning of a page changes, not
  for a typo.
- Deprecate instead of deleting. Links that others shared keep working
  and lead to the successor.
- Set `stale_after` on pages that age, such as prices or versions, so
  that readers and you see when to look again.
- The search can filter by every one of these marks
  ([Search](search.md)), and so can agents over MCP.
