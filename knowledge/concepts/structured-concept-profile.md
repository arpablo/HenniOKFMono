---
type: Concept
title: The Structured Concept Profile
description: How the packages read the OKF Structured Concept Profile, from the reading core through the index to the viewer, the comments and MCP.
tags: [profile, scp, concept-id, relations]
generated: { by: claude-code/2.1.345, at: "2026-12-11T12:00:00Z" }
---

# What it is

The OKF Structured Concept Profile is an extension of OKF that gives a
concept a lasting id, a revision and a language and names relations
between concepts. Its draft 0.2 is the bundle
`manuals/okf-structured-concept-profile`. Every key of the profile stands
in the block `x-okf-scp` of the front matter. The packages read OKF v0.3
and, in a bundle whose root declares it, this profile (decision 63). The
reading core itself knows nothing of it: the reader of the profile is the
package [@okfmono/okf-scp](../packages/okf-scp.md), which the index hands
to the core (decision 73). They
never change a bundle.

Maps, skills and plugins are no part of the profile since draft 0.2
(decision 73). The `type` of a concept makes it one, `OKF-Map`,
`OKF-Skill` or `OKF-Plugin`, in every bundle (`extension-types` and
`maps` of [@okfmono/okf](../packages/okf.md), the bundle
`manuals/okf-viewer-extensions`). The key `role` of draft 0.1 is
reported as `scp-role-retired` and ignored.

The relation `has-hazard`, with its inverse `hazard-of`, connects a
concept with a hazard, a concept of the type `OKF-Hazard`. A target that
is no hazard is the finding `scp-hazard-target`. The hazards themselves
belong to the extension Hazards (`hazards` of
[@okfmono/okf](../packages/okf.md) and of
[@okfmono/okf-index](../packages/okf-index.md)).

# Where each part lives

| Part | Package | What it does |
| --- | --- | --- |
| Reading one bundle | [@okfmono/okf-scp](../packages/okf-scp.md), `scp` | the declaration, the keys of each concept, ids as URNs, languages, relations in both directions, the fingerprint of the text, and the findings `scp-...` of one bundle |
| Across bundles | [@okfmono/okf-index](../packages/okf-index.md), `profile-check` | copies that differ, translations behind the newest revision, a revision that went down since the last index |
| The index | `schema`, `build` | the fields of each concept on its page row, the tables `scp_relation` and `scp_seen` |
| Questions to the index | `profile` | the places of an id, the best place, the relations of a page, its copies and translations |
| Records | `identity`, [@okfmono/okf-comments](../packages/okf-comments.md) | a concept with an id is named `id:<key>#<language>`, so its comments and ratings follow it. A copy elsewhere shows how many it has |
| Showing it | [@okfmono/okf-react](../packages/okf-react.md), the [OKF Viewer](../apps/bundle-viewer.md) | the panel Concept, the notice of a newer revision, the address `/concept/<id>` |
| Skills and plugins | [@okfmono/okf-plugins](../packages/okf-plugins.md) | the relations `contains` of a plugin and `requires` of a skill count beside the links of their bodies |
| Agents | [@okfmono/okf-mcp](../packages/okf-mcp.md) | `concept` in `read_page`, `find_concept`, the profile in `list_bundles`, a section of the skill `okf-reading` |

# Rules the packages apply

- An id is compared by its key under RFC 8141. Two concepts of one
  language in one bundle with the same id lose it both
  (`scp-id-duplicate`).
- A concept without revision counts as revision 1. Its language is its
  own, else that of the bundle.
- The best place of an id lies in the bundle of the reader, then in its
  language, then at the highest revision, then in the order of the
  sources.
- A relation stated about one copy of a concept shows on every copy.
- No finding of the profile decides conformance with OKF.

The determinations of these rules that Claude made are FK to FO and FQ in
`context/decisions.md`. The [Finding codes](../reference/findings.md)
list every code `scp-...`.
