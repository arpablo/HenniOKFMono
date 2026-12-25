---
type: Reference
title: okf-producer
description: What a converter from another format to OKF needs besides that format, such as a web service and writing into a repository.
tags: [packages, reference, converter, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-25T16:00:00Z" }
---

`@okfmono/okf-producer` runs a converter that turns another format into OKF.
The converter only says how a file becomes a page. The package opens the
source, delivers the bundles to a viewer or writes them into a repository.
The tutorial does not use it. The converter for Obsidian in
`apps/obsidian-okf` is an example.

# Modules

| Module | What it gives |
| --- | --- |
| `converter` | The types of a converter, of the files it reads and of the bundles it gives back. A converter throws `ProducerError` with a reason for the user. |
| `command` | `runConverter()` gives a converter its command line with `serve` and `publish`. |
| `source` | `openSource()` opens a folder or a Git repository, with the time each file last changed. |
| `produce` | `produce()` runs the converter, checks its bundles and works out their versions. |
| `serve` | `serve()` starts the web service that a viewer reads as a source. |
| `publish` | `publish()` writes the bundles into a folder or as one commit into a Git repository. |
| `check` | `checkSources()` gives the findings of sources without a viewer, and `checkReport()` prints them. |

# A converter

This one makes a page from every text file.

```ts
import { runConverter } from "@okfmono/okf-producer/command";
import type { Converter } from "@okfmono/okf-producer/converter";

const converter: Converter = {
  name: "texts",
  version: "1.0.0",
  layout: "bundle",
  async convert(source) {
    const files: Record<string, string> = {
      "index.md": '---\nokf_version: "0.3"\ntitle: Texts\n---\n\n# Texts\n',
    };
    for (const { path } of source.files.filter((f) => f.path.endsWith(".txt"))) {
      const title = JSON.stringify(path);
      files[`${path}.md`] = `---\ntype: Note\ntitle: ${title}\n---\n\n${source.text(path)}`;
    }
    return [{ id: "texts", files }];
  },
};

process.exitCode = await runConverter(converter, process.argv.slice(2), { command: "texts" });
```

# Good to know

- The same source must give the same files. A time of the conversion in a
  page would make every run a change.
- `publish` keeps one folder of the target for itself. It stops when it
  finds a file there that it did not write.
- `serve` answers only this computer, unless a token is set in
  `OKF_PRODUCER_TOKEN`.
- Tokens stand in environment variables, never on the command line.
