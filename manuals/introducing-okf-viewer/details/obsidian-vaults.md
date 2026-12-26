---
type: Guide
title: Obsidian vaults as bundles
description: What the converter for Obsidian makes of links, embeds, callouts and properties, how private notes stay out, and which parts of a vault it cannot convert.
tags: [obsidian, vault, converters, wikilinks]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# From notes to pages

The converter reads the [vault](../glossary.md#vault) and writes a bundle
beside it. The vault stays as it is.

| In Obsidian | In the bundle |
| --- | --- |
| `[[Note]]` | a link with the path to the page |
| `![[Note]]` on a line of its own | an [embed](embeds.md) |
| `![[picture.png]]` | the image |
| a callout | one of five alerts, note, tip, important, warning or caution |
| `==marked==` | bold text |
| `#tag` | a tag of the page |
| `%%remark%%` | nothing, it is removed |
| properties | kept under `x-origin-properties` |

# How a link finds its note

A link in Obsidian often names no folder. The converter looks through the
whole vault. When several notes share a name, the one in the root comes
first, then the one beside the page. A link to a note that does not exist
becomes plain text, and the output names it.

# A note as a map

Many vaults have a note that leads to all the others. The converter can
turn it into a [map](maps.md). Its text stays as the author wrote it.

![The note Home of a vault as a map in the OKF Viewer, with a tip and links under headings](../images/obsidian-map.png)

The order of the links becomes the order of reading, and the headings
between them become groups in the contents.

![A note read along the map Home, with the groups of the map in the contents](../images/obsidian-note.png)

# What stays private

Without a word from you every note goes along. There are four ways to keep
something out.

- the property `publish: false` in a note
- a folder under `exclude` in the [control file](control-file.md)
- the setting that only marked notes are converted
- a remark between `%%` signs

All properties of a published note can be seen by readers, so look through
them first.

# How to run it

```bash
npm run obsidian -- publish --source <vault> --target <empty-folder>
```

The output names every note that was left out and every part that could not
be converted.

# What does not work

| Part of a vault | What happens |
| --- | --- |
| Canvas, Bases, Excalidraw | left out |
| lists made by Dataview, Tasks and similar plugins | the query stays as a block of code and does not run |
| formulas | stay as text |
| the size of an image | is lost |
| a link to a single paragraph | leads to the page |

This is a first version. A vault of plain notes with links comes across
well. A vault built around dynamic lists does not.

Back to [part 3](../okf-as-a-contract.md).
