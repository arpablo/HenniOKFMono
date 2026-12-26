---
type: Guide
title: Bring in an Obsidian vault
description: Run the converter for Obsidian as a service or into a repository, decide what stays private, set types and maps, and give notes lasting ids.
tags: [obsidian, converters, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-26T11:45:00Z" }
---

# Before you start

You need a clone of the repository of the viewer, Node.js 22.18 or newer
and one installation.

```bash
git clone https://github.com/arpablo/HenniOKFMono.git
cd HenniOKFMono
npm ci
```

# Decide what others may see

**Every note goes into the bundle unless you say otherwise.** You have four
ways to keep something out.

- Give a note the property `publish: false`.
- Leave out a whole folder with `--exclude`, such as `--exclude Journal`, or
  under `exclude` in the file `obsidian-okf.json`.
- Convert only notes that carry a mark. The next section shows how.
- Put a remark between `%%` signs. The converter removes it.

An attachment goes along only when a published note links it.

# Say how the vault is converted

Put a file named `obsidian-okf.json` into the root of the vault. Every key is
optional.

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
    "type": "map"
  }
}
```

- `convert` is `all` or `marked`. With `marked`, a note goes along only when
  it has one of the `marks`, which are a property, a tag or a folder.
- `exclude` names folders that stay out.
- `types.map` gives a type of your vault another name in OKF. A type you do
  not name stays as it is.
- `types.folders` gives a type to the notes of a folder that have none.
  Every other note without a type gets `types.default`.
- `maps` names the notes that become [maps](https://github.com/arpablo/HenniOKFMono/blob/main/manuals/okf-viewer-extensions/maps.md)
  of the bundle, by their type, their folder or their path.
- `modified` names the property that holds the date of the last change.
  Without it the time of the file counts.
- `description` names the properties with the description. With `fromText` the
  first paragraph stands in for a missing one.
- `provenance` names the properties that say who wrote a note, who checked it
  and when, what it rests on, its status, until when it holds and what
  replaces it. `actors` turns a name of your vault into an actor of OKF.
- `index` says what becomes of an `index.md` you wrote yourself.

## Your own index.md

OKF keeps the name `index.md` for the list of a folder, and that list holds no
properties. The converter writes the file where your vault has none. If you
have one, its properties decide.

- **With properties** it becomes a page of its own, named by `index.name`. A
  new `index.md` lists it first.
- **Without properties** it stays the index. The converter adds links to the
  notes it does not mention.

Each such page gets the property of `index.mark`, by default
`x-origin-index: true`, so that you can tell later what it was. With
`index.type` all of them get one type, such as `map`.

## What readers see of the properties

Each page keeps all properties of its note under `x-origin-properties`. So
readers can see every property of a published note, whether OKF knows it or not.

A misspelled key ends the conversion with a message, so that no note gets out
by mistake.

# Try it into an empty folder

```bash
npm run obsidian -- publish --source <vault> --exclude Templates --target <empty-folder>
```

The output names each note that was left out, each link without a target and
each part that could not be converted. Look into the folder before you go
on. Your vault is not changed.

# Run it as a service

```bash
npm run obsidian -- serve --source <vault> --exclude Templates --title "Garden notes" --id garden-notes
```

The command prints an address. Enter it in the viewer under **Sources**,
**New web service**. The new bundle is visible to admins only, until you
release it under **Visibility of bundles**.

The service answers only programs on the same computer. For others, set a
token in the variable `OKF_PRODUCER_TOKEN` and add `--host 0.0.0.0`. Put
HTTPS in front of it when it leaves your own network.

# Write into a Git repository

```bash
npm run obsidian -- publish --source <vault> --exclude Templates --target https://<host>/<owner>/<repository>.git --path bundles/garden
```

The converter makes one commit when something changed, and none otherwise.
The folder after `--path` belongs to it alone. If it finds a file there that
it did not write, it stops. A token for the repository stands in
`OKF_PRODUCER_TARGET_TOKEN`.

In the viewer, add the repository as a Git source with the same path. To
update it by itself, start the command on a schedule.

# Give notes a lasting id

Without an id a comment belongs to the path of a note. Rename the note, and
the comment stays behind. This command shows which notes have no id yet.

```bash
npm run obsidian -- ids --source <vault>
```

With `--write` it adds the property `okf-id` to each of them. This is the
only command that changes your vault, so make a copy first.

The file `apps/obsidian-okf/README.md` lists every option and what becomes of
each element of a note.
