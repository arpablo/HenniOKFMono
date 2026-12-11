---
type: Specification
title: Relations
description: "Classified links in the front matter: x-okf-scp.relations names how a concept relates to others, from a small vocabulary; one direction is written, the inverse is derived."
tags: [profile, relations, links, graph]
generated: { by: claude-code/2.1.345, at: "2026-12-11T10:00:00Z" }
x-okf-scp:
  id: urn:uuid:56bf80aa-de45-48c1-9189-b4f358848f0a
  revision: 3
---

# What a relation is

A link in the body of a page says only that two pages are connected. A
**relation** says how: one concept contains another, replaces it, is a
variant of it. Relations stand in the front matter, in the key
`relations` of the block `x-okf-scp`, so that a reader finds them
without reading the body.

```yaml
x-okf-scp:
  id: urn:uuid:a13b04d2-e0bc-425d-b8f2-8db60a47005e
  revision: 1
  relations:
    variant-of: [urn:uuid:b5135ee6-72cf-454b-8977-fd95e0ca445e]
    see-also: [../operation/settings.md]
```

* The value of `relations` is a mapping from a **relation type** to a
  **list of targets**. A single target MAY stand without a list.
* The order of the targets carries no meaning.

# The vocabulary

The profile defines these types. Each has an inverse, which a reader
derives:

| Type | Inverse | Meaning |
| --- | --- | --- |
| `contains` | `part-of` | the target is a part of this concept, in the matter it describes: a machine contains a pump, a process contains a step |
| `supersedes` | `superseded-by` | this concept takes the place of the target |
| `variant-of` | `has-variant` | this concept is a variant of the target: the same thing for another model, edition or case |
| `requires` | `required-by` | the target must be known or done before this concept |
| `see-also` | `see-also` | the target is worth reading beside this one; the relation is symmetric |
| `has-hazard` | `hazard-of` | the target is a hazard that is connected with this concept: a safety message people and agents must know before they act on it |

**One relation, two names.** A producer MAY write a relation under its
type or under its inverse on the other concept: `contains: [b]` on `a`
and `part-of: [a]` on `b` state the same relation once. A reader turns
both into one relation in the direction of the table, so that the two
sides can never contradict each other. A producer SHOULD write each
relation once, on the concept it belongs to best.

A type outside the vocabulary is kept, shown as written and reported
with `scp-relation-unknown`. A later version of the profile may add
types.

# Targets

A target is either

* a **path**, resolved as OKF resolves a path field: from the directory
  of the file, or from the root with a leading `/`; it MUST lead to a
  concept of the same bundle; or
* a **concept id**, a URN (see [Concept id](concept-id.md)). It names a
  concept wherever the reader finds it, in this bundle or in another.

A path is easier to write; an id survives moves and reaches other
bundles. A target that leads to no concept is reported with
`scp-relation-target` and kept.

# Relation to OKF

* **`supersedes` and `superseded_by`.** OKF marks a replaced concept
  with `status: deprecated` and the path field `superseded_by`. A reader
  that knows the profile treats `superseded_by: b` on `a` as the same
  relation as `supersedes: [a]` on `b`. A producer that writes
  `supersedes` SHOULD also mark the old concept as OKF asks, so that a
  reader without the profile shows it as deprecated.
* **Links.** A relation is no link of the body and does not replace one.
  A reader MAY show relations in the graph, as edges of their type.

# Relations and hazards

`has-hazard` joins a concept with a **hazard**, a concept of the type
`OKF-Hazard` that holds a safety message. The type is an extension of
the OKF Viewer and no part of the profile. The bundle
"Extension types of the OKF Viewer" describes it.

* The target SHOULD be a concept of the type `OKF-Hazard`. A target of
  another type is kept and reported with `scp-hazard-target`.
* The target MAY be a concept id of another bundle. So a maker can keep
  its hazards in one bundle and name them from every manual.
* A hazard is **not inherited** through `contains`. When a part has a
  hazard, the whole does not have it by itself. A producer who means the
  whole names the hazard there as well.

# Relations and maps

`contains` describes the **matter**: what is a part of what in the
thing the bundle is about. A map, a concept of the type `OKF-Map`,
describes the **reading**:
in which order and below which heading the pages of a bundle are read.
The two are independent: a map does not state `contains`, and a
`contains` does not place a page in a map. A reader MAY offer the
`contains` relations as a further tree beside the maps.

# What a reader that knows the profile does

* It reads `relations` of every concept, turns inverse names into the
  type of the table, resolves the targets, and keeps each relation
  once.
* It shows on a concept its relations in both directions, with the name
  of the direction: "contains", "part of", "supersedes", "superseded
  by" and so on.
* It reports a cycle of `contains` or of `supersedes`: a concept that,
  through these relations, contains or replaces itself.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `scp-relation-shape` | error | `relations` is no mapping, or a target is no string |
| `scp-relation-unknown` | info | a relation type outside the vocabulary |
| `scp-relation-target` | warning | a target leads to no concept, or a path leads out of the bundle |
| `scp-hazard-target` | info | `has-hazard` names a concept of the bundle that is not of the type `OKF-Hazard` |
| `scp-relation-cycle` | warning | `contains` or `supersedes` leads back to the concept |
| `scp-relation-superseded` | warning | `supersedes` names a concept whose OKF `superseded_by` names another |
