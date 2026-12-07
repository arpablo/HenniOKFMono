---
type: Guide
title: Adding a package or an app
description: The steps for a new package under packages/ or a new application under apps/, from the manifest to the page in this bundle.
tags: [development, packages, apps]
generated: { by: claude-code/2.1.337, at: "2026-12-07T23:30:00Z" }
---

# A new package

1. Create `packages/<name>/` with `src/` and `test/`.
2. Write `packages/<name>/package.json`: the name `@okfmono/<name>`,
   `"private": true`, `"type": "module"`, `"license": "Apache-2.0"`, and
   `exports` that map each public module to its source file, as in
   `"./*": "./src/*.ts"`. A package with `.tsx` modules lists every module
   by name, as `@okfmono/okf-react` does, because one pattern cannot match
   two extensions.
3. Name its dependencies; another package of the workspace as
   `"@okfmono/<other>": "*"`. Respect the
   [Package graph](../structure/package-graph.md): a package depends only on
   packages below it.
4. Run `npx npm@11 install` once, so that the lock file and
   `node_modules/@okfmono/<name>` exist.
5. Write tests under `packages/<name>/test/`; shared helpers are in
   `test-support/helpers.ts`.
6. Write its page `knowledge/packages/<name>.md` with complete front
   matter, its line in `knowledge/packages/index.md`, its box in the
   [Package graph](../structure/package-graph.md), an entry in
   `knowledge/log.md`, and the rows in `context/inventory.md`.
7. `npm run check`.

# A new app

An application lies in `apps/<name>/` with its own `package.json` and
depends on the packages it uses with `"*"`. Its tests in
`apps/<name>/test/` run with the others; its sources in `apps/<name>/src/`
are type-checked by the root `tsconfig.json`. A Next.js application keeps
its own `tsconfig.json` and `next.config` in its folder and lists the
packages it uses in `transpilePackages`, because they ship TypeScript
source. It calls `configureIndex()` once at start, for example in
`instrumentation.ts`. Browser tests lie in `apps/<name>/e2e/` with a
`playwright.config.ts` in the folder of the application; see the
[Bundle library](../apps/bundle-library.md). Images of the application lie
in `apps/<name>/public/`, served by Next.js at the root.
