---
type: Reference
title: okf-sources
description: Fetching bundles from folders, zip files and Git repositories.
tags: [packages, reference, sources, git]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-sources` brings bundles to the place where they can be read.
[Step 2](../step-2-search.md) shows it with a list of sources.

# Modules

| Module | What it gives |
| --- | --- |
| `source` | `parseSourceList()` reads a list from JSON, `checkSource()` checks one entry. `tokenFromEnvironment()` reads the token of a private repository. |
| `load` | `loadSources()` fetches every source of a list. `bundleRootOf()` tells the index where the files lie, `cleanUpStorage()` removes what is no longer used. |

# Good to know

- A source of the kind `git` needs the program `git` on the computer.
- When fetching fails, the last state stays in use and the reason becomes a
  finding.
