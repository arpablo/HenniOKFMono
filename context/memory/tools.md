# Memory: npm, TypeScript, ESLint, Windows

## Versions (2026-12-06)

| Area | Installed |
| --- | --- |
| Runtime | Node 22 (`.nvmrc`), npm 10 in the container, npm 11 for the lock file |
| Language | TypeScript 5.9 |
| Checking | Vitest 4.1, ESLint 9.39 with `typescript-eslint` 8 and `eslint-plugin-react-hooks` 7, Prettier 3 |
| Libraries | `yauzl` 3.4 (and `yazl` 3.3 for the tests), `better-sqlite3` 13, `js-yaml` 4, `mdast-util-from-markdown` 2, `react-markdown` 10, `remark-gfm` 4, React 19, Next.js 16 (for `next/link`), `@modelcontextprotocol/server` 2.4 (with `zod` 4) in `@okfmono/okf-mcp`, `better-auth` 1.7.26 with `@better-auth/api-key` and `@better-auth/passkey` 1.7.26 (core 1.7.26 and utils 0.5.1 by `overrides`) in `@okfmono/okf-accounts`, `@modelcontextprotocol/client` 2.4 and `@modelcontextprotocol/sdk` 1.32 for the tests of MCP, Tailwind CSS 4.3 with `@tailwindcss/cli` (for the test of the style sheet) and `@tailwindcss/postcss` and `@tailwindcss/typography` 0.5 (for the bundle viewer), Next.js 16.5 and React 19.3 in the bundle viewer, Playwright 1.63.0 with `@axe-core/playwright` 4.14, Sigma.js 4.0, Graphology 0.26, ForceAtlas2 0.10 |

## npm

- **npm 10 fails without a lock file** (2026-12-06) with "Cannot read
  properties of null (reading 'edgesOut')" in `#loadPeerSet`. Vitest 4
  alone in an empty project is enough to trigger it; it is not the
  workspaces. `npx npm@11 install` builds the tree; afterwards `npm ci`
  with npm 10 works. Add dependencies with
  `npx npm@11 install <package> -w <workspace>`.
- **A new workspace is named by its folder** (2026-12-06):
  `npx npm@11 install yauzl -w @okfmono/okf-sources` added nothing while the
  package was not yet in the lock file, without an error;
  `--workspace=packages/okf-sources` worked.
- **A new application needs a plain install first** (2026-12-06):
  `npx npm@11 install <package> --workspace=apps/<name>` added nothing to
  a workspace not yet in the lock file; a plain `npx npm@11 install`
  first, then the command with `--workspace`, worked.
- **`@axe-core/playwright` pulls its own `playwright-core`** (2026-12-06),
  a newer one than `@playwright/test`, whose browser revision is then
  missing. The root `overrides` pins `playwright-core` to the version of
  `@playwright/test`; the stale entries of the lock file and their
  `node_modules` had to be removed before the install.
- **`@tailwindcss/typography` 0.5.20 pins `postcss-selector-parser`
  6.0.10** (2026-12-10), which has the advisory GHSA-rj75-hqrm-r3gf. The
  root `overrides` sets 6.1.6. A plain `npm install` kept the old entry of
  the lock file; `npx npm@11 update postcss-selector-parser` applied the
  override. Remove it once the plugin needs 6.1.5 or later itself.
- **Transformers.js 3.8.1 pulls `tar` 7 and `sharp` 0.34** (2026-12-17),
  through `onnxruntime-node` 1.21 and directly, with 24 Dependabot alerts
  between them. The root `overrides` set `tar` 8.1.9 and `sharp` 0.35.6,
  because Transformers.js stays pinned (determination GX). `tar` serves
  only the install script of the runtime, which fetches the CUDA
  libraries; `sharp` reads no image here. Neither a plain install nor
  removing the entries of `tar` and `sharp` alone applied the overrides:
  the entries of `onnxruntime-node` and `@huggingface/transformers` had to
  leave the lock file too, then `rm -rf node_modules` and
  `ONNXRUNTIME_NODE_INSTALL_CUDA=skip npx npm@11 install`. Remove both
  overrides once Transformers.js is updated (4.x needs `sharp` 0.35.4 and
  `onnxruntime-node` 1.30, which has no `tar`). The install script of
  `onnxruntime-node` 1.21 fails with `tar` 8 when it fetches the CUDA
  libraries on Linux x64 (`dest.on is not a function`). `.npmrc` turns
  the install scripts off; the `Dockerfile`, which does not copy
  `.npmrc`, sets `ONNXRUNTIME_NODE_INSTALL_CUDA=skip`.
- **`npm ci` failed on Windows without Visual Studio** (2026-12-22):
  `better-sqlite3` 13 ships its binaries under `prebuilds/`, but it has a
  `binding.gyp` and no install script, so npm runs `node-gyp rebuild` by
  itself. That builds nothing where a binary fits, yet it looks for a
  compiler first and fails. `.npmrc` with `ignore-scripts=true` skips it.
  Every native module of the tree has its binary in a package.
  The same stopped the image of the converters (2026-12-26): its base
  `bookworm-slim` has no Python, and a `Dockerfile` does not see `.npmrc`,
  so `docker/Dockerfile.converters` names `--ignore-scripts` itself. Test
  such an image on the slim base, the full one has Python and hides it.
- **A workspace dependency is written `"*"`**; npm links the package from
  `packages/` into `node_modules/@okfmono/`.

## TypeScript and exports

- **`moduleResolution: bundler` honours `exports`.** A subpath that is not
  in `exports` does not resolve, in TypeScript and in Vitest alike.
- **One pattern, one extension.** `"./*": "./src/*.ts"` cannot also reach
  `.tsx`; `@okfmono/okf-react` lists every module by name.

## ESLint

- **No plugin of Next.js** in the root configuration: comments
  `eslint-disable-next-line @next/next/...` fail as "Definition for rule
  ... was not found". The components carry none.
- **`no-irregular-whitespace`** flags a literal byte order mark inside a
  regular expression; write it as `﻿`.

## 2026-12-22. Tests on Windows

- The tests take several times as long, because they write many small
  files and databases. `vitest.config.mts` gives them 60 seconds there.
- Expect a path through `path.resolve()`, not as `/srv/data`.
- Start a command line tool through `process.execPath` and its module. The
  entries of `node_modules/.bin` are scripts of `cmd.exe` there.
- In CSS a path takes slashes, also on Windows.
- `.gitattributes` keeps LF. Git for Windows writes CRLF otherwise.
- A repository a test makes needs `eol=lf` in a `.gitattributes` of its own.
  `git archive` writes CRLF too (2026-12-27).
- Windows removes no directory in which a process still runs. Wait for its
  event `exit` after `kill()` (2026-12-27).
- The same test takes between 33 and 88 seconds there, with the same code
  (`reuse.test.ts`, 2026-12-31). A limit of its own at a test replaces the 60
  seconds of `vitest.config.ts`, so give it three times what Linux needs or more.
- `readdirSync()` gives another order on Windows. Sort what a message or a
  test shows (2026-12-27).
- **An open index cannot be replaced there** (2026-12-23): a test built an
  index over the one in use, which stopped the release 0.2.0 only on
  Windows. `test-support/open-index.ts` now refuses this on every system.
  Call `closeIndex()` before `buildIndex()` on the same file.

## 2026-12-26. Tests that start Vitest

- **A test that reads the output of Vitest** strips the colours first
  (`stripVTControlCharacters`): Vitest writes them into a pipe as soon as
  `CI` is set, but not when an agent runs it, so the test is green in an
  agent's session and red on GitHub.
