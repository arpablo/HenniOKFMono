---
type: Specification
title: Maps
description: "A map is a concept of the type OKF-Map. It holds the structure of the content of a bundle as a nested list of links to its concepts."
tags: [extensions, maps, structure, navigation]
generated: { by: claude-code/2.1.345, at: "2026-12-11T08:00:00Z" }
x-okf-scp:
  id: urn:uuid:9cc3cff2-8113-4bbb-8442-41b1b321b397
  revision: 3
---

# What a map is

A **map** holds the structure of the content of a bundle: which
concepts belong to it, in which order, and which stand below which. It
is like an `index.md` of OKF, but it is an ordinary **concept**, a page
with front matter and a `type`. So a map can be linked, searched and
commented on like every other concept.

The `index.md` files stay what OKF makes them, the listing of a folder.
A map is a view of the content that does not depend on the folders, such
as a reading order, a manual for one audience or the pages of one variant
of a product.

A bundle MAY hold **any number of maps**, or none.

# Marking a map

A concept is a map when its `type` is `OKF-Map`.

```yaml
---
type: OKF-Map
title: Operating manual
description: The chapters of the operating manual in reading order.
tags: [table-of-contents]
---
```

* Only the `type` makes a concept a map. A reader MUST NOT take a concept
  for a map because of its title or its tags.
* What kind of map it is, such as a table of contents or a reading path,
  can stand in the `title`, the `description` or the `tags`.
* A map needs no profile. In a bundle with the OKF Structured Concept
  Profile it has a concept id, a revision and a language like every
  concept, and can be translated.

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
  is the title the map gives the entry. Text after the link is a short
  description, as in an `index.md`.
* The links are ordinary links of OKF and resolve as OKF says, from the
  file of the map or, with a leading `/`, from the root. So every reader
  that does not know the type still shows the map as a page with
  working links.
* An entry MAY link a folder (`index.md`), a concept or **another map**.
  An entry that links a map stands for the structure of that map at this
  place, so that maps can be built from maps.
* Text outside the first list, such as an introduction, is part of the
  page but not of the structure. A map SHOULD have exactly one list at
  its top level.

In a bundle with the OKF Structured Concept Profile the structure is the
meaning of the map. A producer raises its revision when it adds, removes,
moves or reorders an entry, and not for a new wording of a link text
alone.

# What the OKF Viewer does

* It finds the maps of a bundle by their type and offers each of them as
  a navigation of the bundle beside the folders, as a card on the start
  page of the bundle.
* It reads the structure from the first list of the body and resolves
  each link.
* It follows an entry that links a map into that map, once. An entry
  that leads back to a map it is already in is reported and not
  followed.
* Its MCP server names the maps of a bundle with the tool `bundle_maps`.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `map-empty` | warning | a map has no list in its body |
| `map-entry` | warning | a list item of the structure does not begin with a link, or its link leads out of the bundle or to no concept, folder or map |
| `map-cycle` | warning | following the maps that a map links leads back to it |

A link that leads to no file is the finding `link-broken` of OKF, as
everywhere.
