---
type: Reference
title: The framework for converters
description: What a converter gets and gives back, the rules for its files, the options and variables of its command line, and what the framework does by itself.
tags: [reference, converters, packages]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:00:00Z" }
---

`@okfmono/okf-producer` runs a converter that turns another format into OKF. The
converter only says how a file becomes a page. The package opens the source,
delivers the bundles to a viewer or writes them into a repository. The converters in
`apps/obsidian-okf` and `apps/csv-okf` are the examples.

# The converter

An object of the type `Converter` from `@okfmono/okf-producer/converter`.

| Field | Meaning |
| --- | --- |
| `name` | lowercase letters, digits and hyphens |
| `version` | part of the version of every bundle. Raise it when the pages come out differently |
| `layout` | `"bundle"` for exactly one bundle, `"collection"` for several |
| `convert(source, options)` | reads the source and gives back a list of bundles |

# The source

| Field | Meaning |
| --- | --- |
| `name` | the name of the folder or repository. With `--source-path` the last folder of the path |
| `files` | all files with `path`, `size` and `changedAt`, sorted by path |
| `has(path)` | whether there is a file of this path |
| `text(path)` | its content as text |
| `copy(path)` | its content for a bundle, without reading it |

- Paths use `/`, also on Windows.
- With `--source-path` they start at this folder. A converter sees nothing
  outside of it.
- Hidden files, links and everything under `--exclude` are not in the list.
- `changedAt` is the time of the file. In a Git repository it is the time of the
  last commit that changed it.

# The options

| Field | Meaning |
| --- | --- |
| `author` | the actor of `--author`, or `null` |
| `id`, `title` | those of `--id` and `--title`, or `null`. Only for the layout `bundle` |
| `report(text, file?)` | names something that was lost. It appears in the output |

# A bundle

| Field | Meaning |
| --- | --- |
| `id` | the lasting name, of lowercase letters, digits and single hyphens, at most 100 characters |
| `files` | the content by path, as a text, a `Buffer` or the result of `copy()` |
| `changedAt` | when the content last changed. Optional, only to show |

The run stops with a reason when a bundle breaks one of these rules.

- It holds at least one Markdown file.
- No path is hidden, absolute or leads out with `..`.
- No two paths differ only in upper and lower case. macOS and Windows would
  lose one of them.
- No id appears twice, and there is at least one bundle.

The same source must give the same files. A time of the conversion in a page
would make every run a change.

# Failing

Throw a `ProducerError` with a sentence a person understands. The command ends
with exit code 1 and writes nothing. A service answers 503, so the viewer
keeps its last state. Every other error counts as a mistake in the program.

# The command line

`runConverter(converter, argv, { command })` gives a converter its commands and
returns the exit code. `command` is how the help calls it.

| Option | For | Meaning |
| --- | --- | --- |
| `--source` | both | a folder, or the `https://` address of a Git repository |
| `--source-path` | both | a folder in the source that is converted in place of the whole |
| `--source-branch` | both | the branch or tag of a repository as the source, else its default branch |
| `--exclude` | both | a folder to leave out, more than once if needed. It counts from `--source-path` |
| `--author` | both | who wrote the source, such as `human:anna` |
| `--id`, `--title` | both | the lasting name and the title of the bundle |
| `--host` | `serve` | the address to listen on, `127.0.0.1` by default. Any other one needs a token |
| `--port` | `serve` | 3390 by default |
| `--format` | `serve` | `directory` by default, or `zip` |
| `--target` | `publish` | a folder, or the address of a Git repository |
| `--path` | `publish` | the folder in the target, not in the source. Required for a repository |
| `--branch` | `publish` | the branch of the target, else the default branch of the repository |

| Variable | Token for |
| --- | --- |
| `OKF_PRODUCER_SOURCE_TOKEN` | a private repository as the source |
| `OKF_PRODUCER_TARGET_TOKEN` | a repository as the target |
| `OKF_PRODUCER_TOKEN` | whoever reads the service |

# What `serve` does

- The list of bundles stands at `/okf/bundles`.
- Each request for the list looks at the source. It converts only when a file
  has another size or time, or the repository another commit. With
  `--source-path` only a commit that changed this folder counts.
- When a conversion takes longer than five seconds, the list answers with the
  state before. Without one it answers 503.
- The last three versions of a bundle stay available, so a viewer that is
  still fetching gets all files of one state.

# What `publish` does

- It writes only files that changed.
- A hidden file `.okf-producer.json` in the target names what belongs to the
  converter. Only those files are removed later.
- In a repository it makes one commit, or none when nothing changed. It never
  forces a push. When someone else pushed meanwhile, it starts again from there, up to
  three times.
- It checks the result against OKF 0.3 and prints the findings.

# The modules

The parts can be used on their own, such as in a test.
[Test a converter](test-a-converter.md) shows them in use.

| Module | What it gives |
| --- | --- |
| `converter` | The types of a converter, of the files it reads and of the bundles it gives back, and `ProducerError`. |
| `command` | `runConverter()` gives a converter its command line with `serve` and `publish`. |
| `source` | `openSource()` opens a folder or a Git repository, with the time each file last changed. |
| `produce` | `produce()` runs the converter, checks its bundles and works out their versions. |
| `serve` | `serve()` starts the web service that a viewer reads as a source. |
| `publish` | `publish()` writes the bundles into a folder or as one commit into a Git repository. |
| `check` | `checkSources()` gives the findings a viewer would show, with `rules` also those of the rules for all bundles, and `checkReport()` prints them. |
