---
type: Specification
title: Maps
description: "A map is a concept of the type OKF-Map. It holds the structure of the content of a bundle as a nested list of links to its concepts."
tags: [extensions, maps, structure, navigation]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:30:00Z" }
x-okf-scp:
  id: urn:uuid:9cc3cff2-8113-4bbb-8442-41b1b321b397
  revision: 4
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

A map sets **the order in which its pages are read**. It can be written in
two forms, and both follow the same rules.

* **One nested list** of links, such as the contents of a manual.
* **A text with several lists** below headings or bold lines, such as the
  entry page of a collection of notes.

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

The structure is the **body** of the map: Markdown lists of links to
concepts of the bundle, nested to show what stands below what. The order
of the links on the page is the order in which they are read.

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

* An entry is a list item, which SHOULD begin with a link. The text of the link
  is the title the map gives the entry. Text after the link is a short
  description, as in an `index.md`.
* A map MAY have several lists at its top level. Their entries follow each
  other in the order of the page. A list that links nothing of the bundle
  is part of the text.
* A **group** is an entry without a page of its own. It has a title and
  holds other entries. The next section says what makes one.
* A list item that begins with other text and makes no group stands for
  each link in it, in their order.
* When no list links anything of the bundle, the links in the text are the
  entries, each page once.
* The links are ordinary links of OKF and resolve as OKF says, from the
  file of the map or, with a leading `/`, from the root. So every reader
  that does not know the type still shows the map as a page with
  working links.
* An entry MAY link a folder (`index.md`), a concept or **another map**.
  An entry that links a map stands for the structure of that map at this
  place, so that maps can be built from maps.
* Text and links outside the lists, such as those of an introduction, are
  part of the page but not of the structure when a list has entries.

# Groups

Headings divide a long map into parts, and a reader sees these parts in the
contents too.

```markdown
## The kitchen garden

**Vegetables**

* [Tomato](tomato.md)
* [Bean](bean.md)

**Herbs**

* [Basil](basil.md)

## The orchard

* Apples: [Boskoop](boskoop.md), [Elstar](elstar.md)
```

This map has the group "The kitchen garden" with the groups "Vegetables" and
"Herbs", and the group "The orchard" with the group "Apples".

* A heading over a list makes a group. A heading of a lower level makes a
  group within it.
* A paragraph that is bold as a whole makes a group too. It stands below the
  heading before it.
* A list item without a link makes a group of the items nested below it.
* A list item whose text before its first link ends with a colon makes a
  group of its links.
* A heading that is a link to a page is an entry with that page, and the list
  below it belongs to it.
* A heading without entries below it is left out, and so is a single heading
  over the whole map, such as its title.

# Reading along a map

A reader that offers a map as a navigation follows these rules.

* The order of the entries is the order of reading. The previous and the
  next page are the neighbours in the map, also across groups. A page the
  map names twice counts at its first place.
* **A link in the text of a page stays in the map** when the map holds its
  target. It leads to the place of that page in the map, and reading goes on
  from there.
* A link to a page the map does not hold leaves the map. That page stands in
  the order of the folders.
* A link on the page of the map itself leads into the map.

# Revisions

In a bundle with the OKF Structured Concept Profile the structure is the
meaning of the map. A producer raises its revision when it adds, removes,
moves or reorders an entry, and not for a new wording of a link text
alone.

# What the OKF Viewer does

* It finds the maps of a bundle by their type and offers each of them as
  a navigation of the bundle beside the folders, as a card on the start
  page of the bundle.
* It reads the structure from the links of the body and resolves each of
  them.
* It follows an entry that links a map into that map, once. An entry
  that leads back to a map it is already in is reported and not
  followed.
* While a page is read along a map, the links of its text, of its embeds and
  of its details stay in the map as described above. The address of the page
  carries the map as `?map=<route of the map>`.
* Its MCP server names the maps of a bundle with the tool `bundle_maps`.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `map-empty` | warning | a map links nothing of the bundle |
| `map-entry` | warning | a list item of the structure has no link and none below it, or the link it begins with leads out of the bundle or to no concept, folder or map |
| `map-cycle` | warning | following the maps that a map links leads back to it |

A link that leads to no file is the finding `link-broken` of OKF, as
everywhere.
