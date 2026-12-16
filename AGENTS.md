# AGENTS.md

Rules and state of knowledge for working in this repository, for people and
agents alike. This file records how work is done here and shows where the
rest of the knowledge is. What is not needed for every task lies under
`context/` and `knowledge/` and is read only when the task requires it.

## Status

Status 2026-12-16: **one application with accounts, the comment mode, MCP, style variants, plugins from the skills of bundles, hazards and embeds.** The packages
`@okfmono/okf`, `@okfmono/okf-scp`, `@okfmono/okf-sources`, `@okfmono/okf-index` and
`@okfmono/okf-react` (with the shared components and a style sheet for
Tailwind CSS 4), `@okfmono/okf-styles` (the style variants and fonts), `@okfmono/okf-plugins` (plugins for Claude Code and Codex from the skills of a bundle), `@okfmono/okf-embeddings` (a semantic search with a local embedding model, off without `OKF_EMBEDDING_MODEL`), and `@okfmono/okf-accounts`, `@okfmono/okf-comments`,
`@okfmono/okf-mcp` and `@okfmono/okf-next` (the roles user, admin and
agent, comments, the MCP endpoint, and their pages in Next.js) carry
`apps/bundle-viewer`, the **OKF Viewer**, a Next.js web application that
shows the bundles from the sources of its library in the data directory,
seeded from a library file (`OKF_LIBRARY`, with folders flat or as an
outline) or from one path (`OKF_BUNDLE`: a bundle, which it opens at once,
a directory of bundles or a zip file; `npm run viewer -- <path>`) and
changed by the admin, sorted into folders. It has a tag
cloud, the graph view, sign-in, comments, `/users`, `/mcp`, `/plugins`, embeds of one page in another, the style
variants an admin chooses at `/settings/styles` and the extensions the admin
switches at `/settings/extensions`; `examples/`
holds twelve example bundles and five that break the rules on purpose.
The bundle `knowledge/` explains the repository; `manuals/` holds a
quickstart, a manual, a guide for publishers and an article for the people who use the viewer. Details in
`context/status.md`, open points below.

## What this repository is

An npm workspace of TypeScript packages for applications that work with
bundles in the Open Knowledge Format (OKF, https://okf.md: folders of
Markdown pages with YAML front matter and an `index.md` per folder). The
packages bring bundles from directories, zip files and Git repositories,
read them and check them against every consumer rule of OKF v0.3, build
and search a SQLite index, and render pages in React with labels in
English and German. They never change a bundle they read.

The packages ship TypeScript source, without a build step; an application
compiles them along with its own code.

## What is where

| Path | Content |
| --- | --- |
| `packages/okf/` | the reading core: front matter, timestamps, actors, the resolver, the metadata model, trust, the outline, the bundle reader, the extension types `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and `OKF-Hazard`, the register of the extensions, the readers of extensions, maps, hazards, embeds, findings; the fixtures in `test/fixtures/bundles/` |
| `packages/okf-scp/` | the OKF Structured Concept Profile as an extension of the reading core: the reader of concept ids, revisions, languages and relations of a bundle |
| `packages/okf-sources/` | the sources of bundles: directory, zip file, Git repository, each with one bundle or several; the list of sources, fetching, unpacking |
| `packages/okf-index/` | the SQLite index: configuration, schema, build, read, search, the views of a reading page |
| `packages/okf-react/` | the React components, their labels in English and German, and the shared style sheet `src/styles.css` for Tailwind CSS 4 |
| `packages/okf-styles/` | the style variants OKF, Standard and Elegant with their style sheet, the fonts Inter, Space Grotesk and JetBrains Mono as files, custom variants with their schema and storage |
| `packages/okf-plugins/` | plugins for Claude Code and Codex from the concepts of the types `OKF-Skill` and `OKF-Plugin`: the files of a plugin, a marketplace, a zip file, the instructions for an agent |
| `packages/okf-accounts/` | accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions, the API keys of agents, in one SQLite file |
| `packages/okf-comments/` | the comments on the pages of a bundle |
| `packages/okf-embeddings/` | local embeddings for a semantic search: a model profile, the encoder on Transformers.js, the vector store, the ranking by meaning |
| `packages/okf-mcp/` | the MCP server over the index, with skills, for agents with an API key |
| `packages/okf-next/` | accounts, comments, style variants, MCP and plugins in Next.js: the environment, server actions, the pages as server components, the routes of the accounts, of the style variants, of MCP and of the plugins |
| `apps/bundle-viewer/` | the web application that shows the bundles from the sources and folders of its library in the data directory, seeded from a library file (`OKF_LIBRARY`) or one bundle (`OKF_BUNDLE`), with the photos of folder and bundle in `public/illustrations/`, Vitest in `test/` and Playwright in `e2e/` |
| `examples/` | twelve example bundles (four of the OKF project, `fina-s1` and its variant `fina-s2` without keys `x-`, their copies `fina-s1-scp` and `fina-s2-scp` with the Structured Concept Profile, and the German translations of these, `fina-s1-scp-de` and `fina-s2-scp-de`, the four in one bundle, `fina-scp-combined`, and `okf-review-skills` with three skills for reviewing a bundle), five bundles `faulty-…` that raise the findings on purpose, their licences and origins, `library.json` for the library with `knowledge/` and the bundles of `manuals/` in its folder Knowledge, and `library-github.json`, the same from GitHub |
| `tests/` | tests across packages, the test of `examples/` and of `knowledge/` |
| `test-support/` | helpers shared by the tests |
| `knowledge/` | the OKF bundle that explains the repository, entry `knowledge/index.md` |
| `manuals/` | six more OKF bundles: `henniokf-quickstart` (beginners), `henniokf-manual` (every role, the installation), `henniokf-publishing` (a guide for people who publish their bundles with the viewer, with a comparison with Obsidian), `introducing-henniokf` (a series of three articles on the viewer, its extensions and the profile), `okf-structured-concept-profile` (the draft of the OKF Structured Concept Profile) and `okf-viewer-extensions` (the types `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and `OKF-Hazard`) |
| `context/` | status, decisions, learnings, inventory |
| `docker/` | the image of the bundle viewer, Compose for a VPS and for Traefik, the backup; `INSTALL.md` at the root describes the installation |
| `.github/workflows/` | the check on every push and pull request, and the image after a green check of `main` |
| `.claude/skills/` | skills for agents: `vps-deploy` (updating the VPS), `article-writing` (the articles of `introducing-henniokf`) and `scp-bundle-authoring` (bundles with the OKF Structured Concept Profile) |

Working files of agents belong in a scratch directory outside the
repository.

## Knowledge under `context/`

These files are **not loaded with this file.** Read them when the task
requires it:

| File | Content | Read when |
| --- | --- | --- |
| `context/status.md` | what exists, with date and decision; what is open | you need to know since when something exists, or you enter something new |
| `context/memory.md` | learned while building: pitfalls, causes of errors, installed versions | you work at a place that caused trouble before (npm, ESLint, the index, tests) or an unexpected error occurs |
| `context/decisions.md` | the decisions of the user (numbered, with date) and the unconfirmed determinations of Claude | you change a determination, want to ask a question that may be decided already, or enter a new decision |
| `context/inventory.md` | every module and test file and what it holds | you look for a function or build something that may exist already |
| `context/writing-rules.md` | the binding rules for prose: no dashes, no semicolons, no colons in articles, sentence length, phrases to avoid, tone | you write or rewrite a page of a bundle, `README.md` or `INSTALL.md` |

New learnings go into `context/memory.md`, new decisions into
`context/decisions.md`, a new status into `context/status.md`, not here.
Here only the date in the section "Status" changes.

## The bundle `knowledge/`

`knowledge/` is an OKF 0.3 bundle that explains the structure and the
packages of this repository, for people and for other language models.
**It is not loaded with this file.** Read it when needed, first the
`index.md` of a folder, then the page:

| Task | Read first |
| --- | --- |
| overview of everything | `knowledge/index.md`, then `knowledge/guide/start-here.md` |
| where a file lies, which package may use which | `knowledge/structure/index.md` |
| change or use a package | its page in `knowledge/packages/` |
| change or run an application | its page in `knowledge/apps/` |
| the behaviour behind a package (OKF, trust, sources, search) | `knowledge/concepts/index.md` |
| a rule of OKF, a finding code, a test | `knowledge/reference/index.md` |
| commands, checks, rules of the work | `knowledge/guide/working-in-the-repository.md` |

Rules:

- The bundle describes how the repository **is**. When a module, an
  export, a behaviour, a command or the structure changes, the affected
  page changes along, its `generated.at` is updated and `knowledge/log.md`
  gets an entry.
- Every page except `index.md` and `log.md` has front matter with `type`,
  `title`, `description`, `tags` and `generated`, and its line in the
  `index.md` of its folder. An `index.md` below the root has no front
  matter. `tests/knowledge.test.ts` reads the bundle with `@okfmono/okf`
  and fails on any finding, a page missing from its `index.md`, or
  incomplete front matter.
- A finding code that is added gets its row in
  `knowledge/reference/findings.md`.
- Names of a network, domains and paths of a single computer stand only as
  placeholders (`<subdomain>.<domain>`).

## Way of working

- **Language:** with the user German. Every file of the repository is
  English: code, comments, identifiers, `knowledge/`, `context/`, commit
  messages. German stands only in `packages/okf-react/src/labels-de.ts`
  and in `apps/*/src/i18n/de.ts`.
  File names lowercase, with hyphens.
- **Writing rules.** Prose of a bundle, `README.md` and `INSTALL.md`
  follows `context/writing-rules.md`: read it before the first sentence.
- **Standalone.** This repository names no other repository as its origin
  and depends on none.
- **Invent nothing.** Statements about a library are checked against its
  documentation or code, statements about a package against its code,
  statements about OKF against https://okf.md.
- **Layers.** A package depends only on packages below it
  (`knowledge/structure/package-graph.md`). What belongs to an application
  (environment, routes, its own records, style) stays out of the
  packages; a package receives it as arguments or through a configuration.
  Accounts, comments and MCP are packages since decision 16.
- **Never change a bundle that is read; never reject one.** Whatever does
  not follow OKF becomes a finding.
- **Every label in both label sets**, English first.
- **Secrets:** never in the repository, a log, a commit or the chat.
- **Write for strangers:** no private names, host names, addresses or
  paths of a single computer.
- **What Claude determines itself** is named to the user explicitly and
  entered in `context/decisions.md` as unconfirmed.
- **Record** decisions, learnings, the inventory and the status in
  `context/`.
- **Commit and push** at the end of a step when everything is green, then
  report. A commit contains only the files that belong to the work: check
  `git status` and add files by name, never blindly `git add -A`.

## Commands

```bash
npm ci              # after a fresh clone; the lock file stays
npm run check       # Prettier, ESLint, TypeScript, Vitest
npm run test        # Vitest only
npm run typecheck   # TypeScript only
npm run format      # Prettier writes all files
npx vitest run packages/okf   # the tests of one package
npm run test:e2e    # the browser tests of the bundle viewer (Playwright)
npm run viewer -- <path>   # the OKF Viewer on a bundle, a directory of
                           # bundles, a zip or a library file; port 3382
OKF_LIBRARY=<file> npm run dev --workspace=apps/bundle-viewer # port 3382
OKF_BUNDLE=<path> npm run dev --workspace=apps/bundle-viewer  # one path
```

## Pitfalls in nearly every change

The full list is in `context/memory.md`.

- **Prettier** excludes Markdown and the fixtures. After writing code run
  `npx prettier --write <files>`, otherwise `npm run check` fails on the
  line width 96.
- **Git sources are tested over `file:`** against local repositories; the
  program `git` must be installed.
- **npm 10 cannot install without the lock file** ("Cannot read properties
  of null (reading 'edgesOut')"). Use `npm ci`; add a dependency with
  `npx npm@11 install <package> -w <workspace>`.
- **The index is configured once** with `configureIndex()`; until then it
  counts as absent. Tests use `setIndex()` of `test-support/helpers.ts` and
  call the function it returns before removing their directory.
- **A new module of `@okfmono/okf-react`** needs its line in `exports` of
  its `package.json`; the other packages export `./*` to `src/*.ts`.
- **A new finding code** needs its label in both label sets; the test of
  the labels checks it.
- **Better Auth stays at 1.7.26 exactly,** with `overrides` for
  `@better-auth/core` and `@better-auth/utils`: two cores in the tree
  break the plugins (`context/memory.md`).
- **Playwright stays at 1.63.0** with the `overrides` entry for
  `playwright-core`; in a cloud container set
  `PLAYWRIGHT_BROWSERS_PATH` to the preinstalled browsers.
- **Stop a server by its port** (`fuser -k <port>/tcp`; `lsof` may not
  see it), never with a broad `pkill`.
- **State shared across Next.js lives on `globalThis`**: Next.js loads a
  package module once per bundle (instrumentation, pages, actions,
  routes).
- **A server action** is declared in the application (`"use server"`);
  it calls the work of `@okfmono/okf-next/actions`.
- **`next dev` may write a block** of rules for agents into this file;
  remove it before a commit.
- **A new class `okf-*`** gets its rule in `packages/okf-react/src/styles.css`,
  which reads only tokens it defines; `tests/styles.test.ts` compiles it.

## Open points

- The bundle viewer is tested with small bundles only, in Chromium only, and
  not with a Git source in the browser. The image of
  `docker/` runs on a VPS with a daily backup as a service; a restore has
  not been tried, and the backups lie on the VPS only (`INSTALL.md`).
- The packages are private and unpublished; whether and how to publish
  them to a registry is open.
- Search: stemming is open.
- Accounts: passkeys are tested only with a virtual authenticator of
  Chromium; no sign-in through
  another provider; e-mail is tested against a local mail server only;
  the old MCP
  transport HTTP+SSE (2024-11-05) is not served; MCP is tested with the
  clients of the SDK only.
- Sources: fetching from GitHub or Gitea over the network and with a token
  is not tested.
