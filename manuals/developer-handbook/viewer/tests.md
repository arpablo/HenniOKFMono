---
type: Guide
title: Test a change
description: The four checks, the tests in Vitest and in a real browser, the load test, and how to run only what you need.
tags: [testing, vitest, playwright]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# One command for everything

```bash
npm run check
```

It runs four checks, one after the other, and stops at the first that fails.

| Check | Alone | What it finds |
| --- | --- | --- |
| Prettier | `npm run format:check` | code that is formatted in another way. `npm run format` repairs it |
| ESLint | `npm run lint` | mistakes such as an unused variable |
| TypeScript | `npm run typecheck` | wrong types, and texts missing in one language |
| Vitest | `npm run test` | wrong behaviour |

It takes a few minutes. While you work, run only what your change touches.

```bash
npx vitest run packages/okf-index
npx vitest run apps/bundle-viewer/test/reading.test.tsx
npx vitest packages/okf-index
```

The last line keeps running and tests again after each change.

# Where a test goes

| Test of | Folder |
| --- | --- |
| one package | `packages/<name>/test/` |
| the viewer without a browser | `apps/bundle-viewer/test/` |
| several packages together, the examples and the documentation | `tests/` |
| what a reader sees and clicks | `apps/bundle-viewer/e2e/` |

`test-support/helpers.ts` has what many tests need, such as `makeBundle()` for a
bundle in a temporary folder, `setIndex()` for an index and `signInAs()` for an
account.

Small bundles with one fault each lie in `packages/okf/test/fixtures/bundles/`.

# In a real browser

The browser tests build the viewer, start it on port 3383 with a library of its
own and use it like a reader. They need a browser once.

```bash
cd apps/bundle-viewer
npx playwright install chromium
cd ../..
npm run test:e2e
```

One file is enough while you work. The first admin is created before it.

```bash
npm run test:e2e -- e2e/search-results.spec.ts
```

- Tests that change something for everyone, such as the layout or an extension, run
  after all others. A new file of this kind needs its place in
  `playwright.config.ts`.
- Every important page is checked with axe against the rules of WCAG 2.1 AA.
- `OKF_BROWSER=firefox` or `webkit` in front of the command takes another
  browser.

# With many pages

The load test starts the production build with made-up bundles and measures pages,
searches and answers over MCP.

```bash
npm run build --workspace=apps/bundle-viewer
npm run load -- --pages 1000,5000
```

It fails on a wrong answer, never on a slow one. Compare times only on the same
computer, before and after your change.

# Documentation

The pages in `manuals/` are tested like code. Every bundle there must be free of
findings. The code in the tutorial, in the pages on layouts and in the pages on
converters is taken out and run.

```bash
npm run check-bundle -- manuals
npx vitest run tests/manuals.test.ts tests/tutorial.test.ts tests/source-guide.test.ts
```

# With your own eyes

Tests do not see whether a page is pleasant. Look at a change of the interface in
these states.

- wide, and as narrow as a phone
- in all five layouts, chosen with `OKF_STYLE` or in the settings
- in English and in German, whose words are longer
- as a guest and as an admin
- in Safari too, if you have a Mac
