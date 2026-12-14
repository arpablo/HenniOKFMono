---
type: Guide
title: Start here
description: The repository in one page, the four packages in one line each, the rules that matter most, and how to read this bundle as a person or a language model.
tags: [overview, onboarding, agents]
generated: { by: claude-code/2.1.345, at: "2026-12-14T10:30:00Z" }
---

# What this repository is

An npm workspace of four TypeScript packages for applications that work with
OKF bundles, and in `apps/` the application built from them: the
[OKF Viewer](../apps/bundle-viewer.md), which shows the bundles of
configured sources, sorted into folders, or one configured bundle. It has
a tag cloud and the graph view. `examples/` holds twelve example bundles, five bundles that break the rules on purpose, and a library file
that shows them in the OKF Viewer, together with this bundle and the
two handbooks of `manuals/` (a quickstart for beginners and a manual for
every role) and an article that presents the viewer, in the folder
Knowledge.
The packages are consumed as TypeScript source, without a build step: an
application (Next.js, a script run with a TypeScript runner, Vitest)
compiles them along with its own code.

| Package | In one line |
| --- | --- |
| [`@okfmono/okf`](../packages/okf.md) | reads a bundle: front matter, timestamps, actors, the resolver, the metadata model, trust, the outline, findings |
| [`@okfmono/okf-sources`](../packages/okf-sources.md) | brings bundles from a directory, a zip file or a Git repository, one or several per source |
| [`@okfmono/okf-scp`](../packages/okf-scp.md) | reads the OKF Structured Concept Profile of a bundle, as an extension of the reading core |
| [`@okfmono/okf-index`](../packages/okf-index.md) | builds a SQLite index from read bundles, reads it, searches it with facets of trust and lifecycle, gives the graph of a bundle or a page |
| [`@okfmono/okf-react`](../packages/okf-react.md) | renders pages in React: Markdown, trust display, contract card, head line, findings, sources, navigation, "Linked from", search results, the graph of a bundle or a page, the image viewer, the forms of accounts and comments, the choice and the editor of the style variants, with a shared style sheet for Tailwind CSS 4 and labels in English and German |
| [`@okfmono/okf-styles`](../packages/okf-styles.md) | the style variants OKF, Standard and Elegant, three bundled fonts, custom variants an admin makes, and the choice for everyone |
| [`@okfmono/okf-accounts`](../packages/okf-accounts.md) | keeps accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions and the API keys of agents |
| [`@okfmono/okf-comments`](../packages/okf-comments.md) | keeps the comments of users on the pages of a bundle |
| [`@okfmono/okf-embeddings`](../packages/okf-embeddings.md) | ranks pages by meaning with a local embedding model, where an application names one |
| [`@okfmono/okf-mcp`](../packages/okf-mcp.md) | serves the index to agents over MCP, in the protocol 2026-07-28 with skills and in the stateless transport of 2025 |
| [`@okfmono/okf-plugins`](../packages/okf-plugins.md) | makes plugins for Claude Code and Codex from the skills of the bundles, with a marketplace |
| [`@okfmono/okf-next`](../packages/okf-next.md) | joins accounts, comments, style variants and MCP to Next.js: cookie, server actions, pages, the routes of MCP and of the style variants |

# The rules that matter most

- **Never change a bundle you read.** The packages only read bundles.
- **Never reject a bundle.** Whatever does not follow OKF becomes a
  finding; the bundle is still read and shown.
- **One resolver.** Every link, image and path field goes through
  `resolve()` of `@okfmono/okf/resolve`. No address is ever turned into
  a file path.
- **Trust is computed, never stored.** Tier, staleness and lifecycle depend
  on the time; every function takes `now`.
- **Packages depend downwards only**, see the
  [Package graph](../structure/package-graph.md).
- **English** in every file: code, comments, documentation, commit
  messages. German only in `labels-de.ts` and in the German texts of an
  application (`apps/*/src/i18n/de.ts`).

# How to read this bundle

The bundle follows OKF 0.3, so the same rules hold as for every bundle:

- The root `index.md` names the sections; each folder has an `index.md`
  that lists its pages with one line each. Read an `index.md` first, then
  only the pages the task needs.
- Every page starts with front matter: `type` says what kind of page it is
  (`Guide`, `Reference`, `Package`, `Concept`), `description` says in one
  sentence what it holds, `tags` help to find it. The description is meant
  to decide whether to read the page.
- Links are relative paths to other pages; a link to a file of the
  repository is written as code, such as `packages/okf/src/resolve.ts`.
- [Changes](../log.md) lists what changed, newest first.

For a language model with little room: the root `index.md`, this page,
the [Package graph](../structure/package-graph.md) and the page of the
package to work on are enough to start. The repository's `AGENTS.md`
holds the rules of the work; `context/` holds status, decisions and
learnings.
