# Package graph

## The layers

```
                         @okfmono/okf-next
                  (Next.js: cookie, actions, pages, routes)
                 /           |              \
   @okfmono/okf-react   @okfmono/okf-mcp     |
   (React components)   (MCP server)         |
      |  \   \              |                |
      |   @okfmono/okf-styles (variants, fonts)
      |      \              |                |
      |       +------+      |     @okfmono/okf-comments
      |              |      |          |
      |   @okfmono/okf-index           |      @okfmono/okf-sources
      |   (SQLite index, search, view) |      (directory, zip, Git)
      |              |                 |               |
      |              |      @okfmono/okf-accounts      |
      |              |      (Better Auth: accounts,    |
      |              |       roles, API keys; no       |
      |              |       workspace package below)  |
      +--------------+---------------------------------+
                     |
               @okfmono/okf
        (the reading core, pure Node)
```

`@okfmono/okf-scp` is not in the drawing: it stands on `@okfmono/okf`,
and `@okfmono/okf-index` stands on it.
`@okfmono/okf-plugins` is not in the drawing: it stands on
`@okfmono/okf-index` beside `@okfmono/okf-mcp`, and `@okfmono/okf-next`
imports it.
`@okfmono/okf-producer` is not in the drawing: it stands on
`@okfmono/okf-index` and `@okfmono/okf-sources`, for the converters in
`apps/` and the check of a bundle in the viewer. No package imports it.

A package imports only packages below it. `tests/package-graph.test.ts`
compares this table with the imports in `src/` and with the dependencies in
every `package.json`:

| Package | May import | Outside dependencies |
| --- | --- | --- |
| `@okfmono/okf` | nothing of the workspace | `js-yaml`, `mdast-util-from-markdown`, `mdast-util-gfm`, `mdast-util-to-string`, `micromark-extension-gfm`; Node's `fs`, `path`, `crypto`, `zlib` |
| `@okfmono/okf-sources` | `@okfmono/okf` | `yauzl`; the program `git` on the computer; Node's `child_process`, `fs`, `crypto` |
| `@okfmono/okf-scp` | `@okfmono/okf` | Node's `crypto` |
| `@okfmono/okf-index` | `@okfmono/okf`, `@okfmono/okf-scp` | `better-sqlite3` |
| `@okfmono/okf-accounts` | nothing of the workspace | `better-auth` 1.7.26 with `@better-auth/api-key` and `@better-auth/passkey`, `better-sqlite3`; Node's `crypto`, `fs`, `path` |
| `@okfmono/okf-comments` | `@okfmono/okf-accounts` | `better-sqlite3` (the database of the accounts) |
| `@okfmono/okf-embeddings` | nothing of the workspace | `@huggingface/transformers` 3.8.1 with `onnxruntime-node` 1.21 (imported only when an encoder is made), `better-sqlite3`; Node's `crypto`, `fs`, `path` |
| `@okfmono/okf-styles` | `@okfmono/okf` | `zod` 4; Node's `fs`, `path`; the font files of Inter, Space Grotesk and JetBrains Mono (SIL OFL 1.1) |
| `@okfmono/okf-mcp` | `@okfmono/okf`, `@okfmono/okf-index` | `@modelcontextprotocol/server` 2.4, `zod` 4 |
| `@okfmono/okf-plugins` | `@okfmono/okf`, `@okfmono/okf-index` | Node's `crypto`, `path` |
| `@okfmono/okf-producer` | `@okfmono/okf`, `@okfmono/okf-index` (the check), `@okfmono/okf-sources` | the program `git` on the computer; Node's `crypto`, `fs`, `http`, `path` |
| `@okfmono/okf-react` | `@okfmono/okf`, `@okfmono/okf-index` (types and the constants of the facets), `@okfmono/okf-sources` (types and `layoutOf()`), `@okfmono/okf-accounts` (types and the constants of `roles`), `@okfmono/okf-comments` (types and `mayChange()`), `@okfmono/okf-styles` (the model of the variants) | `better-auth` and `@better-auth/passkey` (the client in the browser), `react-markdown`, `remark-gfm`, `sigma`, `graphology`, `graphology-layout-forceatlas2` (MIT, loaded in the browser only); `react`, `react-dom` and `next` (`next/link`, `next/navigation`; peer dependencies) and Tailwind CSS 4 (`tailwindcss`, a peer dependency, for `styles.css`) from the application |
| `@okfmono/okf-next` | `@okfmono/okf`, `@okfmono/okf-index` (the values of the facets, for the descriptions), `@okfmono/okf-accounts`, `@okfmono/okf-comments`, `@okfmono/okf-mcp`, `@okfmono/okf-plugins`, `@okfmono/okf-react`, `@okfmono/okf-styles` | `zod` 4; `next` and `react` from the application (peer dependencies) |

## What stays outside the packages

These belong to an application and have no place in a package:

- environment variables, the root directory of an instance, where the list
  of sources is kept and when it is read; the packages of accounts and the
  setup of `@okfmono/okf-next` receive the data directory as an argument;
- routes, pages, the layout and the style sheet of the application (the
  components bring a shared one that it imports and may adjust through
  its tokens; `@okfmono/okf-next` brings pages as components, which the
  application places on its routes);
- the server actions themselves: a file with `"use server"` must belong to
  the application, which calls the actions of `@okfmono/okf-next` from it;
- records of an instance other than accounts and comments, such as
  ratings, tags an instance adds of its own (the tags in the front matter
  of a bundle are read by `@okfmono/okf-index`), or folders.

Accounts, roles, sessions, comments and the MCP endpoint were first kept
out of the packages; since 2026-12-06 every future application shall
have them, so they are packages (decision 16 in `context/decisions.md`).

A package receives what it needs of the application as arguments or
through a configuration: `configureIndex()` for the index,
`configureAccounts()` (through `setUpInstance()`) for the accounts,
`configureStyles()` (through `configureInstance()`) for the style variants,
`SourceOptions` for the sources, `RenderContext` and `t` for the
components, `OkfMcpOptions` for the MCP server.
`@okfmono/okf-sources` and `@okfmono/okf-index` do not import
each other: a `SourceBundle` has the shape of a `BundleLocation`.
