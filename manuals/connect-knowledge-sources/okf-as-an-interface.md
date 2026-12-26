---
type: Guide
title: OKF as an interface
description: Why the viewer reads only OKF, what stands between it and your knowledge, and which of four ways to choose.
tags: [sources, interface, converters]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:50:00Z" }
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

Whatever arrives as OKF gets everything the viewer can do. That includes the
search, the graph, comments, visibility and the access for AI agents. A
converter needs no code for any of it.

# Four ways into the viewer

| Your situation | Way |
| --- | --- |
| You already write OKF | no converter. Use a Git repository or a folder as the source |
| Your notes lie in Obsidian | [the converter for Obsidian](obsidian-vault.md) |
| You have a table as a CSV file | [the converter for CSV files](csv-table.md) |
| You have another format and write TypeScript | [a converter with the framework](write-a-converter.md) |
| You use another language, or your data lies in a running program | [a service of your own](write-a-service.md) |

# Service or repository

A converter can hand over its result in two ways.

| | As a web service | Into a Git repository |
| --- | --- | --- |
| Runs | all the time | once for each update |
| The viewer sees a change | at its next look | after the next run |
| The viewer must reach | your converter | only the repository |
| Keeps earlier states | no | yes, as commits |

A viewer on a server cannot reach a computer at home. In that case the
repository is the simpler way. When both run on one computer or in one
network, the service saves you the runs.

# What makes a good source

- **It says when something changed.** Every bundle has a version. The viewer
  fetches a bundle again only when that text is another one.
- **It keeps its addresses.** The path of a file is the address of its page.
  A converter that names files anew at each run breaks links and loses
  comments.
- **It can give pages a lasting id.** With a concept id of the OKF Structured
  Concept Profile, comments stay with a page that moves to another path. This
  is an offer and no duty.
- **It invents nothing.** A page says who wrote it only when the source
  knows it.
