---
type: Application
title: Bundle viewer
description: The web application @okfmono/bundle-viewer, which shows exactly one OKF bundle from a configured directory or zip file - its configuration, routes, how it keeps the index current, its languages, and its tests.
tags: [app, nextjs, viewer, configuration, playwright]
generated: { by: claude-code/2.1.337, at: "2026-12-07T22:00:00Z" }
---

# What it is for

`apps/bundle-viewer` (`@okfmono/bundle-viewer`) is a Next.js application
that shows **exactly one** OKF bundle to readers: its pages with trust and
lifecycle, a search, the tag cloud with the pages of each tag, the graph
of the bundle and the local graph of each page, an image viewer, and a page about the bundle with its conformance
and findings. It never changes the bundle, needs no account and writes
only into its own data directory.

It uses all four packages: [@okfmono/okf-sources](../packages/okf-sources.md)
reads the bundle, [@okfmono/okf-index](../packages/okf-index.md) indexes
and searches it, [@okfmono/okf-react](../packages/okf-react.md) renders
it, and [@okfmono/okf](../packages/okf.md) gives the types and findings.

# Configuration

The variables of the environment, read by `src/lib/config.ts` and `@okfmono/okf-next`:

| Variable | Meaning |
| --- | --- |
| `OKF_BUNDLE` | the path of the bundle: a directory, or a zip file when the path ends in `.zip`; relative paths count from the working directory of the server. Required. |
| `OKF_DATA` | the directory of the index (`index.sqlite`) and of the unpacked zip file (`storage/`) and of the accounts (`users/`) and the style variants (`styles/`); `.data` in the working directory by default. It belongs to the application alone. |
| `OKF_SETUP_TOKEN` | the token that creates the first admin on the page to sign in while there is no account; afterwards it may be removed |
| `OKF_URL` | the main address, such as `https://<subdomain>.<domain>`; passkeys are bound to its host. Without it the address of the development server applies |
| `OKF_AUTH_SECRET` | the session secret, at least 32 characters; without it one is generated in `users/secret` |
| `OKF_SIGN_IN_LIMIT` | sign-in attempts per minute and address; 30 by default |
| `OKF_SYNC_TOKEN` | the instance token with which a script reads the bundle anew at `POST /sync`, as bearer token; without it only a signed-in admin can |
| `OKF_COMMIT`, `OKF_BUILT_AT` | the commit and the time of the build, shown on `/status`; set by whoever builds the application |
| `OKF_STYLE` | the style variant that applies while the admin has chosen none: `okf`, `standard`, `elegant` or the identifier of a custom one; `okf` by default |

A directory must hold the bundle itself, with its `index.md` at the top. A
zip file may hold it at the top or in one folder (see
[Sources](../concepts/sources.md)).

```bash
OKF_BUNDLE=<path-to-bundle> npm run dev --workspace=apps/bundle-viewer
# http://localhost:3380
npm run build --workspace=apps/bundle-viewer
OKF_BUNDLE=<path-to-bundle> OKF_DATA=<data-dir> npm run start --workspace=apps/bundle-viewer
```

Without `OKF_BUNDLE` every page says that no bundle is configured and
names the variable; the server warns once at start. When the bundle cannot
be read, the page about the bundle shows the error.

# Keeping the index current

`src/lib/bundle.ts` holds the one bundle and its index on `globalThis`.
On the first request, and then at most every five seconds
(`REFRESH_MS`), a request reads the source again with `loadSources()`.
When the version of the source (a fingerprint of the files of a directory,
the SHA-256 of a zip file) differs from the one the index was built from,
or the index file is missing, the index is built into a new file and moved
into place, so a reader never sees half an index. Requests that arrive
meanwhile wait for the same build. When reading fails after a good build,
the last state stays and the error goes to the log. `instrumentation.ts`
starts the first build when the server starts.

"Read now" on `/status` waits for a read that is running, then reads
the sources again and builds the index anew even when no version
changed; so does `POST /sync`, for a script with `OKF_SYNC_TOKEN` or a
signed-in admin. The state keeps the last read: when, how long, whether the
index was built, and the last failure with its time.

# Routes

| Address | What |
| --- | --- |
| `/` | the root `index.md` of the bundle, or its first page |
| `/read/<route>` | a page by its route; an unknown route is 404 |
| `/search?q=…` | the search with the facets of trust and lifecycle and paging, 20 hits a page; the state stays in the address |
| `/graph?files=show\|hide&orphans=show\|hide` | the graph of the bundle with its legend and its list |
| `/tags` | the tag cloud of the bundle: every tag of the front matter, sized by the number of its pages |
| `/tags/<tag>` | the pages with a tag, by title; a tag of the head line of a page links here; a tag no page carries is 404 |
| `/about` | title, OKF version, page count, conformance, time of the build, the source and the findings |
| `/media/<file>?v=…` | a file of the bundle that the index lists as media; everything else is 404 |
| `/api/search?q=…` | the search as JSON, with the facets `type`, `status`, `tier`, `stale` and `current=1`; with `suggest=1` at most eight titles for the search field of the header; 400 for a query over 200 characters, 503 without an index |
| `/api/graph?page=<pageId>&depth=1\|2` | the local graph of a page as JSON, for the panel `LocalGraph`; 400 for a malformed request, 503 without an index |
| `/sign-in?next=…` | signing in with username and password or a passkey; `next` is a path of the application to return to. While there is no account, the form for the first admin with the setup token |
| `/account` | the own account: password, passkeys, signing out; for every signed-in role |
| `/users` | the user management: create accounts, set role and password, ban, delete, and the API keys of agents (shown once); for an admin, the start page for others |
| `/favorites` | the own favorites: the pages a user or the admin rated, from the stars of a slider on (four by default, `min` in the address); a page no longer there is named without a link; a guest is sent to sign in |
| `/status` | the state of the instance for an admin: the last read with its duration and result, the button "Read now", the sources, the findings, the configuration (`OKF_BUNDLE`, the data directory, the accounts, whether the setup token and the instance token are set, the main address, where the secret comes from, the sign-in limit, the style variant) and the version with `OKF_COMMIT` and `OKF_BUILT_AT` |
| `/sync` | POST: reads the bundle anew and builds the index anew; with `OKF_SYNC_TOKEN` as bearer token or the session of an admin from the own address; 400 for a token in the address, 401 without either, 403 for another address or role, 500 when reading fails |
| `/settings/styles` | the choice of the style variant for everyone, with the way to the editor; for an admin, the start page for others |
| `/settings/styles/customize` | the editor of a custom style variant; for an admin |
| `/style.js` | the script that sets the style variant that applies on the page before it is painted |
| `/api/style` | GET: the variant that applies, its base and where it comes from; PUT `{ "id": … }`: the choice of the admin |
| `/api/styles`, `/api/styles/<id>` | GET: the custom variants; PUT and DELETE: save and delete one, for the admin; 401 without a session, 403 for another role |
| `/api/auth/…` | the routes of the accounts library: signing in and out, the session, the password, passkeys |
| `/mcp` | the MCP endpoint for agents, POST only, with the API key of an agent in `Authorization: Bearer okfa_…`: the protocol 2026-07-28 with skills, and the revisions of 2025 without a session; 401 without a key or with a session only, 403 for another role, 405 for GET and DELETE |
| `/llms.txt` | the orientation for language models after llmstxt.org: what the application is, its interfaces and pages, with the address of the request; open |
| `/agents.md` | the instructions for agents: connecting Claude Code, Codex or another harness to `/mcp` with an API key, the tools, the rules; open |
| `/openapi.json` | every route with its inputs as OpenAPI 3.1, made at the request; open |

The addresses of pages, media and the local graph are made in
`src/lib/addresses.ts` and given to `configureIndex()`, so every link the
packages build leads into these routes.

# Accounts, comments and ratings

The application has the accounts, comments and MCP endpoint of
[@okfmono/okf-next](../packages/okf-next.md), as
[Accounts, comments and MCP](../concepts/accounts-and-mcp.md) describes.
The accounts lie in `users/` of `OKF_DATA`. The header shows "Sign in" or the
menu of the account; below every reading page stand its comments, for a
signed-in user or admin, or the way to sign in. `src/lib/instance.ts`
sets up the accounts with the data directory; `src/app/account-actions.ts`
holds the server actions that call those of the package.
Above the comments stand the stars of the page: everyone sees the
average and the count, a user or the admin sets one to five stars, a
guest gets the way to sign in. `ratePage()` in `account-actions.ts`
takes the title from the index and calls `rateAction()` of the package;
the menu of the account links `/favorites` for a user and the admin.

# Style variants

The admin chooses the look of every page for everyone under "Layout" in
the menu of the account: OKF, Standard, Elegant, or a variant of their
own made in the editor, with colours, the name in the header, the text of
the footer, fonts, sizes, corners and the reading width
([@okfmono/okf-styles](../packages/okf-styles.md)). The variants lie in
`styles/` of `OKF_DATA`; `OKF_STYLE` names the one that applies until the
admin chooses. The layout loads `/style.js` in its head and renders the
title and the footer of the variant that applies.

# Safety

- The page about the bundle shows the name of the bundle's directory or
  zip file, never the path on the server; the path is also taken out of
  the error of the source and the texts of findings.
- `/media/` serves only files the index lists with a media type, through
  `realFile()` inside the root of the bundle, with
  `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; sandbox`
  and `X-Content-Type-Options: nosniff`; an SVG cannot run script. With the
  matching version `v` the answer may be cached for a year.
- Every answer carries `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: same-origin` and `X-Frame-Options: DENY`; the pages ask
  search engines not to index them.

# Languages

English and German. The labels of the packages (`okfEn`, `okfDe`) are
spread into the texts of the application in `src/i18n/en.ts` and
`src/i18n/de.ts`, which hold the German of the application. The cookie
`okf-locale`, set by the switch in the header for a year, decides; without
it the first language of `Accept-Language` that the application knows,
else English. Texts of a bundle stay as the bundle wrote them.

# Layout

```
apps/bundle-viewer/
  package.json, next.config.ts, postcss.config.mjs, tsconfig.json
  playwright.config.ts      the browser tests
  src/app/                  the routes, the layout, globals.css
  src/components/           the reading page, the language switch, notices
  src/i18n/                 the texts and the choice of language
  src/lib/                  configuration, addresses, the bundle and its index,
                            the setup of the accounts
  src/instrumentation.ts    the first build and the setup of the accounts at start
  test/app.test.ts          Vitest
  e2e/                      Playwright specs and the bundle they read
```

`globals.css` imports Tailwind CSS 4, the typography plugin, the style
sheet of `@okfmono/okf-react` and the fonts and variants of
`@okfmono/okf-styles`, and scans the sources of the application.

# Tests

- **Vitest** (`test/contract.test.ts`: the list of routes in `src/lib/contract.ts` against the route files under `src/app/`, and the three descriptions; `test/app.test.ts`, with the other tests in `npm run check`):
  the configuration, the addresses, the choice of language, a directory
  read with the addresses of the application, a new build after a change,
  a zip file, a read on request that builds anew, a missing bundle as finding `source-fetch`, and the error
  without `OKF_BUNDLE`.
- **Playwright** (`npm run test:e2e`): the application is built and started
  on port 3381 with the bundle `e2e/bundle` and a fresh `.data-e2e`.
  Chromium on a desktop and on a phone: the start page, a reading page with
  breadcrumbs, trust and "Linked from", a deprecated page, 404, the image
  viewer by keyboard, the media route, the search with a facet, the graph
  with an option, the local graph in one and two steps and full screen,
  the tag cloud, the pages of a tag and the tags of a page as links,
  the page about the bundle, both languages, and the folded contents on a
  phone. Every page passes axe with WCAG 2.1 AA.
  The accounts: the project "setup" (`e2e/accounts.setup.ts`) creates the
  first admin on the page to sign in, first with a wrong and then with the
  setup token of `playwright.config.ts`, then a user and an agent with an
  API key in the user management, and remembers the sessions.
  `e2e/accounts.spec.ts`: a wrong password, the way to sign in from a page
  and back, the gates of `/users`, `/account` and `/status`, the admin on
  `/status` without the value of the setup token and with "Read now", a user who comments with
  markup that stays text, the admin who removes the comment of another,
  the last admin who cannot be demoted, `/sync` with and without the
  instance token, the key of the agent read with
  clients of the protocol 2026-07-28 and of the SDK 1, and 401 without a
  key or with a session, 405 for GET.
  `e2e/ratings.spec.ts`: a guest who sees the stars but no choice and is
  sent to sign in for `/favorites`; a user who rates with a click and the
  arrow keys, keeps the stars after reloading, and finds the page in
  `/favorites` through the menu, with the slider that keeps `min` in the
  address, with axe; an admin whose stars count into the average and who
  removes them again.
  `e2e/styles.spec.ts` runs in the project "styles" after all others,
  because a choice changes every page: the script for a guest, 401 and
  403 for a guest and a user, the admin who chooses Standard and Elegant
  through the menu with axe on the choice and on a reading page, and who
  saves a variant with a name in the header in the editor, sees it on a
  reading page and deletes it again. The graph draws with
  SwiftShader when no GPU is there.
