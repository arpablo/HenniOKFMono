---
type: Reference
title: The file obsidian-okf.json
description: Every key of the file that says how the converter for Obsidian turns a vault into a bundle, each with an example, and how links between notes are resolved.
tags: [reference, obsidian, converters]
generated: { by: claude-code/2.1.358, at: "2026-12-30T09:00:00Z" }
---

# Where it lies

The file `obsidian-okf.json` lies in the root of the vault. The converter
reads it on every run and never puts it into the bundle. Every key is
optional, and a vault without the file gets the defaults.

A small file is enough to start.

```json
{
  "exclude": ["Templates"]
}
```

It leaves out the folder `Templates` and changes nothing else. A file with
[all keys](#all-keys-in-one-file) stands at the end of this page.

- A mistake in the file, such as an unknown key, ends the conversion with a
  message. So a misspelled `exclude` cannot publish a folder by accident.
- A folder or file that does not exist is named in the output.
- Upper and lower case do not matter in names of folders, files, types, tags
  and properties.
- A folder always means everything below it too.

# Which notes go along

Without these keys every note is converted.

| Key | Default | Meaning |
| --- | --- | --- |
| `exclude` | none | folders that stay out with all their files |
| `convert` | `"all"` | `"all"` converts every note, `"marked"` only those with a mark |
| `marks.properties` | none | a property with the value that marks a note |
| `marks.tags` | none | tags that mark a note |
| `marks.folders` | none | folders whose notes are marked |

**Example.** Only what you release goes along.

```json
{
  "convert": "marked",
  "marks": {
    "properties": { "share": true },
    "tags": ["public"],
    "folders": ["Blog"]
  },
  "exclude": ["Blog/Drafts"]
}
```

| Note | Goes along | Why |
| --- | --- | --- |
| `Ideas/Bees.md` with `share: true` | yes | the property has the value |
| `Ideas/Wasps.md` with the tag `#public/garden` | yes | the tag lies below `public` |
| `Blog/Spring.md` | yes | it lies in a marked folder |
| `Blog/Drafts/Summer.md` | no | its folder is left out |
| `Ideas/Ants.md` without any of these | no | it has no mark |
| `Blog/Diary.md` with `publish: false` | no | this property always keeps a note out |

One mark is enough. A link to a note that stays out becomes plain text.

# Types

**What a type is.** Every page of a bundle says what kind of thing it is, in
the property `type`. It may be a recipe, a person or a journal entry. OKF
prescribes no list, so you choose the words. The viewer shows the type on the
page and lets readers filter by it.

Many vaults already have such a property. The converter takes it over as it is,
so `type: Recipe` stays `Recipe`. You need the keys of this section in three
cases only.

| Your case | Key | What it does |
| --- | --- | --- |
| A type should have another name in the bundle | `types.rename` | replaces the old name on the left by the new one on the right |
| The notes of a folder have no type, but the folder says what they are | `types.folders` | gives each of them the type on the right |
| Any other note has no type | `types.default` | gives it this type. Without the key it is `Concept` |

**Example.** The vault uses the type `Book note`, which should be called
`Reference` in the bundle. The notes in `Journal` have no type.

```json
{
  "types": {
    "rename": { "Book note": "Reference" },
    "folders": { "Journal": "Journalentry" },
    "default": "Note"
  }
}
```

| Note | Its type in the vault | Its type in the bundle | Why |
| --- | --- | --- | --- |
| `Books/Walden.md` | `Book note` | `Reference` | `rename` gives it the new name |
| `Kitchen/Bread.md` | `Recipe` | `Recipe` | `rename` does not name it, so it stays |
| `Journal/2026-01-31.md` | none | `Journalentry` | its folder decides |
| `Journal/Trip.md` | `Travel` | `Travel` | its own type comes before the folder |
| `Loose idea.md` | none | `Note` | neither a type nor a folder decides, so the default counts |

The converter asks these questions in this order and stops at the first yes.

1. Is the note a map by the next section? Then it is `OKF-Map`.
2. Does the note have a type? Then that type counts, renamed if you say so.
3. Does it lie in a folder of `types.folders`? Then the type of that folder
   counts. Of two folders, one in the other, the inner one decides.
4. Otherwise it gets `types.default`.

# Maps

A map is a page that leads through other pages in an order you choose, such as
a table of contents. In Obsidian such a note is often called a map of content.
The viewer offers each map as a way through the bundle beside the folders. For
that, the page needs the type `OKF-Map`, and these keys give it.

| Key | Default | Meaning |
| --- | --- | --- |
| `maps.types` | none | notes with one of these types in the vault become maps |
| `maps.folders` | none | all notes in these folders become maps |
| `maps.files` | none | single notes become maps, by their path in the vault |

**Example.** Notes with the type `MOC` and the note `Start.md` become maps.

```json
{
  "maps": {
    "types": ["MOC"],
    "files": ["Start.md"]
  }
}
```

The note `Start.md` in the vault:

```markdown
Welcome to my garden.

- [[Tomato]] needs a roof
- [[Herbs]]
  - [[Basil]]
  - [[Mint]]
```

The page in the bundle, below its front matter:

```markdown
Welcome to my garden.

- [Tomato](Tomato.md) needs a roof
- [Herbs](Herbs.md)
  - [Basil](Basil.md)
  - [Mint](Mint.md)
```

The map stays as you wrote it, only the links are those of OKF now. The viewer
leads from Tomato to Herbs, with Basil and Mint below it.

The order of the links is the order of the way. These rules say which links
count.

- All lists of the page count, one after the other. So a map may have a list
  under each heading.
- Headings and bold lines over a list become groups in the contents of the map.
  So a map with `## Garden` and `**Herbs**` over its lists keeps its parts.
- An entry may begin with a word and a colon. `**Herbs:** [[Basil]], [[Mint]]`
  becomes the group "Herbs" with Basil and Mint.
- An entry that begins with a link leads to that page only. Further links in the
  same entry are part of its description.
- Links outside of the lists, such as one in an introduction, count only when no
  list has a link.

# The last change

`modified` names the property with the date of the last change, or a list of
properties. The first with a date counts. Without the key the time of the file
counts, and in a Git repository the time of its last commit.

**Example.**

```json
{
  "modified": ["updated"]
}
```

| Properties of the note | Last change in the bundle | Why |
| --- | --- | --- |
| `updated: 2026-01-31T08:30`, `created: 2025-12-01` | `2026-01-31T08:30:00Z` | `updated` is named in the file |
| `created: 2025-12-01` | the time of the file | there is no `updated`, and `created` is not named |
| none of both | the time of the file | no property has a date |

A date without a time zone is read as UTC. In the bundle it stands in
`generated.at`, the place OKF has for it.

Name only properties that change with the text. A review counts as long as it
is not older than the last change. A note with `created` alone would keep its
date after a rewrite, and an old review would go on counting for a text nobody
reviewed.

The converter compares each review that counts with the time of the file. When
the file changed on a later day, it names the note in its output. A copied
vault can have new times for all files. Then the message is no sign of a
rewrite.

# The description

The description is the short text the viewer shows in lists and search
results.

| Key | Default | Meaning |
| --- | --- | --- |
| `description.properties` | none | the properties with the description. The first with a text counts, then `description` |
| `description.fromText` | `false` | `true` takes the first paragraph when no property has one, up to 200 characters |

**Example.**

```json
{
  "description": {
    "properties": ["summary"],
    "fromText": true
  }
}
```

| Note | Description in the bundle | Why |
| --- | --- | --- |
| `summary: Loves the sun` | Loves the sun | the property is named in the file |
| `description: A climbing plant` | A climbing plant | `description` counts when no named property has a text |
| no such property, the text begins with "Basil grows in pots." | Basil grows in pots. | `fromText` takes the first paragraph |

# Provenance

Provenance says who wrote and checked a page and what it rests on. The viewer
shows it beside the page. Each of these keys names a property of the vault or
a list of them.

| Key | Fills in OKF | Meaning |
| --- | --- | --- |
| `provenance.generatedBy` | `generated.by` | who wrote the note |
| `provenance.verifiedBy` | `verified` | who checked it, one or several |
| `provenance.verifiedAt` | `verified` | when it was checked. Without a date the check does not count |
| `provenance.sources` | `sources` | addresses, links to notes or files, or texts such as the title of a book. All the properties named count |
| `provenance.status` | `status` | `draft`, `stable` or `deprecated` |
| `provenance.staleAfter` | `stale_after` | the date until which the content holds |
| `provenance.supersededBy` | `superseded_by` | the note or address that replaces this one. It counts only with the status `deprecated` |

Three more keys translate what stands in the vault.

| Key | Meaning |
| --- | --- |
| `provenance.actors` | turns a name into the form OKF asks for, such as `human:anna` for a person or `team:docs` for a team |
| `provenance.author` | who is named for notes that name nobody. The option `--author` comes before it. Without both the converter names itself |
| `provenance.statusMap` | turns your words for a status into those of OKF |

**Example.**

```json
{
  "provenance": {
    "actors": { "Anna Muster": "human:anna", "Ben": "human:ben" },
    "generatedBy": ["author"],
    "verifiedBy": ["checked by"],
    "verifiedAt": ["checked on"],
    "sources": ["source"],
    "status": ["state"],
    "statusMap": { "done": "stable" }
  }
}
```

The properties of a note in the vault:

```yaml
author: "[[Anna Muster]]"
checked by: Ben
checked on: 2026-02-03
source:
  - https://example.org/tomatoes
  - "The Garden Book, p. 12"
state: done
```

What the page says in the bundle:

```yaml
generated:
  by: human:anna
  at: 2026-02-01T09:00:00Z
verified:
  - by: human:ben
    at: 2026-02-03T00:00:00Z
sources:
  - resource: https://example.org/tomatoes
  - resource: The Garden Book, p. 12
status: stable
```

- `author` is a link in the vault. `actors` finds the name in it.
- `generated.at` is the last change, here the time of the file.
- The word `done` is none of OKF, so `statusMap` translates it.
- A name that `actors` does not list is left out with a message. The converter
  does not guess whether it is a person, a team or a program.

A property that already has the form of OKF, such as `generated` with `by` and
`at`, comes before all of this.

# An index.md of your own

OKF keeps the name `index.md` for the list of a folder, and that list holds no
properties. The converter writes the file where the vault has none. If you
have one, its properties decide.

- **With properties** it becomes a page of its own, and a new `index.md` lists
  it first. Links to the old file lead to the new page.
- **Without properties** it stays the index. The converter adds links to the
  notes and folders it does not mention. If `maps` names it, it becomes a page
  too.

| Key | Default | Meaning |
| --- | --- | --- |
| `index.name` | `"index-note"` | the name of the new page. `{folder}` stands for the name of its folder |
| `index.mark` | `{ "x-origin-index": true }` | a property with its value that each such page gets, so that you can find them later. Its name starts with `x-` |
| `index.type` | none | one type for all these pages, whatever type they had. Without it the rules under [Types](#types) count |

**Example.** The old index pages should serve as maps in the viewer.

```json
{
  "index": {
    "name": "About {folder}",
    "mark": { "x-origin-index": true },
    "type": "OKF-Map"
  }
}
```

The file `Herbs/index.md` in the vault:

```markdown
---
type: Overview
season: summer
---
- [[Basil]]
- [[Mint]]
```

It becomes `Herbs/About Herbs.md` in the bundle, here without `generated`:

```markdown
---
type: OKF-Map
title: Herbs
x-origin-properties:
  type: Overview
  season: summer
x-origin-index: true
---

- [Basil](Basil.md)
- [Mint](Mint.md)
```

And this is the new `Herbs/index.md`:

```markdown
# Herbs

* [Herbs](About%20Herbs.md)
* [Basil](Basil.md)
* [Mint](Mint.md)
```

- `index.type` replaces the type `Overview`. The old one stays under
  `x-origin-properties`.
- `x-origin-index: true` tells you later that this page was an `index.md`.
- The text stays as it is, and its links give the order of the way.

# What stays of the properties

This needs no key. Each page keeps all properties of its note under
`x-origin-properties`, with the names and values they have in the vault.

**Example.** A note with these properties:

```yaml
type: Recipe
rating: 5
aliases: [Loaf]
```

becomes a page with these, here without `generated`:

```yaml
type: Recipe
title: Bread
x-origin-properties:
  type: Recipe
  rating: 5
  aliases:
    - Loaf
```

OKF knows `type`, so it stands at the top and once more below. It does not
know `rating` and `aliases`, so they stand below only. Readers of the bundle
can see all of them. Look through your properties before you publish.

# Links between notes

This needs no key either. A link in Obsidian often holds only the name of a
note, such as `[[Tomato]]`, and no path. OKF needs the path. So the converter
looks for the note in the whole vault and writes the path from the page with
the link to the page it found.

**Example.** The vault holds these files, and its file `obsidian-okf.json`
leaves out the folder `Private`.

```text
Plan.md
Garden/Basil.md
Garden/Beds/Tomato.md
Garden/Beds/bed.png
Kitchen/Basil.md
Kitchen/Plan.md
Kitchen/Soup.md
Private/Diary.md
```

The links stand in `Kitchen/Soup.md`.

| In the vault | In the bundle | Why |
| --- | --- | --- |
| `[[Tomato]]` | `[Tomato](../Garden/Beds/Tomato.md)` | only one note has this name, so its folder does not matter |
| `[[Tomato\|the red ones]]` | `[the red ones](../Garden/Beds/Tomato.md)` | the text after the bar is shown |
| `[[Beds/Tomato]]` | `[Beds/Tomato](../Garden/Beds/Tomato.md)` | the end of a path is enough |
| `[[Tomato#Watering]]` | `[Tomato > Watering](../Garden/Beds/Tomato.md#watering)` | the link leads to the heading |
| `[[Basil]]` | `[Basil](Basil.md)` | two notes have this name, and the one in the same folder counts |
| `[[Garden/Basil]]` | `[Garden/Basil](../Garden/Basil.md)` | the path names the other one |
| `[[Plan]]` | `[Plan](../Plan.md)` | two notes have this name, and the one in the root of the vault counts |
| `![[bed.png]]` | `![bed](../Garden/Beds/bed.png)` | images and other files are found in the same way |
| `[[Diary]]` | `Diary` | the note stays out, so only the text is left |
| `[[Pumpkin]]` | `Pumpkin` | there is no such note |

**When several notes have the same name,** the converter takes the first it
finds in this order.

1. The note in the root of the vault.
2. The note in the folder of the page with the link.
3. The note with the fewest folders above it. Among equals the first in the
   alphabet counts.

The converter does not tell you that it had a choice. If a name occurs more
than once, write the path into the link.

Some more points help when a link does not lead where you expect.

- The output names each link whose note or heading was not found.
- A link to a single paragraph, such as `[[Tomato#^a1]]`, leads to the page.
- `![[Tomato]]` on a line of its own shows the note within the page. Within a
  sentence it becomes a link.
- The converter looks for names of files, not for the property `aliases`. A
  link such as `[[Tomato|Love apple]]` works, `[[Love apple]]` does not.
- Links in the form of Markdown, such as `[Basil](../Garden/Basil.md)`, are
  resolved in the same way.

# All keys in one file

```json
{
  "convert": "marked",
  "marks": {
    "properties": { "publish": true },
    "tags": ["share"],
    "folders": ["Public"]
  },
  "exclude": ["Templates", "Private"],
  "types": {
    "default": "Concept",
    "rename": { "Book note": "Reference" },
    "folders": { "Journal": "Journalentry" }
  },
  "maps": {
    "types": ["MOC"],
    "folders": ["Maps"],
    "files": ["Start.md", "Projects/Overview.md"]
  },
  "modified": ["updated"],
  "description": {
    "properties": ["summary"],
    "fromText": true
  },
  "provenance": {
    "actors": { "Anna Muster": "human:anna" },
    "author": "human:anna",
    "generatedBy": ["author"],
    "verifiedBy": ["reviewed by"],
    "verifiedAt": ["reviewed on"],
    "sources": ["source", "url"],
    "status": ["state"],
    "statusMap": { "done": "stable", "old": "deprecated" },
    "staleAfter": ["review until"],
    "supersededBy": ["replaced by"]
  },
  "index": {
    "name": "About {folder}",
    "mark": { "x-origin-index": true },
    "type": "OKF-Map"
  }
}
```
