---
type: Reference
title: Finding codes
description: Every finding code of the reading core with its severity, the rule of OKF it concerns, whether it decides conformance, and its English label.
tags: [okf, findings, conformance]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# What a finding is

A finding says what an application cannot show of a bundle as it is meant,
or where a bundle does not follow a rule of OKF. Findings stop nothing: the
bundle is read anyway, and an application shows the findings (a status page,
an agent tool) so that they can be fixed at the source. The reading core
never guesses in their place.

The codes live in `FINDING_CODES` of `@okfmono/okf/findings`; the labels in
`okfEn.findings.codes` and `okfDe.findings.codes` of `@okfmono/okf-react`.
A test checks that both label sets name every code. The severities are
`error`, `warning` and `info`. A bundle is **conformant with OKF 0.3** when
it has no finding whose code is marked "decides conformance"
(`conformance()`); other errors, such as `bundle-size`, concern what the
application could read, not the format.

"application" in the column "Rule" means the code belongs to the
application, not to OKF: the warning block is an agreement of these
packages, and the source codes (`sources-file`, `source-fetch`,
`source-empty`) are meant for an application that fetches bundles from Git;
the packages of this repository define them but do not emit them.

# The codes

| Code | Severity | Rule | Decides conformance | Label |
| --- | --- | --- | --- | --- |
| `front-matter` | error | §4, §11.1(1) | yes | Front matter not readable |
| `not-a-concept` | warning | §3.2(2) |  | Not an OKF concept |
| `index-missing` | warning | §8.1, §11.2 |  | Bundle without root index |
| `index-front-matter` | error | §8, §11.1(2) | yes | Index with front matter |
| `log-front-matter` | error | §9, §11.1(2) | yes | Log with front matter |
| `log-date` | error | §9, §11.1(2) | yes | Log date not readable |
| `log-order` | warning | §9 |  | Log not newest first |
| `okf-version-missing` | warning | §8.1 |  | OKF version not declared |
| `okf-version-unknown` | info | §12 |  | OKF version unknown |
| `value-unquoted` | warning | §4 |  | Value not quoted |
| `legacy-key` | warning | §12.1, B.1 |  | Key of an earlier version |
| `tags-scalar` | warning | §4.1, §11.2(2) |  | Tags not a list |
| `entry-incomplete` | warning | §11.2(3) |  | Entry incomplete |
| `value-unknown` | warning | §11.2(4), §5.4 |  | Value outside its vocabulary |
| `timestamp-malformed` | warning | §5 |  | Time not readable |
| `timestamp-date-only` | warning | §5 |  | Time without time of day |
| `actor-malformed` | warning | §7 |  | Actor not readable |
| `superseded-not-deprecated` | warning | §5.4 |  | Replacement without deprecation |
| `source-id-duplicate` | warning | §5.1 |  | Source identifier twice |
| `usage-window-missing` | warning | §5.1 |  | Usage without window |
| `footnote-source` | info | §4.2, §5.1 |  | Footnote without source |
| `verification-outdated` | info | §5.3 |  | No current verification |
| `path-unresolved` | warning | §6.2, §8.1 |  | Path field without target |
| `path-fallback` | warning | §6.2, §12.1 |  | Path resolved from the root |
| `path-outside` | warning | §6 |  | Path leaves the bundle |
| `path-hidden` | warning | §3.2(4) |  | Path into a hidden folder |
| `path-case-clash` | warning | §6 |  | Paths differ only by case |
| `link-broken` | info | §6.1 |  | Link to a page not written yet |
| `link-scheme` | info | §6(1) |  | Link with another scheme |
| `media-missing` | warning | §3.2(3) |  | File missing |
| `media-type` | info | §3.2(3) |  | File of a type not served |
| `extension-unprefixed` | info | §4.1 |  | Extension key without x- |
| `runtime-missing` | warning | §10.2 |  | Computation without runtime |
| `computation-missing` | warning | §10.3 |  | Computation missing |
| `computation-twice` | warning | §10.3 |  | Computation given twice |
| `computation-blocks` | warning | §10.3 |  | Several computation blocks |
| `attester-missing` | info | §10.2 |  | Computation without attester |
| `stale` | info | §5.5 |  | Due for review |
| `warning-block` | warning | application |  | Warning not readable |
| `bundle-size` | error | application |  | Bundle too large |
| `bundle-duplicate` | warning | application |  | Bundle twice |
| `sources-file` | error | application |  | List of sources faulty |
| `source-fetch` | error | application |  | Source not fetched |
| `source-empty` | warning | application |  | Source without bundle |

# The import has codes of its own

The import into a knowledge base bundle reports in its own list,
`IMPORT_FINDINGS` of `@okfmono/okf-knowledge-base/import`. They are
described in [The knowledge base bundle](../concepts/knowledge-base-bundle.md).
