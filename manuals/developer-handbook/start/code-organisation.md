---
type: Guide
title: How the code is organised
description: The applications, the packages and their layers, and which place a new piece of code belongs to.
tags: [architecture, packages, overview]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# One repository, many workspaces

The repository is an npm workspace. Every folder in `packages/`, in `apps/` and
every step in `tutorial/` has a `package.json` of its own, and they share one
lock file.

| Folder | What lies there |
| --- | --- |
| `packages/` | thirteen packages for reading, indexing, showing and serving bundles |
| `apps/bundle-viewer/` | the OKF Viewer, a Next.js application on these packages |
| `apps/obsidian-okf/`, `apps/csv-okf/` | the two converters |
| `tutorial/` | the code of the [tutorial](../tutorial/what-you-build.md), one folder per step |
| `examples/`, `faulty-examples/` | bundles to try, and bundles that break the rules on purpose |
| `manuals/` | the documentation, this handbook included |
| `tests/`, `test-support/` | tests across several packages, and helpers for all tests |
| `docker/` | the images, the Compose files and the backup |
| `context/` | decisions, learnings and the inventory of every module |

The packages ship their TypeScript source and have no build step. An application
compiles them along with its own code. So a change in a package shows in the
running viewer at once.

# The layers

A package depends only on packages below it.

| Layer | Packages | What they do |
| --- | --- | --- |
| pages | [okf-next](../packages/okf-next.md) | accounts, comments, MCP and plugins as pages and routes of Next.js |
| what people and agents see | [okf-react](../interface/overview.md), [okf-mcp](../packages/okf-mcp.md), [okf-plugins](../packages/okf-plugins.md) | components, the MCP server, plugins from skills |
| the index | [okf-index](../packages/okf-index.md) | search, contents, tags and graph in SQLite |
| reading and fetching | [okf-scp](../packages/okf-scp.md), [okf-sources](../packages/okf-sources.md) | the profile with concept ids, and the sources of bundles |
| the core | [okf](../packages/okf.md) | reads a bundle and names what does not follow OKF |

Four more stand beside these layers.

- [okf-accounts](../packages/okf-accounts.md) knows no other package, and
  [okf-comments](../packages/okf-comments.md) stands on it.
- [okf-styles](../packages/okf-styles.md) stands on the core and holds fonts and
  custom variants.
- [okf-embeddings](../packages/okf-embeddings.md) knows no other package. It gives
  the search by meaning.

[okf-producer](../converters/framework.md) stands on the index and the sources. The
converters use it, and no package imports it.

The exact table, with every outside dependency, is in
`context/package-graph.md`. A test compares it with the imports in the code. An
import upwards therefore fails the check.

# Inside a package

- `src/` holds the modules. A comment at the top of each one says what it is for.
- `test/` holds its tests.
- A module is imported by its path, such as `@okfmono/okf-index/search`.
  There is no module that gives everything at once.
- `packages/okf-react` lists each module in `exports` of its `package.json`. The
  other packages export every file of `src/`.

# Inside the viewer

| Folder in `apps/bundle-viewer/` | What lies there |
| --- | --- |
| `src/app/` | the routes, one folder per address |
| `src/components/` | the components that belong to the viewer alone |
| `src/lib/` | the library, the settings and everything else without markup |
| `src/i18n/` | the words of the viewer in English and German |
| `layouts/` | the [layouts](../layouts/what-a-layout-can-change.md) |
| `e2e/`, `test/` | the browser tests and the tests with Vitest |

# Where does my code go?

| It is | It goes to |
| --- | --- |
| a rule of OKF, or a finding | `packages/okf` |
| a question about all bundles, such as a list or a count | `packages/okf-index` |
| a component that another application could show too | `packages/okf-react` |
| a route, an environment variable or a file of the data directory | the viewer |
| a colour, a font or a picture | a layout |
| another format than OKF | a converter in `apps/` |

A package never reads an environment variable of an application. It gets what it
needs as an argument or through a configuration such as `configureIndex()`.

# The rules of the house

`AGENTS.md` in the root is written for people and for coding agents. It holds the
rules that every change follows. These come up most often.

- A bundle that is read is never changed, and never rejected. What does not
  follow OKF becomes a finding.
- Code, comments and documentation are in English. The interface speaks English
  and German.
- No secret, private name or address of a single computer goes into the
  repository.
