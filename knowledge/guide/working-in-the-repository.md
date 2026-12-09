---
type: Guide
title: Working in the repository
description: The commands, what the checks do, the rules of the work, the pitfalls found so far and the files that change along with the code.
tags: [development, commands, checks, rules]
generated: { by: claude-code/2.1.339, at: "2026-12-09T17:30:00Z" }
---

# Commands

```bash
npm ci             # after a fresh clone; the lock file stays
npm run check      # Prettier, ESLint, TypeScript, Vitest: all must pass
npm run test       # Vitest only
npm run typecheck  # tsc over every package, test and app
npm run test:e2e   # the browser tests of the library (Playwright)
npm run lint       # ESLint
npm run format     # Prettier writes all files
npm run viewer -- <path>   # the OKF Viewer on a bundle, a directory of bundles, a zip or a library file
docker/build.sh -t okf-bundle-viewer   # the image of the library
```

Node 22 or later (`.nvmrc`). The workspaces are `packages/*` and
`apps/*`; npm links every `@okfmono/*` package into `node_modules/`.

# The checks

- **Prettier** with a line width of 96 formats code and JSON. Markdown is
  excluded and formatted by hand, because Prettier pads table cells. The
  fixtures under `packages/*/test/fixtures/` are excluded too.
- **ESLint** with the recommended rules of JavaScript and
  `typescript-eslint`, and the rules of hooks for `.tsx`.
- **TypeScript** in strict mode over `packages/*/src`, `packages/*/test`,
  `apps/*`, `tests/` and `test-support/`, with `moduleResolution: bundler`,
  so the `exports` of each package decide what can be imported.
- **Vitest** runs `packages/*/test`, `apps/*/test` and `tests/`. The
  test of this bundle (`tests/knowledge.test.ts`) reads `knowledge/` with
  the reading core and expects no finding at all.

# Rules of the work

- **English** in every file. German only in
  `packages/okf-react/src/labels-de.ts` and the German texts of the
  applications, `apps/*/src/i18n/de.ts`.
- **Invent nothing.** A statement about OKF is checked against
  https://okf.md, a statement about a library against its documentation or
  code, a statement about a package against its code.
- **Every UI text in both label sets**, English first; the test of the
  labels checks keys and placeholders.
- **Write for strangers.** No private names, host names, addresses or paths
  of a single computer; placeholders such as `<subdomain>.<domain>`.
- **Secrets** never in the repository, a log or a commit.
- **A commit holds only the files of the work.** Check `git status` and add
  files by name, never blindly everything.

# What changes along with the code

| When | Then |
| --- | --- |
| a module, an export or a behaviour changes | the page of the package in `knowledge/packages/`, its `generated.at`, and an entry in `knowledge/log.md` |
| a package is added | [Adding a package or an app](adding-a-package.md) |
| a finding code is added | its label in both label sets and its row in [Finding codes](../reference/findings.md) |
| prose is written in a bundle, `README.md` or `INSTALL.md` | it follows `context/writing-rules.md` |
| something is decided | `context/decisions.md` |
| something is learned the hard way | `context/memory.md` |
| the state changes | `context/status.md`; the inventory in `context/inventory.md` |

# Pitfalls

- **`npm install` without a lock file** fails with npm 10 ("Cannot read
  properties of null (reading 'edgesOut')"). The lock file was made with
  npm 11 (`npx npm@11 install`); afterwards `npm ci` works with npm 10.
  Add a dependency with `npx npm@11 install <package> -w <workspace>`.
- **Prettier after writing code**: `npx prettier --write <files>`, or the
  check fails on the line width.
- **The index lives on `globalThis`.** Tests call `closeIndex()` (or the
  function returned by `setIndex()` of `test-support/helpers.ts`) before
  they remove a temp directory; Windows keeps open files.
- **Playwright is pinned** to 1.63.0, with an `overrides` entry for
  `playwright-core` in the root `package.json`, because
  `@axe-core/playwright` would pull a newer one. In a container with a
  preinstalled Chromium set `PLAYWRIGHT_BROWSERS_PATH` to its directory;
  elsewhere `npx playwright install chromium` once.
- **Turbopack traces paths it cannot resolve.** A path read from the
  environment at run time (`path.resolve`, `fs.statSync`) gets
  `/*turbopackIgnore: true*/`, or the build warns that it traces the whole
  project.
- **Stop a server by its port** (`lsof -ti :<port>`), never with a broad
  `pkill`.
- **`okf-react` imports `next/link`.** Next.js and React are development
  dependencies of the root; an application brings its own.
