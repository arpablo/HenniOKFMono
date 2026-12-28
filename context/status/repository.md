# Status: The repository

What exists and since when, on the packages and their cut, language, names, licence, writing rules, skills of the repository, dependencies, releases, the optimization plan.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2026-12-26: a repository of its own for the examples

The thirteen example bundles lie in HenniOKFExamples, eight of them also in
`examples/` (decision 151, determination KX). `library-github.json` fetches
the collection from there.

## 2026-12-23: a skill for building applications

`.claude/skills/okf-app-building/` leads an agent from a copy of a step of
the tutorial to a checked application in `apps/` (decision 128,
determination JR, with the comparison of agents with and without it).
`tests/tutorial.test.ts` checks that it names every step and only paths
that exist. The comparison also found a mistake in the tutorial, now
corrected in steps 3 to 5: the pages of a source added while the website
ran opened without text until a restart.

## 2026-12-22: a check of bundles without the viewer

`npm run check-bundle -- <path>` lists the findings of a bundle, a
directory of bundles or a zip file and tells the result with its exit code
(decision 118, determination JE). With it the review of the optimization
plan ends: publishing the packages and comparing copies wait for a need.

## 2026-12-22: the long files of `context/` by topic

The decisions, the status, the inventory and the memory stand in one file
per topic. `decisions.md`, `status.md`, `inventory.md` and `memory.md` are
the lists that lead to them, so that a reference such as "decision 63"
holds. `tests/context.test.ts` checks the lists (determination IU).

## 2026-12-22: more browsers, a Git source and load tests

The browser tests run in Firefox and WebKit too (`OKF_BROWSER`), and
`npm run load` measures the production build on synthetic libraries of up
to 50,000 pages. Both form `long.yml`, which runs at a release and by hand.
Every check now counts the statements of an operation in a small and in a
large bundle (`tests/load.test.ts`) and compares the package graph
(`tests/package-graph.test.ts`). A Git source with a token is tested in the
browser (`e2e/git-source.spec.ts`). The phone test "keeps the place" no
longer depends on when the page is hydrated. Priority 9 of
`Optimierungen.md`, decision 115, determination IT. `npm run screenshots`
takes every screenshot of the articles. Open: the long context files.

## 2026-12-22: releases, tested on Windows

The workflow "Release" makes a release from a version (decision 111,
determination IL, `manuals/developer-handbook/viewer/releases.md`): the check on Linux, the
installation, the tests and the browser tests on Windows, the image for
`amd64` and `arm64`, a zip file with the Compose files, and the notes. The
viewer installs on Windows with Node.js without a compiler (`.npmrc`).
`docker/compose.local.yml` runs it on one's own computer. Open: the
version is not shown at `/status`, and macOS is not tested.

## 2026-12-19: the reviews at the root are deleted

`OptimizeUI.md`, `OptimizeUI2.md`, `OptimizeUI3.md` and `Securityaudit.md`
are deleted at the user's word. Older entries here and in
`decisions.md` still name them as they were.

## 2026-12-17: Dependabot alerts on tar and sharp

The root `overrides` set `tar` 8.1.9 and `sharp` 0.35.6, which close the
25 open Dependabot alerts (24 high, 1 moderate) on the lock file.
Transformers.js stays at 3.8.1 (determination GX). `npm audit` finds
nothing. Determination HY.

## 2026-12-10: skills for agents

- `.claude/skills/` holds three skills in English (decision 65,
  determination FP): `vps-deploy` updates the OKF Viewer on a Hostinger
  VPS after a green image, `article-writing` writes the articles of
  `introducing-henniokf` by the writing rules, and
  `scp-bundle-authoring` writes bundles with the OKF Structured Concept
  Profile.

## 2026-12-10: a public repository

- The repository is public (at the wish of the user, as GitHub Actions
  cost nothing there). `image.yml` now builds only after a green "Check"
  of a push to `main` of this repository: the filter `branches` of
  `workflow_run` matches only the name of a branch, so a pull request from
  a fork with a branch called `main` would have published its code as
  `latest`. The package in the GitHub Container Registry stays private.

## 2026-12-09: writing rules

- `context/writing-rules.md` holds the binding writing rules (decision
  64, determination FM), named in `AGENTS.md`. The second article of
  `introducing-henniokf` follows them and says what of the profile the
  viewer shows already.

## 2026-12-06: the baseline

- **Workspace:** npm workspaces `packages/*` and `apps/*`; one
  `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`, Prettier;
  Node 22; the workflow "Check" (`.github/workflows/check.yml`). Decisions
  1 and 2, determinations A to C.
- **`@okfmono/okf`:** the reading core of OKF v0.3, without extensions of
  the format (decision 4), with the fixtures `okf-acme-retail`,
  `okf-appendix-a`, `okf-02-legacy`, `okf-01-legacy`.
- **`@okfmono/okf-index`:** the SQLite index with `configureIndex()`, the
  search, and `view.ts` with the views of a reading page (determination D).
- **`@okfmono/okf-react`:** the renderer and the components of trust,
  contract, head line, front matter and markers, with the labels
  `okfEn` and `okfDe` (determination E).
- **Tests:** 12 test files, 136 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; `tests/pipeline.test.tsx` runs the way of an
  application end to end, `tests/knowledge.test.ts` checks `knowledge/`.
- **`knowledge/`:** an OKF 0.3 bundle in the sections guide, structure,
  packages, concepts and reference (decision 2).
