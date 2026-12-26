---
type: Tutorial
title: Write a converter
description: Turn a table of terms into a bundle with the package okf-producer, then run it as a service or into a repository.
tags: [tutorial, converters, packages]
generated: { by: claude-code/2.1.358, at: "2026-12-26T14:15:00Z" }
---

# What you build

You build a converter that turns a table of terms into a glossary with one
page per term. You write how a row becomes a page. The package
`@okfmono/okf-producer` does the rest. It opens the source, computes the
versions, runs the service and writes into repositories.

You work in a clone of the repository of the viewer, with Node.js 22.18 or
newer and after `npm ci`.

# Step 1, the source

Make a folder `terms` anywhere on your computer with the file `terms.csv`.

```csv
term;meaning
Chuck;Holds the workpiece on the lathe.
Tailstock;Supports the free end of a long workpiece.
```

# Step 2, the converter

Make the folder `apps/glossary` in the clone and save this as
`apps/glossary/main.mts`.

```ts
import { runConverter } from "@okfmono/okf-producer/command";
import { type Converter, ProducerError } from "@okfmono/okf-producer/converter";
import { slugify } from "@okfmono/okf/slug";

const glossary: Converter = {
  name: "glossary",
  version: "1.0.0",
  layout: "bundle",
  async convert(source, { id, title, report }) {
    if (!source.has("terms.csv")) throw new ProducerError("The source has no terms.csv.");
    const files: Record<string, string> = {};
    const links: string[] = [];
    const rows = source.text("terms.csv").split(/\r?\n/).slice(1).filter(Boolean);
    for (const row of rows) {
      const [term, meaning] = row.split(";");
      const file = `${slugify(term)}.md`;
      if (!meaning || file in files) {
        report(`left out the row "${row}"`, "terms.csv");
        continue;
      }
      // JSON is valid YAML, so a colon or a quote in a term does no harm.
      const head = `type: Term\ntitle: ${JSON.stringify(term)}`;
      files[file] = `---\n${head}\n---\n\n${meaning}\n`;
      links.push(`* [${term}](${file})`);
    }
    const head = `okf_version: "0.3"\ntitle: ${JSON.stringify(title ?? "Glossary")}`;
    files["index.md"] = `---\n${head}\n---\n\n${links.join("\n")}\n`;
    return [{ id: id ?? "glossary", files }];
  },
};

const options = { command: "node apps/glossary/main.mts" };
process.exitCode = await runConverter(glossary, process.argv.slice(2), options);
```

| Part | What it does |
| --- | --- |
| `name`, `version` | belong to the version of each bundle. Raise `version` when your converter writes other pages than before, and every viewer fetches them |
| `layout` | `bundle` for one bundle, `collection` for several, each in a folder of its own |
| `source` | the files of the source with `files`, `has()`, `text()` and `copy()` for pictures |
| `report()` | tells the person at the terminal what was left out |
| `ProducerError` | stops with a reason. Nothing is written, and a service keeps its last state |

# Step 3, look at the result

```bash
node apps/glossary/main.mts publish --source <path>/terms --target <empty-folder>
```

The command writes the bundle, checks it against OKF 0.3 and lists the
findings. Run it a second time, and it says `Nothing changed.`

# Step 4, hand it over

The same converter runs both ways, without another line of code.

```bash
node apps/glossary/main.mts serve --source <path>/terms
node apps/glossary/main.mts publish --source <path>/terms --target https://<host>/<owner>/<repository>.git --path bundles/glossary
```

The first starts a service for the viewer. The second makes a commit in a
folder of a repository. `--source` may be the address of a Git repository too, and `--source-path` one folder in it.
`node apps/glossary/main.mts --help` lists all options.

| Variable | Token for |
| --- | --- |
| `OKF_PRODUCER_SOURCE_TOKEN` | a private repository as the source |
| `OKF_PRODUCER_TARGET_TOKEN` | a repository as the target |
| `OKF_PRODUCER_TOKEN` | whoever reads the service |

# Rules that save trouble

- **The same source gives the same files.** No current time and no random
  value belongs in a page.
- **A page keeps its file name.** Here it comes from the term. A row number
  would move every page when someone adds a row at the top.
- **Name what you leave out.** A reader of the bundle cannot see what is
  missing.

# Go on from here

- [Make better pages](better-pages.md) adds folders, links, pictures and
  provenance.
- [Test a converter](test-a-converter.md) finds mistakes before your readers
  do.
- [Prepare a converter for Docker](converter-for-docker.md) puts it into an image.
- [The framework for converters](converter-reference.md) lists every field and
  option.

The converters in `apps/csv-okf` and `apps/obsidian-okf` are larger examples.
