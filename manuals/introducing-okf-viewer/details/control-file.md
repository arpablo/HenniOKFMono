---
type: Guide
title: The control file
description: The small JSON file beside a table or in a vault that tells a converter what the source means, with a short example for each question it answers.
tags: [converters, json, obsidian, csv, configuration]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# Why a file

A converter knows a format. It does not know your habits. The control file
tells it once, and every later run follows the same rules. It belongs to
the source and never goes into the bundle.

| Source | File |
| --- | --- |
| an Obsidian vault | `obsidian-okf.json` in the root of the vault |
| a table | `csv-okf.json` beside the CSV file |

The file is optional, and so is every key in it. A misspelled key ends the
conversion with a message, so a typing mistake cannot publish a folder by
accident.

# For a vault

| Question | Key |
| --- | --- |
| What stays out? | `exclude` |
| All notes, or only marked ones? | `convert` and `marks` |
| Which type does a note get? | `types` |
| Which notes are maps? | `maps` |
| Which property holds the date of the last change? | `modified` |
| Where does the description come from? | `description` |
| Who wrote and checked a note? | `provenance` |
| What becomes of an `index.md` in the vault? | `index` |

This file shares only notes with the tag `public`, and gives the notes in
the folder Recipes a type of their own.

```json
{
  "convert": "marked",
  "marks": { "tags": ["public"] },
  "types": { "folders": { "Recipes": "Recipe" } }
}
```

# For a table

The keys have the same names where they mean the same. In place of
properties they name columns.

```json
{
  "title": "name",
  "folder": "category",
  "types": { "default": "Software" },
  "description": { "columns": ["purpose"] },
  "maps": [{ "title": "Software by owner", "groupBy": "owner" }]
}
```

Under `provenance` the file also says which column holds the reviewer, and
which word of the table means that a row is deprecated.

# Where every key is described

The **OKF Viewer Documentation** in the same library describes, in its chapter on
converters, every key of both files, with an example and its result.

Back to [part 3](../okf-as-a-contract.md).
