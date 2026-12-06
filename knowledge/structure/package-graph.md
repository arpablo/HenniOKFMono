---
type: Reference
title: Package graph
description: The four packages in layers, which package may import which, the outside dependencies of each, and what stays outside the packages.
tags: [structure, packages, dependencies, architecture]
generated: { by: claude-code/2.1.337, at: "2026-12-06T12:00:00Z" }
---

# The layers

```
              @okfmono/okf-react
               (React components)
                      |   \
                      |    \
                      |     @okfmono/okf-index           @okfmono/okf-sources
                      |      (SQLite index, search, view)  (directory, zip, Git)
                      |              |                         |
                      +--------------+-------------------------+
                             |
                       @okfmono/okf
                (the reading core, pure Node)
```

A package imports only packages below it:

| Package | May import | Outside dependencies |
| --- | --- | --- |
| `@okfmono/okf` | nothing of the workspace | `js-yaml`, `mdast-util-from-markdown`, `mdast-util-gfm`, `mdast-util-to-string`, `micromark-extension-gfm`; Node's `fs`, `path`, `crypto` |
| `@okfmono/okf-sources` | `@okfmono/okf` | `yauzl`; the program `git` on the computer; Node's `child_process`, `fs`, `crypto` |
| `@okfmono/okf-index` | `@okfmono/okf` | `better-sqlite3` |
| `@okfmono/okf-react` | `@okfmono/okf`, `@okfmono/okf-index` (types and the constants of the facets), `@okfmono/okf-sources` (types and `layoutOf()`) | `react-markdown`, `remark-gfm`, `sigma`, `graphology`, `graphology-layout-forceatlas2` (MIT, loaded in the browser only); `react`, `next` (`next/link`, `next/navigation`, a peer dependency) and Tailwind CSS 4 (`tailwindcss`, a peer dependency, for `styles.css`) from the application |

# What stays outside the packages

These belong to an application and have no place in a package:

- environment variables, the root directory of an instance, where the list
  of sources is kept and when it is read;
- accounts, roles, permissions, sessions;
- routes, pages, the layout and the style sheet of the application (the
  components bring a shared one that it imports and may adjust through
  its tokens);
- records of an instance such as comments, ratings, tags an instance adds
  of its own (the tags in the front matter of a bundle are read by
  `@okfmono/okf-index`), or folders;
- the agent interface (MCP) over the index.

A package receives what it needs of the application as arguments or
through a configuration: `configureIndex()` for the index,
`SourceOptions` for the sources, `RenderContext` and `t` for the
components. `@okfmono/okf-sources` and `@okfmono/okf-index` do not import
each other: a `SourceBundle` has the shape of a `BundleLocation`.
