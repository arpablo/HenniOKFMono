---
type: Reference
title: Package graph
description: The four packages in layers, which package may import which, the outside dependencies of each, and what stays outside the packages.
tags: [structure, packages, dependencies, architecture]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# The layers

```
              @okfmono/okf-react            @okfmono/okf-knowledge-base
               (React components)            (import, maps)
                      |   \                     /        |
                      |    \                   /         |
                      |     @okfmono/okf-index           |
                      |      (SQLite index, search, view)|
                      |              |                   |
                      +--------------+-------------------+
                                     |
                               @okfmono/okf
                        (the reading core, pure Node)
```

A package imports only packages below it:

| Package | May import | Outside dependencies |
| --- | --- | --- |
| `@okfmono/okf` | nothing of the workspace | `js-yaml`, `mdast-util-from-markdown`, `mdast-util-gfm`, `mdast-util-to-string`, `micromark-extension-gfm`; Node's `fs`, `path`, `crypto` |
| `@okfmono/okf-index` | `@okfmono/okf` | `better-sqlite3` |
| `@okfmono/okf-knowledge-base` | `@okfmono/okf`, `@okfmono/okf-index` (only `maps.ts`) | `mdast-util-to-string` |
| `@okfmono/okf-react` | `@okfmono/okf`, `@okfmono/okf-index` (the type `Markers` only) | `react-markdown`, `remark-gfm`; `react` and `next/link` from the application |

`import.ts` and `links.ts` of `@okfmono/okf-knowledge-base` need only
`@okfmono/okf`: the import works on two directories and knows no index.

# What stays outside the packages

These belong to an application and have no place in a package:

- environment variables, the root directory of an instance, where bundles
  come from (directory, Git);
- accounts, roles, permissions, sessions;
- routes, pages, the layout and style sheets;
- records of an instance such as comments, ratings, tags or folders;
- the agent interface (MCP) over the index.

A package receives what it needs of the application as arguments or
through a configuration: `configureIndex()` for the index, `RenderContext`
and `t` for the components, `ImportOptions` for the import.
