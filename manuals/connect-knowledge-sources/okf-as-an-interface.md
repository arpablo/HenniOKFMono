---
type: Guide
title: OKF as an interface
description: Why the viewer reads only OKF, what each side of the interface has to do, how a change gets through, and which way fits your source.
tags: [sources, interface, converters]
generated: { by: claude-code/2.1.358, at: "2026-12-26T13:45:00Z" }
---

# One language in the middle

OKF is a format for files. It also works as an agreement between two
programs. One program knows your notes, your table or your wiki. The other
shows knowledge to readers and agents. When both speak OKF, neither has to
know the other.

```
notes    ─┐
table    ─┼─  converter  ──  OKF  ──  viewer  ──  readers, agents
database ─┘
```

Think of a socket in the wall. The power station knows nothing about your
lamp, and the lamp knows nothing about the power station. Both keep to the
shape of the plug.

Without such an agreement, every viewer would need code for every format.
With it, a new format needs one converter, and every program that reads OKF
can use the result.

# What each side does

| The converter | The viewer |
| --- | --- |
| reads the source in its own format | never sees that format |
| decides what becomes a page and where it lies | shows the pages with contents, search and graph |
| gives each page a type, a title and links | builds filters, tag cloud and the list of pages that link here |
| says who wrote and checked a page, if the source knows it | shows the trust badge |
| says which state of the bundle this is | fetches only what changed |
| leaves out what nobody should see | decides who may read the bundle |

Comments, visibility and the access for AI agents need no work in the
converter. When the viewer learns something new, every converted bundle gets it.

# What crosses the interface

Three things go from the converter to the viewer.

1. **The bundle.** A folder of Markdown pages with front matter, an
   `index.md` in each folder, and the pictures the pages use.
2. **Its name.** A short id such as `garden` that never changes. It is part
   of the address of every page.
3. **Its version.** A text that is another one whenever the content is another
   one.

This is the row of a table before and after.

```csv
name,category,purpose,status,replaced_by
Skype,Communication,Video calls,retired,Zoom
```

```markdown
---
type: Software
title: Skype
description: Video calls
status: deprecated
superseded_by: zoom.md
---

* **Replaced by:** [Zoom](zoom.md)
```

The viewer does not know that this was a table. It sees a page that is
deprecated and has a successor, and it shows a notice with a link.

# The way back is closed

Knowledge flows in one direction. You change the note or the row, the
converter runs, and the page changes. Nobody edits the converted page, because
the next run would write over it. The viewer never writes into your source.

What readers add, such as comments and ratings, stays in the viewer. It hangs
on the address of the page. So a converter has to keep addresses stable.

# How a change gets through

There are three ways to hand over a bundle.

| | As a web service | Into a Git repository | Into a folder |
| --- | --- | --- | --- |
| The converter runs | all the time | once for each update | once for each update |
| Readers see a change | about a minute later | after the next run | after the next run |
| The viewer must reach | the converter | only the repository | the folder, on the same server |
| Keeps earlier states | no | yes, as commits | no |

Every converter built with the framework of the repository can do all three,
without a line of code for it.

A viewer on a server cannot reach a computer at home. In that case the
repository is the simpler way. When both run on one computer or in one
network, the service saves you the runs. In Docker, the service is the usual
way.

# Which way fits you

**You run a viewer and want to connect a source.**

| Your situation | Way |
| --- | --- |
| You already write OKF | no converter. Use a Git repository or a folder as the source |
| Your notes lie in Obsidian | [the converter for Obsidian](obsidian-vault.md) |
| You have a table as a CSV file | [the converter for CSV files](csv-table.md) |
| Your viewer runs in Docker | [the converters as services](converters-in-docker.md) |
| Someone gave you a converter | [Connect a converter](connect-a-converter.md) |

**You write programs and have another format.**

| Your situation | Way |
| --- | --- |
| You write TypeScript, and the source is files | [a converter with the framework](write-a-converter.md) |
| You use another language, or the data lies in a running program | [a service of your own](write-a-service.md) |

# What makes a good source

- **It says when something changed.** The viewer fetches a bundle again only
  when its version is another one.
- **It keeps its addresses.** A converter that names files anew at each run
  breaks links and loses comments.
- **It can give pages a lasting id.** With a concept id of the OKF Structured
  Concept Profile, comments stay with a page that moves to another path. This
  is an offer and no duty.
- **It names what it left out.** Readers cannot see what is missing.
- **It invents nothing.** A page says who wrote it only when the source
  knows it.
