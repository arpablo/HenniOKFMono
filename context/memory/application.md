# Memory: the application, accounts, comments and MCP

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
  A cache in the module next to such a state is empty in every route at
  first (2026-12-22): the first MCP search saw a ready model as `indexing`.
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
  the number of the paragraph. The files of `fina-scp-combined`
  (HenniOKFExamples) are
  copies of the four bundles and must keep their text, since a copy of
  the same revision that reads differently is `scp-revision-diverged`.
- **A page added to `e2e/library`** changes counts elsewhere: a second
  page of the type `Task` in the garden guide broke two tests of the
  types, so the page with embeds has a type of its own.

## The knowledge bundle

- **The reading core checks it.** A broken link is the info
  `link-broken`, so `tests/knowledge.test.ts`, which expects no finding at
  all, catches every broken link of `knowledge/`.
- **Links to files of the repository** are written as code, not as links:
  they leave the bundle and would be `path-outside`.

## Private reading tools (2026-12-13)

Keep history writes out of server rendering. A prefetch can render a page
the reader never opens. Check consent again inside the write transaction
because another tab may have paused recording.

## 2026-12-22. A worker thread in Next.js and in Vitest

- Turbopack bundles a thread from `new Worker(new URL("./x.ts",
  import.meta.url))` of `node:worker_threads`, also into the standalone
  output. The call must have this form. Checked with Next.js 16.5.0.
- In Vitest such a thread does not run, because Node does not resolve the
  imports of the TypeScript sources. `test-support/build-in-process.ts`
  builds in the process of the test, the browser tests run the thread.
- A test that moves the clock past the interval takes its base time after
  the first reading, which itself takes a while.

## The desktop app keeps no library

- The viewer never replaces a stored `library.json` that has no
  `library-seed.json` beside it. A copy from an earlier version of the
  desktop app kept showing one bundle whatever was opened. The app now
  removes the library files before every start of the viewer, since its
  library holds only the one bundle (`apps/desktop/src/main.ts`).

## 2026-12-30. Paged.js measures what is there

- Paged.js 1.0.0-alpha.4 fills a page by measuring its content. An image or
  a font that loads later pushes the last lines out of the page, where they
  are cut off without an error. `public/print/print.js` therefore copies the
  content out of its `template`, which is inert, and waits for
  `image.decode()` and `font.load()` before it starts.
- WebKit skips the content of `content-visibility: auto` on paper too. Paged.js
  sets it on every page, so Safari printed white pages only. `print-document.ts`
  sets it to `visible` for print, makes a page a pixel lower than the paper
  (else a white page follows each), and takes the number of the footer from
  `print.js`.
- Paged.js counts the lines of a page as if a margin ended at the break. WebKit
  keeps such a margin at the top of the page, and draws the marker of a list
  item again where the item goes on, so the last lines were cut off (found
  2026-12-31, only with concepts that follow one another). `trimTop` in
  `public/print/print.js` takes both away after the layout. Chromium never
  shows this, so check a change of the print styles in WebKit too, by
  comparing the text of each `paged-page` with its `.page-area`.
- WebKit can be tried without a Mac: `gir1.2-webkit2-4.1` of Ubuntu prints
  through `WebKit2.PrintOperation` into a PDF. It is not Safari itself, and
  Playwright's WebKit makes no PDF.
- A browser writes a variable font into a PDF as Type 3 drawings. Files of
  one weight become TrueType.

## The desktop app keeps the cookies

- Chromium keeps no cookies for the protocol `okf-viewer` of the desktop
  app, so `document.cookie` writes nothing there. The bridge keeps what the
  viewer sets with `Set-Cookie`. A script that writes a cookie itself, as
  `public/print/print.js` does with `okf-print`, hands it over with
  `window.okfDesktop.setCookie()` when that exists.
