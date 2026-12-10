---
type: Concept
title: The Structured Concept Profile
description: How the packages read the OKF Structured Concept Profile, from the reading core through the index to the viewer, the comments and MCP.
tags: [profile, scp, concept-id, maps, relations]
generated: { by: claude-code/2.1.339, at: "2026-12-10T13:00:00Z" }
---

# What it is

The OKF Structured Concept Profile is an extension of OKF that gives a
concept a lasting id, a revision and a language, names relations between
concepts and marks maps. Its draft is the bundle
`manuals/okf-structured-concept-profile`. Every key of the profile stands
in the block `x-okf-scp` of the front matter. The packages read OKF v0.3
and, in a bundle whose root declares it, this profile (decision 63). They
add no other extension of the format and never change a bundle.

# Where each part lives

| Part | Package | What it does |
| --- | --- | --- |
| Reading one bundle | [@okfmono/okf](../packages/okf.md), `scp` | the declaration, the keys of each concept, ids as URNs, languages, maps from the first list of their body, relations in both directions, the fingerprint of the text, and the findings `scp-...` of one bundle |
| Across bundles | [@okfmono/okf-index](../packages/okf-index.md), `profile-check` | copies that differ, translations behind the newest revision, a revision that went down since the last index |
| The index | `schema`, `build` | the fields of each concept on its page row, the tables `scp_relation`, `scp_map_entry` and `scp_seen` |
| Questions to the index | `profile` | the places of an id, the best place, the relations of a page, its copies and translations, the maps of a bundle and the structure of one |
| Records | `identity`, [@okfmono/okf-comments](../packages/okf-comments.md) | a concept with an id is named `id:<key>#<language>`, so its comments and ratings follow it. A copy elsewhere shows how many it has |
| Showing it | [@okfmono/okf-react](../packages/okf-react.md), the [OKF Viewer](../apps/bundle-viewer.md) | the panel Concept, the notice of a newer revision, Contents by with the maps, the address `/concept/<id>` |
| Skills and plugins | [@okfmono/okf-plugins](../packages/okf-plugins.md), `plugins-route` of [@okfmono/okf-next](../packages/okf-next.md) | a plugin for Claude Code and Codex per bundle with skills and per plugin concept, a marketplace, served at `/plugins/<file>` |
| Agents | [@okfmono/okf-mcp](../packages/okf-mcp.md) | `concept` in `read_page`, `find_concept`, `bundle_maps`, the profile in `list_bundles`, a section of the skill `okf-reading` |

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
- A map that links another map takes in its structure once.
- No finding of the profile decides conformance with OKF.

The determinations of these rules that Claude made are FK to FO and FQ in
`context/decisions.md`. The [Finding codes](../reference/findings.md)
list every code `scp-...`.
