---
type: Reference
title: The file obsidian-okf.json
description: Every key of the file that says how the converter for Obsidian turns a vault into a bundle, with its default and an example.
tags: [reference, obsidian, converters]
generated: { by: claude-code/2.1.358, at: "2026-12-26T11:50:00Z" }
---

# Where it lies

The file `obsidian-okf.json` lies in the root of the vault. The converter
reads it on every run and never puts it into the bundle. Every key is
optional, and a vault without the file gets the defaults.

This example shows all keys.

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
    "map": { "Book note": "Reference" },
    "folders": { "Journal": "Journalentry" }
  },
  "maps": {
    "types": ["MOC"],
    "folders": ["Maps"],
    "files": ["Start.md", "Projects/Overview.md"]
  },
  "modified": ["updated", "created"],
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

A mistake in the file, such as an unknown key, ends the conversion with a
message. So a misspelled `exclude` cannot publish a folder by accident. A
folder or file that does not exist is named in the output.

Upper and lower case do not matter in names of folders, files, types, tags and
properties. A folder always means everything below it too.

# Which notes go along

| Key | Default | Meaning |
| --- | --- | --- |
| `convert` | `"all"` | `"all"` converts every note, `"marked"` only those with a mark |
| `marks.properties` | none | a property with the value that marks a note. The property may also be a list that holds the value |
| `marks.tags` | none | tags that mark a note. `share` also finds `#share/web` |
| `marks.folders` | none | folders whose notes are marked |
| `exclude` | none | folders that stay out with all their files |

One mark is enough. A note with `publish: false` stays out whatever its marks.

# Types

| Key | Default | Meaning |
| --- | --- | --- |
| `types.map` | none | the type in OKF for a type of the vault. A type you do not name stays as it is |
| `types.folders` | none | the type of the notes in a folder that have none of their own |
| `types.default` | `"Concept"` | the type of every other note without one |

A map comes first, then the type of the note, then its innermost folder, then
the default. So a note in `Journal` with a type of its own keeps it.

# Maps

A map is a page of the type `OKF-Map`. The viewer offers it as a way through the
bundle beside the folders.

| Key | Default | Meaning |
| --- | --- | --- |
| `maps.types` | none | types of the vault whose notes become maps |
| `maps.folders` | none | folders whose notes become maps |
| `maps.files` | none | single notes by their path in the vault |

The viewer reads a map from the first list of its page. When the links of a
note stand in several lists or behind other words, the converter gathers them
in one list at the start. The text of the note follows below it.

# The last change

`modified` names the property with the date of the last change, or a list of
properties of which the first with a date counts. Without it the time of the
file counts, and in a Git repository the time of its last commit.

The date may be `2026-01-31`, `2026-01-31T08:30` or a time with a zone. Without
a zone it is read as UTC. In the bundle it stands in `generated.at`.

# The description

| Key | Default | Meaning |
| --- | --- | --- |
| `description.properties` | none | the properties with the description. The first with a text counts, then `description` |
| `description.fromText` | `false` | `true` takes the first paragraph when no property has one, up to 200 characters |

# Provenance

Provenance says who wrote and checked a page and what it rests on. Each of
these keys names a property of the vault or a list of them.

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

- `provenance.actors` turns a name into an actor of OKF, such as `human:anna`
  for a person or `team:docs` for a team. The name may also be a link such as
  `[[Anna Muster]]`. A name that is not listed is left out with a message.
- `provenance.author` is the actor for notes that name nobody. The option
  `--author` comes before it. Without both the converter names itself.
- `provenance.statusMap` turns your words for a status into those of OKF.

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
| `index.type` | none | one type for all these pages, whatever type they had |

Set `index.type` to `OKF-Map` when the viewer should use the old index pages as
maps. A map of this kind that links no note lists its folder instead.

# What stays of the properties

Each page keeps all properties of its note under `x-origin-properties`, with
the names and values they have in the vault.

```yaml
type: Reference
title: The garden in spring
x-origin-properties:
  type: Book note
  rating: 5
  aliases: [Spring]
```

Readers of the bundle can see all of them, whether OKF knows them or not.
