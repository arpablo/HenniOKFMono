---
type: Specification
title: Maps
description: "A map is a concept that holds the structure of the content of a bundle: a nested list of links to its concepts, marked as a map in x-okf-scp, with any type the author chooses."
tags: [profile, maps, structure, navigation]
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:45:00Z" }
x-okf-scp:
  id: urn:uuid:9cc3cff2-8113-4bbb-8442-41b1b321b397
  revision: 2
---

# What a map is

A **map** holds the structure of the content of a bundle: which
concepts belong to it, in which order, and which stand below which. It
is like an `index.md` of OKF, but it is an ordinary **concept**: a page
with front matter and a `type`, with a concept id, a revision and a
language of its own. So a map can be named, translated, revised and
commented on like every other concept.

The `index.md` files stay what OKF makes them: the listing of a folder.
A map is a view of the content that does not depend on the folders: a
reading order, a manual for one audience, the pages of one variant of a
product.

A bundle MAY hold **any number of maps**, or none.

# Marking a map

A concept is a map when its block `x-okf-scp` has the key `role` with the
value `map`:

```yaml
---
type: Table of contents
title: Operating manual
description: The chapters of the operating manual in reading order.
x-okf-scp:
  id: urn:uuid:4f1d8a62-0b3e-4c57-9e21-7a6c5d3f8b90
  revision: 1
  role: map
---
```

* The profile defines **no type** for maps. The author chooses the
  `type`, as for every concept, such as `Map`, `Table of contents`,
  `Reading path` or `Variant`.
* Only `role: map` makes a concept a map. A reader MUST NOT take a
  concept for a map because of its `type` or its title.
* A concept without `role` is an ordinary concept. The roles `skill`
  and `plugin` are described in [Skills and plugins](skills-and-plugins.md).
  The profile reserves the key `role` for further roles in later versions.

# The structure

The structure is the **body** of the map: a Markdown list of links to
concepts of the bundle, nested to show what stands below what, in the
order in which they are read.

```markdown
# Operating manual

* [About this manual](about-this-manual.md)
* [Safety](safety/index.md)
  * [Intended use](safety/intended-use.md)
  * [Basic safety instructions](safety/basic-safety-instructions.md)
* [Operation](operation/index.md)
  * [Making espresso](operation/making-espresso.md)
  * [Frothing milk](operation/frothing-milk.md)
```

* An entry is a list item that begins with a link. The text of the link
  is the title the map gives the entry; text after the link is a short
  description, as in an `index.md`.
* The links are ordinary links of OKF and resolve as OKF says, from the
  file of the map or, with a leading `/`, from the root. So every reader
  that does not know the profile still shows the map as a page with
  working links.
* An entry MAY link a folder (`index.md`), a concept or **another map**.
  An entry that links a map stands for the structure of that map at this
  place, so that maps can be built from maps.
* Text outside the first list, such as an introduction, is part of the
  page but not of the structure. A map SHOULD have exactly one list at
  its top level.

The structure changes the meaning of the map: a producer MUST raise its
[revision](revision.md) when it adds, removes, moves or reorders an
entry, and MUST NOT raise it for a new wording of a link text alone.

# What a reader that knows the profile does

* It finds the maps of a bundle by `role: map` and MAY offer each of
  them as a navigation of the bundle beside the folders.
* It reads the structure from the first list of the body, resolves each
  link, and keeps for each entry the concept id of its target where the
  target has one. A map then names its concepts by their ids, and a
  record about the place of a concept in a map survives a move of the
  file.
* It follows an entry that links a map into that map, once: an entry
  that leads back to a map it is already in is reported and not
  followed.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `scp-role-unknown` | info | `x-okf-scp.role` has a value the version of the profile does not define |
| `scp-map-empty` | warning | a map has no list in its body |
| `scp-map-entry` | warning | a list item of the structure does not begin with a link, or its link leads out of the bundle or to no concept, folder or map |
| `scp-map-cycle` | warning | following the maps that a map links leads back to it |

A link that leads to no file is the finding `link-broken` of OKF, as
everywhere.
