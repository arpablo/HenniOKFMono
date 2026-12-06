# Status

What exists, since when, and what is open. The newest state stands first.
Update after every step.

## 2026-12-06: no extensions of the format

- The warning block (`warning-block.ts`, `warning.tsx`, the finding
  `warning-block`) and the link scheme `okf-bundle:` (the resolution
  `bundle-link`, `bundleLinks` of a read bundle, the table `bundle_link`,
  `bundleLinkHref()`, `bundleLink` of `RenderContext` and `Lookup`) are
  removed (decision 5). A replacement in `superseded_by` is followed only
  within the bundle. The schema version of the index is 8. Determination F
  is void; the page "Links between bundles" of `knowledge/` is deleted.
- **Tests:** 12 test files, 136 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`.

## 2026-12-06: the knowledge base is removed

- The package `@okfmono/okf-knowledge-base` (import, rewriting of links,
  maps) is removed, and with it the grouping of files with the same
  `x-henni-id` into one search hit and the pages about it in `knowledge/`
  (decision 4). Determination G is void.
- **Tests:** 12 test files, 145 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`.

## 2026-12-06: the monorepo is set up

- **Workspace:** npm workspaces `packages/*` and `apps/*`; one
  `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`, Prettier;
  Node 22; the workflow "Check" (`.github/workflows/check.yml`). Decisions
  1 and 2, determinations A to F.
- **`@okfmono/okf`:** the reading core of OKF v0.3 with the fixtures
  `okf-acme-retail`, `okf-appendix-a`, `okf-02-legacy`, `okf-01-legacy`.
- **`@okfmono/okf-index`:** the SQLite index with `configureIndex()`, the
  search, and `view.ts` with the views of a reading page (determination D).
- **`@okfmono/okf-knowledge-base`:** the import, the rewriting of links and
  reading through maps.
- **`@okfmono/okf-react`:** the renderer and the components of trust,
  contract, head line, front matter and markers, with the labels
  `okfEn` and `okfDe` (determination E).
- **Tests:** 14 test files, 159 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; `tests/pipeline.test.tsx` runs the way of an
  application end to end, `tests/knowledge.test.ts` checks `knowledge/`.
- **`knowledge/`:** an OKF 0.3 bundle of 25 files in the sections guide,
  structure, packages, concepts and reference (decision 2).

## Open

- No application in `apps/` yet.
- Confirmation of the determinations in `decisions.md`.
- Publishing the packages to a registry.
- Search: stemming.
