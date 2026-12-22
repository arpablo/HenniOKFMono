# Memory

What was learned while building: pitfalls, causes of errors, reasons
behind solutions, installed versions. Read when working at such a place or
when an unexpected error occurs. New entries with date.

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

## The index

- **Configuration and connection live on `globalThis`** (symbols
  `okfmono.index.config` and `okfmono.index`), so every bundle of a
  framework sees the same. Without a configuration `openIndex()` answers
  null: the error of `indexConfig()` is caught like a missing file.
- **Close before removing.** Windows keeps an open SQLite file; a test
  calls `closeIndex()` before it removes its directory.

## The knowledge bundle

- **The reading core checks it.** A broken link is the info
  `link-broken`, so `tests/knowledge.test.ts`, which expects no finding at
  all, catches every broken link of `knowledge/`.
- **Links to files of the repository** are written as code, not as links:
  they leave the bundle and would be `path-outside`.

## Tailwind CSS 4

- **A package brings its classes with `@source "./"`** (2026-12-06) in
  its style sheet; the path is relative to the style sheet, so Tailwind
  scans the components of the package although they lie in
  `node_modules` or the workspace. Without it a utility used only there
  (`sr-only`) is missing from the CSS of the application.
- **Tokens in `@theme` become utilities too:** `--color-okf-muted` gives
  `text-okf-muted`. Tailwind 4 writes only the variables that are used
  into `:root` unless `@theme static` is set; the rules read them with
  `var()`, which counts as use.
- **`react-dom/server` orders attributes as written:** `checked` comes
  before `value` when `defaultChecked` is set; a test matches attributes
  one by one, not as a string.

- **Font files in a package** (2026-12-07): `url("../fonts/...")` in a
  style sheet of a package that the application imports with `@import` is
  rewritten by `@tailwindcss/postcss` relative to the style sheet of the
  application; Next.js (Turbopack) then copies the woff2 files to
  `.next/static/media` and the CSS names them there. No copy into
  `public/` is needed.
- **`prose` beats `@layer components`** (2026-12-08): the typography
  plugin lies in the layer `utilities`, later than `components`, so its
  rules win over a rule of `.okf-content` in `components` whatever the
  specificity: backticks around inline code, its own colour on links. The
  rules of the body therefore stand outside every layer, where they beat
  every layer.
- **Axe and a fade-in** (2026-12-08): measured during the animation, a
  text with a rising opacity fails the contrast. The browser tests set
  reduced motion before axe; the animation of `okf-toc-appear` then stops.
- **Sigma.js 4 labels take no events by default** (2026-12-08): with
  `nodeLabelEvents: "extend"` a hover or click on a label counts as one on
  its node (`clickNode`, `enterNode`); `labelCursor` sets the pointer over
  the label.
- **A variable used only in a rule must stand in `@theme`** or a block of
  its own; `tests/styles.test.ts` fails on a `var()` of the shared sheet
  whose token is not defined there.

## Style variants

- **The script before the first paint** (2026-12-07) is a `<script src>`
  in `<head>` of the layout, not inline: the server writes its content
  with only checked values, and `html` carries
  `suppressHydrationWarning`, because the script sets attributes React
  did not render.
- **The editor needs the browser:** it reads the colours of the base from
  computed styles (any CSS colour, oklch too, to hex through a canvas), so
  it is loaded with `next/dynamic` and `ssr: false`; rendered on the
  server, `document` is missing and the page answers 500.
- **A choice changes every page for every test.** With `fullyParallel`
  the browser tests of the variants run in a project of their own that
  depends on all others, and restore OKF in `afterAll`.
- **The menu of the account is a `<details>`;** Playwright finds its
  `<summary>` by class, not by the role button.

## The application

- **Turbopack traces paths read at run time** (2026-12-06):
  `path.resolve(process.env...)` or `fs.statSync(dir)` in code the server
  bundles gives the warning "Dynamic filesystem access causes tracing of
  the whole project". `/*turbopackIgnore: true*/` as the first argument
  silences it, also inside `@okfmono/okf-sources`.
- **A refresh must be awaited** (2026-12-06): answering with the old state
  while the new index builds made the test of a changed bundle fail;
  every caller now awaits the one running refresh.
- **Playwright 1.63.0 fits the Chromium preinstalled in a cloud
  container**; `PLAYWRIGHT_BROWSERS_PATH` must name its directory.
- **The trust badge needs `verified`:** `generated` with a human actor
  alone gives "Unverified"; "Human-reviewed" needs a current `verified`
  event by a human.
- **`@tailwindcss/typography` puts backticks around inline code**;
  `.okf-content` takes them away in the shared style sheet.
- **A route file of Next.js exports only route fields** (2026-12-06):
  a helper such as `imageType()` exported from `route.ts` fails the type
  check of the build; it lies in `src/lib/`.
- **A leftover `next dev` keeps its lock** (2026-12-06): a second
  `next dev` in the same application stops with "Another next dev server
  is already running" and names the PID, even when that process no longer
  listens on a port; stop that PID, then start again.
- **A pure model module for the browser** (2026-12-06): a component of
  `@okfmono/okf-react` that needs a helper of `@okfmono/okf-index` imports
  it from a module without SQLite (`graph-model`, `tag-model`), never
  from `tags` or `graph`.
- **No `ss` in the container, and `lsof` misses a server** (2026-12-06):
  `lsof -ti :<port>` gave nothing while `next-server` still listened, so
  a new `next start` failed with `EADDRINUSE` and tests ran against the
  old build. `fuser <port>/tcp` names the process; `fuser -k <port>/tcp`
  stops it.
- **Run Prettier from the root** (2026-12-06): inside `apps/<name>` the
  `.prettierignore` of the root does not apply, and `npx prettier --write e2e`
  rewrote the Markdown of the test bundle.
- **A build can reuse a stale cache** after a change in a package:
  `rm -rf .next` before `next build` when a change does not show.
- **axe found no `<title>` now and then** (2026-12-07, twice in CI, once
  locally): Next.js streams the metadata of `generateMetadata` after the
  body for a browser that is no bot (`generate-metadata.md`, "Streaming
  metadata"), so a test that waits only for the `h1` may run axe before
  the title is there (`document-title`). Every `accessible()` waits for a
  title first with `toHaveTitle(/\S/)`. The retry of the setup cannot
  help: the first admin then exists already.

## Accounts, comments and MCP

- **Next.js loads a module once per bundle** (2026-12-06):
  instrumentation, pages, server actions and route handlers each get
  their own copy, so module-level state is not shared. A flag "set up"
  in a module made the second copy configure the accounts again, which
  closed the database the first had opened ("The database connection is
  not open"). State that must be shared lives on `globalThis` under a
  `Symbol.for` key.
- **A redirect to the same address with a new anchor keeps the old
  page** (2026-12-06): after a server action redirected from
  `/read/x` to `/read/x#comments`, the client router showed the page
  without the new comment; the next submit showed it. Calling
  `refresh()` of `next/cache` before `redirect()` and leaving out the
  anchor on success fixed it.
- **A server action must be declared in the application:** a package can
  hold the work, but the function a form gets is exported from a file of
  the application with `"use server"`.
- **The MCP SDK 2** (2026-12-06): `createMcpHandler(factory, { legacy:
  "reject", responseMode: "json" })` serves 2026-07-28; it writes a
  warning about `responseMode` when it is created, so the handler is made
  at the first request. The 2025 clients get a
  `WebStandardStreamableHTTPServerTransport` without a session for each
  request. `isLegacyRequest` of the SDK 2.4 takes every request for a new
  one when `maxRequestBodySize` is above 4 MiB; the handler checks the
  `_meta` of the body itself. The skills come from
  `@modelcontextprotocol/server/ext/skills`
  (`SkillsExtension.load(memorySkillFiles(...))`, then `attach`, marked
  experimental). The client of SDK 2 negotiates 2025-11-25 unless it is
  pinned with `versionNegotiation: { mode: { pin: "2026-07-28" } }`.
- **Better Auth: one core** (2026-12-06): with `^1.7.26`, npm put
  `@better-auth/api-key` and `passkey` 1.7.29 with a core 1.7.29 at the
  root and kept `better-auth` 1.7.26 with its own core 1.7.26; the types
  of the plugins no longer fit (`hooks.before` incompatible, `auth.api`
  without the endpoints of the plugins), and a plugin 1.7.29 imports
  `redactSecondaryStorageErrors`, which core 1.7.26 lacks. The versions
  are exact now, and `overrides` hold core and utils. After changing them,
  remove their entries from the lock file and `node_modules`, or npm keeps
  the nested copies.
- **Better Auth in tests** (2026-12-06): under `NODE_ENV=test` the
  library switches its check of the origin off; the browser tests cover
  it. Its tables come from `getMigrations(auth.options).runMigrations()`.
  Accounts are created with `ctx.internalAdapter.createUser` and
  `linkAccount`, because sign-up is off. The username plugin refuses
  hyphens. The apiKey plugin limits a key to ten requests a day unless
  `rateLimit: { enabled: false }`. It also skips the check when `TEST`
  is set, which Vitest does; `packages/okf-accounts/test/origins.test.ts`
  sets `NODE_ENV` to development and removes `TEST` in `vi.hoisted()`
  before it imports the library (2026-12-12).
- **Signing in happens in the browser** (2026-12-06): after
  `authClient.signIn.username()` the page reloads completely
  (`window.location.assign`), or the server pages do not see the cookie.
  With an https main address the cookie is `__Secure-…` and only set over
  https or at localhost.
- **Playwright and `useActionState`:** Next.js keeps an element with the
  role alert of its own; a test looks for the alert inside `main`.
- **React renders `autoComplete` as written** in `renderToStaticMarkup`;
  a test looks for other attributes.

- **The start page of a bundle has the empty route** `""` (2026-12-08).
  A check of the form `route === ""` or `bundle && route` refuses it: the
  comments on the start page failed with "The input is not complete"
  until the checks asked for `route !== null` instead. The browser tests
  had commented only on pages below the start page.

## Embeds (2026-12-11)

- **A paragraph of react-markdown that becomes a block** (an embed) is
  returned from the component of `p` in place of the `<p>`. The check
  reads the node of the HTML tree: one child `a` whose `title` is
  `embed`, whitespace aside. `next/link` drops the title of a page link.
- **`getByRole` does not see the closed panel of a page**: a browser
  test reads "Linked from" with a CSS locator.
- **The translations of the Fina manuals are parallel by paragraph, not
  by line**: a change that is carried over from the English copy goes by
  the number of the paragraph. The files of `fina-scp-combined` are
  copies of the four bundles and must keep their text, since a copy of
  the same revision that reads differently is `scp-revision-diverged`.
- **A page added to `e2e/library`** changes counts elsewhere: a second
  page of the type `Task` in the garden guide broke two tests of the
  types, so the page with embeds has a type of its own.

## Trying components in a browser

- **Turbopack does not compile outside its root** (2026-12-06): a
  throwaway Next.js application in a directory outside the repository,
  with `node_modules` as a link, fails with "Could not find the Next.js
  package". It builds inside the repository, in a folder under `apps/`
  without `package.json` (so npm does not take it as a workspace), with
  `transpilePackages` for the `@okfmono` packages and
  `serverExternalPackages: ["better-sqlite3"]`. Remove the folder after.
- **WebGL in headless Chromium:** Sigma.js draws with
  `--use-gl=swiftshader --enable-unsafe-swiftshader`.
- **`next/navigation` hooks outside a router:** `usePathname()` renders on
  the server without one, so `ImageViewer` and the closed `LocalGraph`
  render in Vitest; `useRouter()` throws there, so `GraphCanvas` is not
  rendered in Vitest.
- **npm 11 warns about install scripts** it did not run
  (`@parcel/watcher` of the Tailwind CLI); the tests run all the same.

## Docker

- **Docker creates a missing host directory of a bind mount as root**
  (2026-12-07): the viewer, running as UID 1000, then cannot write to
  `/data`. The service `data-owner` of `docker/compose.vps.yml` gives the
  directory to UID 1000 before every start.
- **The Docker Manager of Hostinger runs no command on the VPS**
  (2026-12-07): its API creates, updates and restarts a Compose project
  from YAML and an environment, and reads its logs; whatever needs a shell
  (a `chown`, removing a directory) runs in a short service of the
  Compose file. Reading a project returns its environment in plain text.
- **"Username or password is wrong" can be a password the browser filled
  in** (2026-12-07): on the first VPS the first admin could not sign in;
  after the accounts were removed and the admin created again with the
  password typed by hand, signing in worked. The sign-in form shows that
  message for every error other than 429 and a ban.

- **Building the image in a cloud session** (2026-12-07): `dockerd` is
  installed but not started (`dockerd &`); Docker Hub answers 429, so pull
  `mirror.gcr.io/library/node:<tag>` and tag it as `node:<tag>`; the agent
  proxy takes only HTTPS, refuses `deb.debian.org`, and is reached only
  with `--network host` and its CA through `--build-context`. A test build
  therefore needs a copy of the Dockerfile with that setup and without
  `apt-get`; the full image is checked by the workflow "Image".
- **The standalone output of the workspace** (2026-12-07) lies at
  `.next/standalone/apps/<app>/server.js` with the modules at
  `.next/standalone/node_modules`, and also traces `src/` and `e2e/` of the
  application, which the image leaves out. `.next/static` and `public/`
  are not copied by Next.js.


## Mobile navigation and search (2026-12-13)

- Two manuals can have identical page titles and differ only at the end of
  their bundle names. Test long names at 320 pixels and keep the source
  in the accessible name of each result.
- The welcome cookie fixture is scoped to localhost. A test server on a
  different host needs a matching cookie domain in its test copy.

## Browser checks for settings (2026-12-13)

Use localhost as the browser origin for the virtual passkey test. The
loopback IP works for ordinary navigation but WebAuthn rejects the IP
as a relying party domain. For layout publication tests, check the
server response or a separate guest session as well as the admin tab.

## Private reading tools (2026-12-13)

Keep history writes out of server rendering. A prefetch can render a page
the reader never opens. Check consent again inside the write transaction
because another tab may have paused recording.

## Checking a layout (2026-12-13)

Use `OKF_STYLE=<id>` on a test instance without a saved choice. A saved
layout takes precedence. Check section links in a short viewport so the
first heading can scroll into the upper third of the screen.

## Featured bundle tests (2026-12-13)

Changing the featured bundle affects every session. Keep the browser
test with the serial layout tests. Check that the selected title fits
on a phone as well as checking the width of the document.

## Slow index builds in Vitest (2026-12-14)

A test that builds the index of several bundles can pass 5 seconds on a
CI runner (the default timeout of Vitest), although it takes 2 locally.
Give such a test its own timeout (`30_000`), as `tests/examples.test.ts`
does for the five bundles with the profile.

## Semantic search (2026-12-14)

- **The model hub is not reachable from a cloud container.** The files of
  multilingual E5 Small came from the npm package
  `dsh-plugin-discover-model` 0.1.0 of a third party, unpacked without
  running it. All five files have the digests of the profile. Lay them out
  as `<dir>/multilingual-e5-small/{config.json,…,onnx/model_quantized.onnx}`
  and run `OKF_TEST_MODELS=<dir> npx vitest run packages/okf-embeddings`.
- **`onnxruntime-node` requires its binding by a computed path.** The
  tracing of Next.js misses it. `outputFileTracingIncludes` in
  `next.config.ts` names `bin/napi-v3/linux/**`, and both packages stand in
  `serverExternalPackages`. Check the standalone output after an update.
- **The install script of the runtime stays off** (`.npmrc`, in the
  `Dockerfile` `ONNXRUNTIME_NODE_INSTALL_CUDA=skip`), otherwise it tries
  to fetch the CUDA libraries.
- **`sharp` comes along with Transformers.js** although no image is read.
- **Memory.** The server process peaked at about 1.3 GB while it encoded
  with batches of eight passages of up to 512 tokens. The batch is four
  since then, not measured again.
- **A restart reconciled for 138 seconds without encoding anything** on a
  server with the example library. The index is rebuilt at a start, its
  stamp is new, and every page was cut again, which counts its tokens.
  Counting the tokens of the example bundles alone takes about 20 seconds
  on a cloud machine. The store notes the hash of title and text of a page
  since then and `reconcile()` skips an unchanged page. Whether this
  explains the whole time on that server is not measured.

## Plugin HTTP tests (2026-12-15)

Build the Viewer before running `OKF_TEST_PLUGIN_BUILD=1 npx vitest run apps/bundle-viewer/test/plugin-server.test.ts`.
The test starts the standalone server on loopback. Its configured HTTPS
origin is for checking generated URLs only. It never contacts that origin.

## Plugin installation (2026-12-15)

Claude Code 2.1.347 refused a bare dot as a marketplace source.
In Bash both clients accepted `"$PWD"` from the extracted marketplace
root. Set both `OKF_TEST_PLUGIN_BUILD=1` and `OKF_TEST_PLUGIN_BROWSER=1`
to exercise the page with Chromium after building the Viewer.

## Release store (2026-12-15)

Opening a writable release store creates its parent directory. Use
SQLite in memory for previews and read existing stores without schema
writes. A union member whose `kind` is itself a union (`"rollback" |
"block"`) is not narrowed away by two checks of `kind`: narrow by a
field of that member (`"version" in change`). To measure standalone delivery use the command in
[test-support/plugins/recovery.md](../test-support/plugins/recovery.md).

## 2026-12-15. Testing hybrid plugins

Set OKF_BUNDLE for a temporary single bundle. It takes precedence over
OKF_LIBRARY. After approval change one source and keep the original ZIP.
Compare the live result before and after refreshing the index. Revoke
the same key and repeat the request to check authorization on every call.

## 2026-12-20. Tests that read the examples

A test that reads `examples/` must not pin what an edit of an example
moves, such as a line number. Count it from the file instead. The check
on `main` failed because one line of front matter added to the fina
bundles moved an embed in `mcp.test.ts` from line 21 to line 22. Run
`npm run check` before pushing a change of `examples/`.

## 2026-12-22. Tests on Windows

- The tests take several times as long, because they write many small
  files and databases. `vitest.config.mts` gives them 60 seconds there.
- Expect a path through `path.resolve()`, not as `/srv/data`.
- Start a command line tool through `process.execPath` and its module. The
  entries of `node_modules/.bin` are scripts of `cmd.exe` there.
- In CSS a path takes slashes, also on Windows.
- `.gitattributes` keeps LF. Git for Windows writes CRLF otherwise.

## 2026-12-22. A lookup in the table `search` scans it

`bundle` and `page_id` are `UNINDEXED` in the FTS5 table `search`. Each
call of `locationOf()` therefore reads the table up to the page. Call it
for the pages an answer shows, never for every match of a filter.

## 2026-12-22. A worker thread in Next.js and in Vitest

- Turbopack bundles a thread from `new Worker(new URL("./x.ts",
  import.meta.url))` of `node:worker_threads`, also into the standalone
  output. The call must have this form. Checked with Next.js 16.5.0.
- In Vitest such a thread does not run, because Node does not resolve the
  imports of the TypeScript sources. `test-support/build-in-process.ts`
  builds in the process of the test, the browser tests run the thread.
- A test that moves the clock past the interval takes its base time after
  the first reading, which itself takes a while.

## 2026-12-22. `snippet()` costs more than the match

- `snippet()` reads and splits the text of a page. Call it for the hits an
  answer shows, in a second query.
- `MATCH ? AND rowid IN (...)` runs the whole query once per row. With
  `+rowid IN (...)` it runs once and calls `snippet()` only for these rows.
  For 5,000 rows and two short prefixes that took 0.6 s instead of 20 s.
- Both queries of a search run in one turn of the event loop. The library
  replaces the index in the same thread, so the row ids stay valid.

## 2026-12-22. Scrolling in a browser test

- **A click on a button that is away or moving scrolls the page.** On a
  narrow screen the reading bar leaves while the page scrolls down and
  glides back. Playwright scrolls such a button into view, and a sticky
  element is reached only at the top of the page. The test scrolls up first
  and sets `reducedMotion: "reduce"`, so that the bar stands at once.
- **Two calls of `scrollTo()` in one frame are one scroll event.** A script
  that watches the direction sees no movement. Wait for a frame between them.
- **`git http-backend` speaks CGI:** the variables of the request in its
  environment, the headers of the answer before the first empty line, with
  the status as `Status:`. It needs `GIT_HTTP_EXPORT_ALL` and passes the
  protocol on through `GIT_PROTOCOL`.
- **The browsers of Playwright cannot be loaded in every cloud container.**
  Firefox and WebKit then run only on GitHub (`long.yml`, by hand).
- **Firefox without a GPU has no WebGL**, and the graph shows its list
  instead. It draws in software with the setting `webgl.force-enabled` and a
  display, also a virtual one, even when it runs headless.
- **`clientWidth` of an inline element is 0.** In Chromium its `scrollWidth`
  is 0 as well, so a comparison of the two always holds there and tests
  nothing. Measure the block around it.
- **WebKit breaks off `page.goto()` while `router.refresh()` still runs.**

## 2026-12-22. Measuring the search

- `OKF_SEARCH_REPORT=1 npx vitest run tests/search-quality.test.ts` prints
  the counts and the misses. With `OKF_TEST_MODELS=<dir>` it measures the
  model too, in about 80 seconds, most of it for the vectors.
- The questions were compared in three ways of adding other forms of a
  word. Adding them to the query for any word made whole questions worse:
  a rare form weighs more in bm25 than the word that was typed.
- A misspelling from the questions must not stand in a page of `manuals/`:
  the word is then found and no longer corrected.
- A temporary table `fts5vocab(main, search, row)` works on the read-only
  connection of the index. Reading some 60,000 words took about 50 ms.
