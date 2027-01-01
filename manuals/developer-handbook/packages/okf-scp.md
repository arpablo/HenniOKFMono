---
type: Reference
title: okf-scp
description: The reader of the OKF Structured Concept Profile, with ids, revisions, languages and relations of concepts.
tags: [packages, reference, bundle, scp]
generated: { by: claude-code/2.1.358, at: "2027-01-01T15:36:00Z" }
---

`@okfmono/okf-scp` reads bundles that use the OKF Structured Concept
Profile. A concept there has an id that stays the same in every copy and
translation. A bundle without the profile needs nothing from this package.

# Modules

| Module | What it gives |
| --- | --- |
| `scp` | `scpModule` is handed to `readBundle()` in the option `modules`. `profileOf()` then gives the profile of the bundle, or null. |

# Good to know

`@okfmono/okf-index` brings this reader along. An application with an index
asks `pageRelations()` and `conceptCopies()` there, see
[okf-index](okf-index.md).
