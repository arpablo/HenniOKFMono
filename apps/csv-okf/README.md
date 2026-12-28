# CSV to OKF

Turns a table in a CSV file into one OKF bundle for the OKF Viewer. Each row
becomes a page. A column can name the folder of a page, link it to other
rows or say who reviewed it.

It needs Node.js 22.18 or newer and `npm ci` in the root of this repository.

## Try it

The folder `example-table` holds a small table and its configuration.

```bash
npm run csv -- publish --source apps/csv-okf/example-table --target <empty-folder>
```

The source is always a folder or a Git repository, never the file itself. It
holds the table and, beside it, the file `csv-okf.json`. When they lie in a
folder of a repository, `--source-path` names it.

`npm run csv -- serve --source <folder>` runs the converter as a web service
instead. `npm run csv -- --help` lists all options, which are those of every
converter on `@okfmono/okf-producer`.

## What the columns mean

Without `csv-okf.json` the first column is the title and all others are listed
on the page. With the file you say more. The guide
[Bring in a CSV file](../../manuals/okf-viewer-documentation/converters/csv-table.md)
describes every key with an example.

## What is not there

- Files of Excel. Save the sheet as "CSV UTF-8" first.
- Several tables in one bundle.
- Lasting concept ids. A row whose title or folder changes gets another
  address, and its comments stay behind.
