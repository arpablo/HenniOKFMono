# Status

What exists, since when, and what is open. The newest state stands first.
Update after every step.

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

## 2026-12-06: sources

- **`@okfmono/okf-sources`:** a directory, a zip file or a Git repository
  as source, with one bundle or several (decision 5, determinations H to
  N): the list of sources, fetching with Git, unpacking with `yauzl`, the
  storage, `bundleRootOf()` for the index. `subBundles()` in
  `@okfmono/okf/bundle`. Pages `packages/okf-sources.md` and
  `concepts/sources.md` in `knowledge/`.
- **Tests:** 15 test files, 154 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; Git is tested against local repositories over
  `file:`, not against GitHub or Gitea.

## 2026-12-06: shared components and style sheet

- **`@okfmono/okf-react`:** the modules `findings`, `sources`,
  `navigation`, `linked-from` and `search-results`, the labels `sources`
  and `search`, and `styles.css` for Tailwind CSS 4 (decision 6,
  determinations O to S). `head-line` uses classes of the style sheet
  instead of utilities.
- **`@okfmono/okf-index`:** `pageLink()` and `pageNavigation()` in `view`.
- **Tests:** 17 test files, 170 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; `tests/styles.test.ts` compiles the style sheet with
  the Tailwind CLI.

## 2026-12-06: graph and image viewer

- **`@okfmono/okf-index`:** `graph-model` and `graph`, the graph of a
  bundle and the local graph of a page (decision 7; decision 8, the
  confirmed determination T; determination U).
- **`@okfmono/okf-react`:** `graph-canvas`, `graph-parts`, `graph-view`,
  `local-graph` and `image-viewer`, the labels `graph`, the colours of the
  graph and the rules of graph and viewer in `styles.css` (determinations
  V to X).
- **Tests:** 19 test files, 187 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`. Once by hand, in a throwaway Next.js application in
  Chromium: the drawing, the search, the local graph in one and two
  steps, full screen and Escape, a click on a node, and the image viewer
  by keyboard with the focus returning; no errors in the console. There is
  no automated browser test.

## Open

- No application in `apps/` yet; the components and the style sheet are
  checked as markup and compiled CSS, not in a browser.
- A dark variant of the tokens.
- An automated browser test of the graph and the image viewer; it needs
  an application.
- Confirmation of the determinations in `decisions.md`.
- Publishing the packages to a registry.
- Search: stemming.
- Sources: fetching from GitHub and Gitea over the network and with a
  token is not tested; downloading a zip file from an address is not part
  of the package.
