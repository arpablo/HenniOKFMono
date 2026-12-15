---
type: Reference
title: Repository layout
description: Every directory and every file of the root of the repository with its task, and the layout inside a package.
tags: [structure, files, layout]
generated: { by: claude-code/2.1.347, at: "2026-12-15T10:00:00Z" }
---

# The root

```
AGENTS.md              rules and state of knowledge for people and agents
CLAUDE.md              loads AGENTS.md for Claude Code
README.md              the short introduction for visitors
INSTALL.md             installing the OKF Viewer on a VPS with Docker and Traefik
LICENSE, NOTICE        Apache 2.0 and the attribution notice
package.json           the workspace: scripts and development dependencies
package-lock.json      the lock file; install with npm ci
tsconfig.json          one TypeScript configuration for everything
vitest.config.mts      which tests run
eslint.config.mjs      lint rules
.prettierrc.json       format rules; .prettierignore excludes Markdown and fixtures
.editorconfig, .nvmrc  editor settings, Node 22
.gitignore
packages/              the reusable packages
apps/                  the application built from the packages: bundle-viewer
examples/              example bundles: four of the OKF project, fina-s1 and its
                       variant fina-s2, their copies with the Structured
                       Concept Profile (fina-s1-scp, fina-s2-scp) and
                       their German translations (fina-s1-scp-de,
                       fina-s2-scp-de), the four in one bundle
                       (fina-scp-combined), okf-review-skills with
                       three skills for reviewing a bundle, five
                       bundles faulty-… that raise the findings on
                       purpose, with their licences, THIRD-PARTY.md, library.json (with
                       knowledge/ and manuals/ as further sources) and
                       library-github.json
tests/                 tests across packages, and the test of knowledge/
test-support/          helpers shared by the tests of every package
context/               status, decisions, learnings, inventory of the code
knowledge/             this bundle
manuals/               six more bundles for the folder Knowledge: the
                       quickstart for beginners (henniokf-quickstart), the
                       handbook for every role (henniokf-manual), the
                       guide for publishers of bundles
                       (henniokf-publishing), three
                       articles on the viewer (introducing-henniokf),
                       the draft of the OKF Structured Concept Profile
                       (okf-structured-concept-profile) and the types of
                       the viewer's extensions (okf-viewer-extensions)
docker/                the image (Dockerfile, build.sh), Compose for a VPS and for
                       Traefik, the templates of docker/.env and docker/sources.env,
                       the backup, and the empty seed library.json
.github/workflows/     check.yml on every push; image.yml builds and publishes the
                       image after a green check of main
.claude/skills/        skills for agents: vps-deploy, article-writing and
                       scp-bundle-authoring, each a SKILL.md
```

# Inside a package

```
packages/<name>/
  package.json   name @okfmono/<name>, exports, dependencies
  src/           the modules; each file is one public subpath
  test/          Vitest tests; @okfmono/okf also holds test/fixtures/bundles/
```

`@okfmono/okf-styles` also holds `fonts/`: the font files of Inter,
Space Grotesk and JetBrains Mono with their licences (SIL OFL 1.1) and a
`README.md` naming where they come from.

A module is imported by its subpath: `@okfmono/okf/resolve` is
`packages/okf/src/resolve.ts`. There is no barrel file; the subpath says
what is used. The packages are not built: `exports` points at the
TypeScript source.

# The fixtures

`packages/okf/test/fixtures/bundles/` holds four example bundles used by
the tests of every package (through `FIXTURES` of
`test-support/helpers.ts`):

| Bundle | What it is |
| --- | --- |
| `okf-acme-retail` | the example bundle of the OKF project: metrics, tables, policies, skills, with trust fields |
| `okf-appendix-a` | the worked example of the standard (an income statement with two Attested Computations), with stub files for executor and attester |
| `okf-02-legacy` | a bundle of OKF 0.2 for the fallbacks of older versions |
| `okf-01-legacy` | a bundle of OKF 0.1, without trust fields |

The first two come from the OKF project under Apache 2.0; their origin and
changes are in `THIRD-PARTY.md` next to them.

# context/

| File | Holds |
| --- | --- |
| `context/status.md` | what exists, since when, and what is open |
| `context/decisions.md` | the decisions, numbered, with date; unconfirmed ones marked |
| `context/memory.md` | what was learned: pitfalls, causes of errors, installed versions |
| `context/inventory.md` | every module and test file with what it holds |
| `context/writing-rules.md` | the rules for prose: dashes, semicolons, colons in articles, sentence length, phrases to avoid, tone |
