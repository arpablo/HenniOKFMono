---
type: Application
title: Bundle viewer
description: The web application @okfmono/bundle-viewer, which shows exactly one OKF bundle from a configured directory or zip file - its configuration, routes, how it keeps the index current, its languages, and its tests.
tags: [app, nextjs, viewer, configuration, playwright]
generated: { by: claude-code/2.1.337, at: "2026-12-06T14:00:00Z" }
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
| `OKF_DATA` | the directory of the index (`index.sqlite`) and of the unpacked zip file (`storage/`) and of the accounts (`accounts.sqlite`); `.data` in the working directory by default. It belongs to the application alone. |
| `OKF_ADMIN_LOGIN`, `OKF_ADMIN_PASSWORD` | the login and password of the first admin, created at start while there is no admin; afterwards they change nothing and may be removed |
| `OKF_ADMIN_NAME` | the name of the first admin shown on the pages; the login by default |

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
| `/api/graph?page=<pageId>&depth=1\|2` | the local graph of a page as JSON, for the panel `LocalGraph`; 400 for a malformed request, 503 without an index |
| `/sign-in?next=…` | signing in with login and password; `next` is a path of the application to return to |
| `/account` | the own name and password; for a signed-in account |
| `/admin/accounts` | the accounts: create, change the role, lock, set a password, remove; for an admin, 404 for others |
| `/admin/accounts/<id>` | the access tokens of an agent: issue one (shown once), revoke; the address of the MCP endpoint |
| `/api/mcp` | the MCP endpoint for agents with `Authorization: Bearer <token>`: the protocol 2026-07-28 with skills, and stateless Streamable HTTP of the 2025 era; 401 without a valid token |

The addresses of pages, media and the local graph are made in
`src/lib/addresses.ts` and given to `configureIndex()`, so every link the
packages build leads into these routes.

# Accounts and comments

The application has the accounts, comments and MCP endpoint of
[@okfmono/okf-next](../packages/okf-next.md), as
[Accounts, comments and MCP](../concepts/accounts-and-mcp.md) describes.
`accounts.sqlite` lies in `OKF_DATA`. The header shows "Sign in" or the
menu of the account; below every reading page stand its comments, for a
signed-in user or admin, or the way to sign in. `src/lib/instance.ts`
sets up the accounts with the data directory; `src/app/account-actions.ts`
holds the server actions that call those of the package.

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
  src/instrumentation.ts    the first build and the first admin at start
  test/app.test.ts          Vitest
  e2e/                      Playwright specs and the bundle they read
```

`globals.css` imports Tailwind CSS 4, the typography plugin and the style
sheet of `@okfmono/okf-react`, and scans the sources of the application.

# Tests

- **Vitest** (`test/app.test.ts`, with the other tests in `npm run check`):
  the configuration, the addresses, the choice of language, a directory
  read with the addresses of the application, a new build after a change,
  a zip file, a missing bundle as finding `source-fetch`, and the error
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
  The accounts (`e2e/accounts.spec.ts`): a wrong password, the way to
  sign in from a page and from a closed page, an admin who creates a user,
  who comments with markup that stays text, 404 for a user on the
  accounts, the admin who removes the comment, and an agent whose token
  reads over MCP with a client of the SDK. The first admin comes from
  `playwright.config.ts` with values only for the tests. The graph draws with
  SwiftShader when no GPU is there.
