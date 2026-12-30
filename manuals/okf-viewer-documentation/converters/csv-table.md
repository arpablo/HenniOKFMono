---
type: Guide
title: Bring in a CSV file
description: Turn a table into a bundle with a page for each row, and say with a small file which column is the title, the folder, a link or the review.
tags: [csv, converters, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-30T09:15:00Z" }
---

# What you get

Many offices keep a list of their software in a table. This one has three
rows.

```csv
name,category,purpose,owner,status,replaced_by,last_changed,last_reviewed
Slack,Communication,Team chat,Anna Miller,active,,2026-10-30,2026-11-03
Zoom,Communication,Video calls,Ben Carter,active,,2026-12-08,2026-10-20
Skype,Communication,Video calls,Anna Miller,retired,Zoom,2026-05-12,2026-05-12
```

The converter makes a page of each row. Skype becomes a page in the folder
Communication. The viewer marks it as deprecated, leads to Zoom and shows
that Anna Miller reviewed it. The row for Zoom changed after its review, so
that review no longer counts.

# Prepare the folder

You need a clone of the repository of the viewer, Node.js 22.18 or newer
and one run of `npm ci`, as for [Obsidian](obsidian-vault.md#before-you-start).

Put the table into a folder of its own as `software.csv`. Its first line names
the columns. From Excel, save it as "CSV UTF-8". Commas, semicolons, tabs and
vertical bars between the cells are recognized.

# Say what the columns mean

Save this beside the table as `csv-okf.json`.

```json
{
  "bundle": { "title": "Our Software" },
  "title": "name",
  "folder": "category",
  "types": { "default": "Software" },
  "description": { "columns": ["purpose"] },
  "body": { "facts": ["owner", "last_reviewed"] },
  "maps": [{ "title": "Software by owner", "groupBy": "owner" }],
  "modified": ["last_changed"],
  "provenance": {
    "actors": {
      "Anna Miller": "human:anna.miller",
      "Ben Carter": "human:ben.carter"
    },
    "verifiedBy": ["owner"],
    "verifiedAt": ["last_reviewed"],
    "status": ["status"],
    "statusMap": { "active": "stable", "retired": "deprecated" },
    "supersededBy": ["replaced_by"]
  }
}
```

Every key is optional. Without the file the first column is the title, and
all other columns are listed on the page.

# Run it

```bash
npm run csv -- publish --source <folder> --target <empty-folder>
```

The output names each row that was left out and each value that could not be
used, with its line in the table. It also names Zoom, because no review of that row
counts any more. Your table is not changed.

To connect the result with a viewer, run `npm run csv -- serve --source <folder>`
as a service, or give `publish` the address of a Git repository. Both work as
described for [Obsidian](obsidian-vault.md#run-it-as-a-service). In Docker,
[a service of the Compose files](converters-in-docker.md#for-a-table) does it.

The table can also lie in a folder of a Git repository.

```bash
npm run csv -- serve --source https://<host>/<owner>/<repository>.git --source-path tables/software
```

`csv-okf.json` lies in the same folder. `--source-branch` chooses a branch or
a tag.

# All keys

Where a key takes a list of columns, one column may stand without brackets.

| Key | Default | Meaning |
| --- | --- | --- |
| `table.file` | the only CSV file | the table, when the folder holds several |
| `table.delimiter` | found in the first line | the character between two cells |
| `table.lists` | `";"` | what stands between several values in one cell |
| `bundle.title`, `bundle.description` | the name of the folder, none | title and description of the bundle |
| `title` | the first column | the title of a page. Its address is made from it |
| `folder` | none | the column whose value is the folder of a page |
| `types.default` | `"Concept"` | the type of a row without one |
| `types.column` | none | the column with the type of a row |
| `types.rename` | none | a new name for a type of the table |
| `tags` | none | columns whose values become tags |
| `description.columns` | none | the description. The first column with a text counts |
| `resource` | none | the address of the thing itself, such as its website |
| `body.text` | none | columns whose cells are the text of the page, written in Markdown |
| `body.facts` | all without another place on the page | columns listed below the text with their names |
| `links` | none | columns that hold titles of other rows. They become links in the facts |
| `maps` | none | maps with `title`, `groupBy` and an optional `description` |
| `modified` | the time of the file | the date of the last change of a row |
| `provenance` | see below | who reviewed a row, and what state it is in |

- Upper and lower case do not matter in names of columns, titles and values.
- A column that the table does not have ends the conversion with a message. So
  does an unknown key.
- A date is written as `2026-01-31`. Other forms are named in the output and
  not used.
- A row with more cells than columns is left out, since a comma without quotes
  has probably moved its values.

Each map groups all rows by the values of one column, in alphabetical order.
Rows without a value stand in a group at the end.

The page keeps all cells of its row under `x-origin-properties`, and readers
can see them. Remove a column that nobody else should read before you publish.

# Provenance

| Key | Fills in OKF |
| --- | --- |
| `author` | who is named for a row without `generatedBy`. An `--author` on the command line comes first |
| `generatedBy` | `generated.by`, who wrote the row |
| `verifiedBy`, `verifiedAt` | `verified`, who reviewed it and when. It needs both |
| `sources` | `sources`, addresses or names of books |
| `status` | `status`, translated by `statusMap` into `draft`, `stable` or `deprecated` |
| `staleAfter` | `stale_after`, from when a page is due for review |
| `supersededBy` | `superseded_by`, the title of the row that replaces a deprecated one |

A name such as Anna Miller is no actor of OKF. List it under `actors`. A name
that is not listed is reported and left out.

A review counts only when it is not older than the last change. Name the
column with the last change under `modified`. Without it the time of the file
applies, and every edit of the table would make all reviews outdated.

Do not name the column of the review there. The two dates would always be the
same, and an old review would go on counting for a row that changed since.
Whoever edits a row also enters the new date in the column with the last
change.
