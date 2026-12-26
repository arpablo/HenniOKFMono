---
type: Guide
title: Tables as bundles
description: How the converter for CSV files turns every row of a table into a page, with folders, links, maps and reviews taken from the columns.
tags: [csv, tables, converters, maps]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# One row, one page

The converter reads a table saved as a CSV file. Excel offers this as "CSV
UTF-8". The first line names the columns, and every other line becomes a
page.

| In the table | On the page |
| --- | --- |
| the name of the tool | the title and the address |
| the category | the folder |
| the purpose | the description |
| the owner and the date of the review | the badge Human-reviewed |
| "retired" | the notice that the page is deprecated |
| the name of the replacement | a link to its page |
| every other column you choose | a list of facts below the text |

![The page Skype in the OKF Viewer, marked as deprecated, with a link to Zoom and the badge Human-reviewed](../images/csv-page.png)

# Maps from a column

A column can also group the rows. The example list has a map by task and
one by owner. Both are made anew on every run, so a new row appears in them
by itself.

![The map Software by task, with the tools grouped under Communication, Customers and further headings](../images/csv-map.png)

# How to run it

Put the table into a folder of its own, with a
[control file](control-file.md) named `csv-okf.json` beside it. Then run
the converter from a clone of the repository of the viewer.

```bash
npm run csv -- publish --source <folder> --target <empty-folder>
```

The table is never changed. The output names each row that was left out and
each value that could not be used, with its line.

# Good to know

- Every cell stays with the page, and readers can see it. Remove a column
  that nobody else should read before you publish.
- A date is written as `2026-01-31`. Other forms have more than one
  reading, so the converter names them and does not use them.
- A review older than the last change of its row does not count.

# What is missing

One run reads one table. Excel files are not read directly. Pages have no
lasting id yet, so a renamed row gets a new address and leaves its comments
behind.

Back to [part 3](../okf-as-a-contract.md).
