---
type: Specification
title: Overview
description: "How the OKF Viewer recognises a map, a skill, a plugin, a hazard, a definition and a rule by the type of a page, what such a page needs, and how the types go together with the OKF Structured Concept Profile."
tags: [extensions, types, overview]
generated: { by: claude-code/2.1.358, at: "2027-01-01T16:30:00Z" }
x-okf-scp:
  id: urn:uuid:6e0f3b1a-7c52-4d19-a8e4-2b5d9c7f1a36
  revision: 6
---

# How a type is recognised

A concept belongs to an extension when its `type` is the name of the
type.

```yaml
---
type: OKF-Map
title: Your first espresso
---
```

* The names are `OKF-Map`, `OKF-Skill`, `OKF-Plugin`, `OKF-Hazard`,
  `OKF-Typedef`, `OKF-Tagdef` and `OKF-Rule`. A reader compares them without regard to case and ignores spaces around them.
* Only the `type` counts. A reader MUST NOT take a page for a map, a
  skill, a plugin, a hazard, a definition or a rule because of its title, its tags or its folder.
* A type such as `Map` or `Skill` without the prefix is an ordinary
  type. So an author can still write a page about a map of a city.
* A map, a skill and a plugin need nothing else: no profile, no
  extension key and no special folder. A hazard states its level in the
  block `x-okf-hazard`, and a [definition](vocabulary.md) lists other names in the key
  `x-okf-aliases`. A [rule](rules.md) says what it asks for in the block `x-okf-rule`.

# What stays as OKF says

A page of an extension type is a concept like every other. It has front
matter, it may have trust fields, it is found by the search and it
stands in the graph. A link to it is an ordinary link.

OKF asks every reader to accept a type it does not know. So a bundle
with these types is valid OKF for every reader, and nothing in it is
lost when another program reads it.

# Together with the OKF Structured Concept Profile

The types and the profile do not need each other.

* Without the profile, a page of an extension type is known by its path.
  What belongs together is said with links in the body. A plugin links
  its skills, a skill links the pages it needs, and a page links its
  hazards.
* With the profile, the page also has a concept id, a revision and a
  language. A plugin MAY then name its skills with the relation
  `contains`, a skill the pages it needs with `requires`, and a page its
  hazards with `has-hazard`. The viewer takes the links and the relations
  together.

Draft 0.1 of the profile marked these pages with the key `role` in the
block `x-okf-scp`. Draft 0.2 has no such key. A page that still writes
it gets the finding `scp-role-retired`, and its `type` decides.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `map-empty` | warning | a map links nothing of the bundle |
| `map-entry` | warning | a list item of a map has no link and none below it, or the link it begins with leads out of the bundle |
| `map-cycle` | warning | following the maps that a map links leads back to it |
| `hazard-level` | warning | a hazard states no level, or one that is none of the four |
| `hazard-image` | warning | an image of a hazard leads to no file of the bundle |
| `hazard-block` | info | the block of a hazard is no mapping, or holds a key no hazard has |
| `vocabulary-aliases` | warning | the aliases of a definition are no list of names |
| `vocabulary-duplicate` | warning | two definitions of a bundle have the same name or alias |
| `rule-invalid` | warning | the block of a rule is missing or holds something a reader does not know |

[Embeds](embeds.md) are no type. They are a kind of link, and their page
lists their findings.

No finding of an extension type decides whether a bundle is conformant
with OKF. Skills and plugins have no finding of their own.
