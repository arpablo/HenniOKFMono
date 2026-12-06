---
type: Concept
title: Trust and lifecycle
description: Sources and footnote citations, generated and verified, the three trust tiers, status and replacements, staleness and Attested Computations; computed when a page is shown, never stored.
tags: [okf, trust, provenance, lifecycle, staleness]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# Principles

OKF 0.3 lets a page say where it came from (provenance), who checked it
(trust) and whether it is still current (lifecycle). All of it is
optional; a page without these fields is a good page and is never hidden
or refused. The signals are advice for a reader, never access control.
Everything here is computed by `@okfmono/okf/trust` when a page is shown
or queried, from the stored values and `now`; the index stores only the
raw values.

# Sources

`sources` lists what a page is based on; every entry needs `resource` (a
URL, a path in the bundle, or a description of a scope), else it is
ignored (`entry-incomplete`). An `id` lets the body cite it with a
footnote of the same label: the label is the join key, the text of the
footnote is never parsed. `usage_count` within `usage_window` is a sign of
life, never a score.

# Generated and verified

`generated: { by, at }` names who made the current content and when it
last changed in a meaningful way. `verified` lists events `{ by, at }`; a
bare mapping is a list of one. An event without `by` or `at` is ignored.

# The trust tier

| Tier | When |
| --- | --- |
| `human-reviewed` | a current event by a `human:` actor |
| `machine-confirmed` | current events only by other actors (`team:`, `process:`, a producer, an unknown scheme) |
| `unverified` | no current event |

An event is current when its `at` is not earlier than `generated.at`;
without `generated`, or without its `at`, every readable event is current.
Older events stay in the history as "before the last change". A bundle in which no
concept has `generated` or `verified` shows no tier badges at all
(`showsTierBadge()`).

# Lifecycle

`status` is `stable` (also when absent), `draft` or `deprecated`; any
other value counts as not stable and is shown as written.
`superseded_by` names the replacement of a deprecated page;
`followReplacement()` follows a chain up to `REPLACEMENT_STEPS` and gives
up on a loop. "Current only" in the search puts the replacement in place
of a deprecated hit.

# Staleness

A page is due for review when `now >= stale_after`. Only `stale_after`
decides. A value that cannot be read is never fresh and is shown as
malformed. "Due for review" never means "wrong".

# Attested Computations

A concept of `type: Attested Computation` carries a contract: `runtime`,
`parameters`, `computation`, `executor` with its receipts, `attester`.
`computeAttestability()` says whether a run could be attested and why not.
The packages run nothing, show no values and never call anything
"attested".
