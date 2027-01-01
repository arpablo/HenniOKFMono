# AGENTS.md

Rules and state of knowledge for working in this repository, for people and
agents alike. This file records how work is done here and shows where the
rest of the knowledge is. What is not needed for every task lies under
`context/` and is read only when the task requires it.

## Status

Status 2027-01-01: **one application with accounts, the comment mode, MCP, style variants, plugins from the skills of bundles, hazards, embeds, a shared vocabulary for types and tags and rules a bundle states itself.** The packages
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
switches at `/settings/viewer`; `examples/`
holds eight example bundles, a selection of those in the repository HenniOKFExamples, `faulty-examples/` five that break the
rules on purpose.
`manuals/` holds an entry point for newcomers, the documentation of the viewer, a series of seven articles that
introduce it, two specifications and a handbook for developers. Details in
`context/status.md`, open points below.

## What this repository is

An npm workspace of TypeScript packages for applications that work with
bundles in the Open Knowledge Format (OKF, https://okf.md: folders of
Markdown pages with YAML front matter and an `index.md` per folder). The
packages bring bundles from directories, zip files, Git repositories and web
services, read them and check them against every consumer rule of OKF v0.3, build
and search a SQLite index, and render pages in React with labels in
English and German. They never change a bundle they read.

The packages ship TypeScript source, without a build step; an application
compiles them along with its own code.

## What is where

| Path | Content |
| --- | --- |
| `packages/okf/` | the reading core: front matter, timestamps, actors, the resolver, the metadata model, trust, the outline, the bundle reader, the extension types `OKF-Map`, `OKF-Skill`, `OKF-Plugin`, `OKF-Hazard`, `OKF-Typedef`, `OKF-Tagdef` and `OKF-Rule`, the register of the extensions, the readers of extensions, maps, hazards, embeds, findings; the fixtures in `test/fixtures/bundles/` |
| `packages/okf-scp/` | the OKF Structured Concept Profile as an extension of the reading core: the reader of concept ids, revisions, languages and relations of a bundle |
| `packages/okf-sources/` | the sources of bundles: directory, zip file, Git repository, web service, with one bundle or several; the list of sources, fetching, unpacking |
| `packages/okf-producer/` | what every converter to OKF needs besides its format: opening the source, versions, a web service, writing into a folder or a Git repository, the command line; the check of sources |
| `packages/okf-index/` | the SQLite index: configuration, schema, build, read, search, the views of a reading page |
| `packages/okf-react/` | the React components, their labels in English and German, and the shared style sheet `src/styles.css` for Tailwind CSS 4 |
| `packages/okf-styles/` | the style variant OKF with its style sheet, the fonts Inter, Space Grotesk and JetBrains Mono as files, custom variants with their schema and storage |
| `packages/okf-plugins/` | plugins for Claude Code and Codex from the concepts of the types `OKF-Skill` and `OKF-Plugin`: the files of a plugin, a marketplace, a zip file, the instructions for an agent |
| `packages/okf-accounts/` | accounts with the roles user, admin and agent on Better Auth: passwords, passkeys, sessions, the API keys of agents, in one SQLite file |
| `packages/okf-comments/` | the comments on the pages of a bundle |
| `packages/okf-embeddings/` | local embeddings for a semantic search: a model profile, the encoder on Transformers.js, the vector store, the ranking by meaning |
| `packages/okf-mcp/` | the MCP server over the index, with skills, for agents with an API key |
| `packages/okf-next/` | accounts, comments, style variants, MCP and plugins in Next.js: the environment, server actions, the pages as server components, the routes of the accounts, of the style variants, of MCP and of the plugins |
| `apps/bundle-viewer/` | the web application that shows the bundles from the sources and folders of its library in the data directory, seeded from a library file (`OKF_LIBRARY`) or one bundle (`OKF_BUNDLE`), with the layouts by their contract in `layouts/` (values, rules and pictures; `npm run layouts` after a change there, `npm run new-layout` for a new one), Vitest in `test/` and Playwright in `e2e/` |
| `apps/obsidian-okf/` | the converter from a vault of Obsidian to a bundle, on `okf-producer`, with an example vault |
| `apps/csv-okf/` | the converter from a table in a CSV file to a bundle, a page per row, on `okf-producer`, with an example table |
| `apps/desktop-site/` | the website from which the desktop app is installed, one page in English and German, built with Node.js alone from the fonts, tokens and `welcome.css` of the viewer; `docker/compose.desktop-site.yml` puts it on a VPS |
| `examples/` | eight example bundles, a selection of those in the repository HenniOKFExamples (two of the OKF project, `fina-s1` and its variant `fina-s2` without keys `x-`, their copies `fina-s1-scp` and `fina-s2-scp` with the Structured Concept Profile, the German translation `fina-s1-scp-de`, and `okf-review-skills` with four skills for writing and reviewing a bundle), their licences and origins, `library.json` for the library with the bundles of `faulty-examples/` in its folder Faulty bundles and those of `manuals/` in its folder Documentation, and `library-github.json`, which fetches the whole collection and the documentation from GitHub |
| `faulty-examples/` | five bundles `faulty-…` that raise the findings on purpose, with their licence |
| `tests/` | tests across packages, the test of `examples/` and of the bundles of `manuals/` |
| `test-support/` | helpers shared by the tests |
| `tutorial/` | the code of the tutorial `manuals/developer-handbook/tutorial`: one application in five steps and a second one that a coding agent built and changed in two more, each step a workspace of its own, and the bundle `handbook/` |
| `manuals/` | six OKF bundles: `welcome-to-the-okf-viewer` (the entry point for users, admins and developers: OKF and SCP in plain words, links to the documentation on the public viewer, and `whats-new.md` with every release), `okf-viewer-documentation` (three maps over the same pages, Up and Running, User Manual and Admin Handbook with the installation and the converters for Obsidian and CSV files, in folders by topic, each topic described once), `developer-handbook` (five maps over the same pages, Make a Layout, Write a Rule for rule pages and rules in code, Change the Viewer, Build Your Own App with the tutorial and a page per package, and Write a Converter), `introducing-okf-viewer` (a series of seven articles in the style of Medium on how the viewer came about, with detail pages), `okf-structured-concept-profile` (the draft of the OKF Structured Concept Profile) and `okf-viewer-extensions` (the types `OKF-Map`, `OKF-Skill`, `OKF-Plugin`, `OKF-Hazard`, `OKF-Typedef`, `OKF-Tagdef` and `OKF-Rule`) |
| `context/` | status, decisions, learnings, inventory, writing rules, the consumer rules of OKF, the finding codes, the package graph |
| `docker/` | the image of the bundle viewer and the one of the converters, Compose for a VPS and for Traefik, the backup; `INSTALL.md` at the root leads to the installation pages of the documentation |
| `.github/workflows/` | the check on every push and pull request, the image after a green check of `main`, and the release with the tests on Windows and the long tests (`manuals/developer-handbook/viewer/releases.md`) |
| `.claude/skills/` | skills for agents: `okf-app-building` (an application of your own in `apps/` on the packages), `layout-building` (a layout of the viewer), `vps-deploy` (updating the VPS), `article-writing` (the articles of `introducing-okf-viewer`) and `scp-bundle-authoring` (bundles with the OKF Structured Concept Profile) |

`Optimierungen.md` at the root is the plan for making the viewer faster and
safer, with what is done and what is open.

Working files of agents belong in a scratch directory outside the
repository.

## Knowledge under `context/`

These files are **not loaded with this file.** Read them when the task
requires it. `status.md`, `memory.md`, `decisions.md` and `inventory.md`
are lists: they lead to one file per topic in the directory of the same
name, of which you read only the one you need.

| File | Content | Read when |
| --- | --- | --- |
| `context/status.md` | what exists, with date and decision; what is open | you need to know since when something exists, or you enter something new |
| `context/memory.md` | learned while building: pitfalls, causes of errors, installed versions | you work at a place that caused trouble before (npm, ESLint, the index, tests) or an unexpected error occurs |
| `context/decisions.md` | the decisions of the user (numbered, with date) and the unconfirmed determinations of Claude | you change a determination, want to ask a question that may be decided already, or enter a new decision |
| `context/inventory.md` | every module and test file and what it holds | you look for a function or build something that may exist already |
| `context/writing-rules.md` | the binding rules for prose: no dashes, no semicolons, no colons in articles, sentence length, phrases to avoid, tone | you write or rewrite a page of a bundle, `README.md` or `INSTALL.md` |
| `context/consumer-rules.md` | every consumer rule of OKF v0.3, numbered as the tests name them, with how the packages handle it | you change the reading core or a test names a rule number |
| `context/findings.md` | every finding code with severity, rule and label | you add or change a finding code |
| `manuals/developer-handbook/viewer/releases.md` | how a release is made, what it holds, what runs when | you make a release or change a workflow |
| `context/package-graph.md` | the packages in layers, which may import which, their outside dependencies | you add a package or an import between packages |

New learnings go into `context/memory/`, new decisions into
`context/decisions/`, a new status into `context/status/`, not here: the
text into the file of its topic, its row into the list.
Here only the date in the section "Status" changes.

## The bundles of `manuals/`

`manuals/` describes the viewer as it **is**, for the people who use it.
When a behaviour, a page, a setting or a command of the viewer changes,
the affected page of `okf-viewer-documentation` changes along, its
`generated.at` is updated and its `log.md` gets an entry. When a
component, the style sheet, a layout key, a workflow or the frame for
converters changes, the same holds for its page in `developer-handbook`; a
key of `x-okf-rule` or the shape of a check, for its folder `rules/`. A
chapter in its folder `tutorial/` quotes the code of its step in `tutorial/` word for word; `tests/tutorial.test.ts` compares
them. Every page
except `index.md` and `log.md` has front matter with `type`, `title`,
`description`, `tags` and `generated`, and its line in the `index.md` of
its folder. `tests/manuals.test.ts` reads every bundle there and fails on
any finding. A finding code that is added gets its row in
`context/findings.md`. Names of a network, domains and paths of a single
computer stand only as placeholders (`<subdomain>.<domain>`). Only
`welcome-to-the-okf-viewer` names the public viewer, to link to its
documentation (decision 201). A release adds its entry to `whats-new.md` there.

## Way of working

- **Language:** with the user German. Every file of the repository is
  English: code, comments, identifiers, `manuals/`, `context/`, commit
  messages. German stands only in `packages/okf-react/src/labels-de.ts`,
  as `de` beside `en` in the rules of `packages/okf/src/rules/`
  and in `apps/*/src/i18n/de.ts`, and as `de` beside `en` in a
  `layout.json` of a layout.
  File names lowercase, with hyphens.
- **Writing rules.** Prose of a bundle, `README.md` and `INSTALL.md`
  follows `context/writing-rules.md`: read it before the first sentence.
- **Standalone.** This repository names no other repository as its origin
  and depends on none. Only `library-github.json` fetches the examples from
  HenniOKFExamples (decision 151).
- **Invent nothing.** Statements about a library are checked against its
  documentation or code, statements about a package against its code,
  statements about OKF against https://okf.md.
- **Layers.** A package depends only on packages below it
  (`context/package-graph.md`). What belongs to an application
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
npm run test:e2e    # the browser tests of the bundle viewer (Playwright);
                    # OKF_BROWSER=firefox or webkit for another browser
npm run load        # the load test on a production build (scripts/load.mjs)
npm run viewer -- <path>   # the OKF Viewer on a bundle, a directory of
                           # bundles, a zip or a library file; port 3382
npm run check-bundle -- <path>   # the findings of a bundle, a directory of
                           # bundles or a zip, without starting the viewer
npm run check-source -- <address>   # whether a web service delivers bundles
                           # as the viewer expects them
npm run obsidian -- serve --source <vault>   # an Obsidian vault as a source;
                           # publish writes the bundle into a folder or repository
npm run csv -- serve --source <folder>   # a table in a CSV file as a source,
                           # with the same commands
OKF_LIBRARY=<file> npm run dev --workspace=apps/bundle-viewer # port 3382
OKF_BUNDLE=<path> npm run dev --workspace=apps/bundle-viewer  # one path
```

## Pitfalls in nearly every change

The full list is under `context/memory/`.

- **Prettier** excludes Markdown and the fixtures. After writing code run
  `npx prettier --write <files>`, otherwise `npm run check` fails on the
  line width 96.
- **Relative imports in `okf`, `okf-scp`, `okf-sources`, `okf-producer`, `okf-index` and `okf-mcp` name their file extension**
  (`./findings.ts`), so that plain Node.js can run a command line on it, as
  the tutorial does.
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
- **A new finding code** is a rule in a module of `packages/okf/src/rules/`,
  with its labels; a new module needs its line in `packages/okf/src/rules.ts`,
  and with `at: "bundle"` its check in `packages/okf/src/checks/` and the
  line in `packages/okf/src/checks.ts`.
- **Better Auth stays at 1.7.26 exactly,** with `overrides` for
  `@better-auth/core` and `@better-auth/utils`: two cores in the tree
  break the plugins (`context/memory/application.md`).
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
- **A class a layout addresses** stands in `LAYOUT_CLASSES` of
  `apps/bundle-viewer/src/lib/layouts.ts`; whoever renames one changes it
  there and in the style sheets of the layouts.
- **A new class `okf-*`** gets its rule in `packages/okf-react/src/styles.css`,
  which reads only tokens it defines; `tests/styles.test.ts` compiles it.

## Open points

- Firefox, WebKit and large bundles are tested at a release only, not on
  every push. The image of
  `docker/` runs on a VPS with a daily backup as a service; a restore has
  not been tried, and the backups lie on the VPS only (`running/backup.md` of the documentation).
- The packages are used in this repository only; whoever builds an own
  application clones it (decision 127).
- Accounts: passkeys are tested only with a virtual authenticator of
  Chromium; no sign-in through
  another provider; e-mail is tested against a local mail server only;
  the old MCP
  transport HTTP+SSE (2024-11-05) is not served; MCP is tested with the
  clients of the SDK only.
- Sources: fetching over HTTP with a token is tested against
  `git http-backend` only, not against GitHub or Gitea.
