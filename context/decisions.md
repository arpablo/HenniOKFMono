# Decisions

What the user decided and what Claude determined, with date. Read before
changing a determination, before asking a question that may already be
decided, or before entering a new decision. New decisions of the user are
appended with the next number. Own determinations go into the last list,
"unconfirmed", with the next letter and are named to the user; once
confirmed they move to the list "confirmed". A changed decision stays
with its date; the new one gets a number of its own.

## Decided by the user

On 2026-12-06:

1. **A monorepo for OKF applications.** This repository holds the
   reusable components for applications in the Open Knowledge Format. It
   is completely standalone and names no other repository as its origin.
   `AGENTS.md` and `context/` record the rules and the state of knowledge.
2. **A knowledge bundle.** `knowledge/` holds an OKF bundle that explains
   the structure and the components of this repository, so that another
   language model can learn its way around from it.
3. **Language.** The chat with the user is German; every file of the
   repository is English.
4. **OKF as the standard defines it.** The packages read OKF v0.3 and add
   no extension of the format of their own.
5. **Sources of bundles, for several applications.** A package knows five
   ways to hold bundles: a directory that is one bundle, a zip file that is
   one bundle, a Git repository (GitHub, Gitea or any other host) that is
   one bundle, a directory with several bundles and a Git repository with
   several bundles.
6. **Shared UI components with one style sheet; Tailwind may be assumed**
   (2026-12-06). `@okfmono/okf-react` takes over five parts several
   applications need: the findings, the list of sources, the navigation of
   a page (breadcrumb, previous and next, table of contents), "Linked
   from", and the search results (excerpt, count, bundle filter, facets,
   hits, paging), with a style sheet they share. The style sheet may
   require Tailwind CSS 4.
7. **The graph and the image viewer for several applications**
   (2026-12-06). A graph is limited to one bundle or is the local graph of
   a page.
8. **Determination T confirmed** (2026-12-06): the graph splits in two
   modules of `@okfmono/okf-index`, `graph-model` (types, `GRAPH_LIMIT`
   5000, `TYPE_COLOURS` 10, `typeSlots()`, `degreesOf()`; no import, safe
   in the browser) and `graph` (`bundleGraph()`, `localGraph()`,
   `readGraphRequest()`, `graphFor()`). A node's id is its `pageId`, since
   a graph never leaves its bundle. Without an index the functions answer
   null; an unknown bundle or page gives an empty graph.
9. **Determinations U to X confirmed** (2026-12-06):
   - U. Every page is a node; edges are the links between any two pages
     (`page_link`, kind `link`) and the path fields of concepts (`edge`).
     The graph of a bundle has the options `files` and `orphans`; the local
     graph has one or two steps.
   - V. The drawing uses Sigma.js 4, Graphology 0.26 and ForceAtlas2 0.10
     (MIT), dependencies of `@okfmono/okf-react`, loaded only in the
     browser, from a fixed start; colours from the tokens
     `--color-okf-graph-1` to `-10` and `-none`. A click opens the page
     through `next/navigation`; `next` is a peer dependency.
   - W. `LocalGraph` loads from a route of the application given as `src`
     and adds `depth`; client components take plain labels, no functions.
   - X. `ImageViewer` is rendered once in the layout, finds
     `.okf-content img.okf-image` (or `selector`) after every change of
     page and opens a modal dialog; images inside links stay links.
10. **Determinations A to S confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
11. **The first application** (2026-12-06): a web application that shows
    exactly one OKF bundle; the path of the bundle is configured.
    Determinations Y to AF.
12. **The second application** (2026-12-06): a web application that shows
    several bundles; its sources are configured. The folders use the
    photos of an empty steel folder and of a bundle (`folder.webp`,
    `bundle.webp`), which the user supplied. Determinations AG to AM.
13. **Examples, tags and graphs in every application** (2026-12-06): the
    test bundles of the OKF project and the coffee machine bundle lie in
    `examples/`, with every front-matter key `x-` removed; the tag cloud
    and the graph view work in every application. Determinations AN to
    AS.
14. **Determinations AN to AS confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
15. **Determinations Y to AM confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
16. **Accounts, comments and MCP in every future application**
    (2026-12-06): user management with the roles user, admin and agent;
    users comment, admins create accounts, agents reach the contents over
    MCP. The newest MCP with skills, and backward compatible over the old
    MCP interface. Built as reusable components. This changes the rule of
    the package graph that accounts, comments and MCP stay outside the
    packages. Determinations AT to BG.

## Determined by Claude, confirmed

Confirmed by the user with decision 10 (A to S), decision 15 (Y to AM)
and decision 14 (AN to AS); T to X moved up as decisions 8 and 9.

On 2026-12-06:

- **A. The scope `@okfmono`.** The packages are named `@okfmono/okf`,
  `@okfmono/okf-index`, `@okfmono/okf-react`. They are private and not published.
- **B. Three packages, cut along dependencies.** The reading core needs
  only Node and the Markdown and YAML libraries; the index adds SQLite;
  the React components sit on top. What belongs to
  one application stays out: environment and root directory, accounts and
  roles, routes and pages, Git sources and the sync, records (folders,
  comments, ratings, tags), the type library, style variants, the graph
  view and the agent interface (MCP). Each depends on an application's
  storage or permissions; a later package may take one of them once a
  second application needs it.
- **C. Source packages without a build.** `exports` points at the
  TypeScript files; each module is a subpath (`@okfmono/okf/resolve`),
  there is no barrel file. Applications compile the packages along
  (`transpilePackages` in Next.js).
- **D. The index is configured, not tied to an environment.**
  `configureIndex()` names the index file, where a bundle lies and,
  optionally, the addresses of pages, media and bundle pages; the defaults
  are those of `@okfmono/okf/addresses`. The views of a reading page
  (`view.ts`) belong to the index package and define their own types of
  the table of contents.
- **E. Labels as sections.** The OKF components take `t: OkfLabels`, the
  sections `reading`, `trust`, `markers`, `contract` and `findings` in
  English (`okfEn`) and German (`okfDe`). An application spreads them into
  its own dictionary.
- **F. License Apache 2.0**, with `NOTICE` naming the copyright holder and
  the third-party fixtures.
- **G. The lock file is made with npm 11**, because npm 10 fails without
  one (`context/memory.md`); `npm ci` works with both.
- **H. A package of its own, `@okfmono/okf-sources`,** beside
  `@okfmono/okf-index` on top of `@okfmono/okf`. It does not import the
  index: a `SourceBundle` has the shape of a `BundleLocation`, and
  `bundleRootOf()` serves as `bundleRoot` of the index configuration.
- **I. The layout is named, not guessed.** A directory or repository says
  `layout: "bundle"` or `"collection"`; a zip file is always one bundle.
  In a collection every subdirectory with a Markdown file is a bundle
  (`subBundles()` of `@okfmono/okf/bundle`).
- **J. The list of sources** is JSON with the fields of each kind (`id`,
  `kind`, `layout`, `directory`, `file`, `url`, `ref`, `path`,
  `tokenVariable`); a field of another kind makes an entry invalid. At most
  100 sources. Relative paths resolve from `base`, which the application
  gives. The prefix of token variables is `OKF_SOURCE_` by default and set
  by the application.
- **K. Git as before:** the program `git` over HTTP(S), shallow, without
  the configuration of the computer, the token only as a header; the
  schemes can be widened by the application (the tests use `file:`). One
  fetch stops after 5 minutes.
- **L. Zip files are local files**, read with `yauzl`. A zip that holds
  everything in one folder has its bundle in that folder; symbolic links
  and `__MACOSX/` are left out, encrypted entries refused; at most 20 000
  entries and 512 MB unpacked. Downloading a zip file is the
  application's.
- **M. The storage belongs to the package.** One subdirectory per Git or
  zip source with `state-<hash>/` and `state.json`; a bundle's location
  starts with its state. `cleanUpStorage()` removes everything else in the
  storage, so it holds nothing of the application.
- **N. Findings of sources** carry the source id as scope: `source-fetch`
  when fetching, unpacking or reading fails (the last state stays),
  `source-empty` when a source has no bundle.
- **O. The style sheet is `@okfmono/okf-react/styles.css`** for Tailwind
  CSS 4, a peer dependency. It holds `@source "./"`, the tokens in `@theme`
  and the rules of the classes `okf-*` in `@layer components`. The markup
  keeps semantic class names, not utilities; only `sr-only` stays a
  utility.
- **P. The tokens are named `okf`** (`--color-okf-*`, `--font-okf-*`,
  `--radius-okf*`, `--spacing-okf-anchor`), so they meet no token of an
  application. Their defaults are a calm light palette in `oklch`; the
  fonts are system stacks, no font files ship.
- **Q. The components take data, not queries.** `LinkedFrom` takes the
  edges and a function `page`; the navigation takes `pageNavigation()`;
  the search parts take the `SearchResult` and functions `href` for the
  addresses. The state of a search stays in the address: the facets are
  fields of the application's form (method GET), the bundle filter and the
  paging are links.
- **R. `pageLink()` and `pageNavigation()` in `@okfmono/okf-index/view`**
  give a page as title and address and the navigation of a page (bundle,
  trail without the page itself, previous and next in the order of the
  outline, the position).
- **S. `SourceList` names a token variable and says whether it is set**,
  which the application tells it with `tokenSet`; the value never reaches
  the component. The error of a source stays English (`lang="en"`), as does
  the text of a finding.

- **Y. `apps/bundle-viewer`, package `@okfmono/bundle-viewer`,** Next.js 16
  with the App Router, Tailwind CSS 4 and the typography plugin; port 3380
  for development and start, 3381 for the browser tests.
- **Z. The configuration is the environment:** `OKF_BUNDLE` (required; a
  directory, or a zip file when the path ends in `.zip`; relative to the
  working directory) and `OKF_DATA` (index and storage, `.data` by
  default). The directory holds the bundle itself (layout `bundle`).
  Without `OKF_BUNDLE` the pages say so; nothing crashes.
- **AA. The index follows the bundle:** at most every 5 seconds a request
  reads the source again; a new version gives a new index, built into a
  new file and moved into place. When reading fails, the last state stays.
- **AB. The addresses:** `/` (root `index.md` or the first page),
  `/read/<route>`, `/search`, `/graph`, `/about`, `/media/<file>?v=`,
  `/api/graph`. No slug of the bundle in any address, because there is
  only one.
- **AC. The language** is the cookie `okf-locale` (a year), else
  `Accept-Language`, else English. The German of the application stands
  in `apps/bundle-viewer/src/i18n/de.ts`, which joins `labels-de.ts` as a
  place for German.
- **AD. No path of the server is shown:** `/about` names the basename of
  the directory or zip file and takes the path out of errors and findings.
  Media are served only when the index lists them, with a sandboxing CSP;
  the pages ask search engines not to index them.
- **AE. Browser tests with Playwright 1.63.0 and axe** (WCAG 2.1 AA),
  pinned, with an `overrides` entry for `playwright-core`; on a desktop
  and a phone; in the workflow "Check" after `npm run check`.
- **AF. Two small changes to packages:** `styles.css` of
  `@okfmono/okf-react` takes the backticks of the typography plugin off
  inline code in `.okf-content`; `load.ts` of `@okfmono/okf-sources`
  marks its run-time paths with `turbopackIgnore`.

- **AG. `apps/bundle-library`, package `@okfmono/bundle-library`,** built
  like the bundle viewer; port 3382, 3383 for the browser tests. The two
  applications share no code of their own: what both need lies in the
  packages, the rest (reading page, language, notices) is copied.
- **AH. One library file** names everything: `OKF_LIBRARY` points to a
  JSON object with `title`, `sources` (the list of `@okfmono/okf-sources`)
  and `folders`. Relative paths count from the folder of the file. Tokens
  stay in variables `OKF_SOURCE_*`. `OKF_DATA` as before;
  `OKF_REFRESH_SECONDS` (60 by default, at least 5) because Git sources
  should not be asked every few seconds.
- **AI. Folders come from the library file**, not from a page of
  administration, since the application has no accounts: id, name,
  parent, image, bundle slugs; at most three levels and 200 folders, names
  unique among siblings; faulty ones are left out and named. A bundle may
  stand in several folders or none.
- **AJ. Start page:** folders of the top level, then the bundles in no
  folder; folder pages with the way back and a search in the folder and
  its subfolders; on a page of a bundle the folders it stands in.
- **AK. The addresses:** `/bundles/<slug>` with `/read/<route>` (the
  graph moved to `/graph`, see AS), `/folders/<id>`, `/media/<slug>/<file>`,
  `/folder-image/<id>`, `/api/graph?bundle=`, `/search`, `/about`.
- **AL. Images of tiles:** a folder shows its own image (JPEG, PNG or WebP
  by its first bytes, at most 10 MB) or `folder.webp`; a bundle its cover
  or `bundle.webp`. Both photos lie in `public/illustrations/` of the
  application, not in a package.
- **AM. A change of folders or title needs no new index;** only a change
  of the sources or their versions builds one. When the library file
  cannot be read, the last state stays and the page about the library
  says why.

- **AN. `examples/` holds five bundles:** the four of the folder
  `bundles/` of the OKF project at commit 527e81a, each renamed with the
  prefix `okf-` (`acme_retail` becomes `okf-acme-retail`), without the
  file `viz.html`, under the Apache License 2.0 (copied as
  `LICENSE-APACHE-2.0`); and `fina-s1`, the only coffee machine bundle
  found, under CC BY 4.0. `THIRD-PARTY.md` names origins and changes,
  `NOTICE` points to it, `library.json` lets the library show them.
- **AO. "Remove all x- properties"** is read as: every top-level key of
  the front matter that starts with `x-`, with its value; nothing in the
  body, so a log line that names `x-acme-not` stays. The actor
  `henniagent/1.0` in `generated.by` stays, as it is a value, not a key.
  `tests/examples.test.ts` checks that no such key is left.
- **AP. Tags come from the front matter,** read only: normalized to
  lowercase with single spaces, counted per page once. `tag-model` in
  `@okfmono/okf-index` holds the pure part (types, `normalizeTag`,
  `cloudStep` with five steps on a logarithmic scale) so that
  `@okfmono/okf-react` can import it without SQLite; `tags` holds
  `tagCloud()` and `pagesWithTag()`.
- **AQ. The components** `TagCloud` and `TaggedPages` in the module
  `tags` of `@okfmono/okf-react`, labels in the section `tags`; `HeadLine`
  links the tags of a page when it gets `tagHref`.
- **AR. The addresses of tags:** the viewer `/tags` and `/tags/<tag>` for
  its bundle; the library `/tags` over every bundle, with `?bundle=` for
  one or `?folder=` for a folder and its subfolders, kept on the way to
  `/tags/<tag>`; a tag on a reading page of the library leads to its
  pages in that bundle. A tag no page of the scope carries is 404.
- **AS. The graph of the library** moves from `/bundles/<slug>/graph` to
  `/graph?bundle=<slug>`, reached from the header with a choice of the
  bundle (the first by title without one); a graph still never leaves
  its bundle (decision 8). Both applications have "Graph" and "Tags" in
  the header.

## Determined by Claude, unconfirmed

- **AT. Own accounts, no library of authentication:** passwords with
  scrypt of `node:crypto` (N 16384, r 8, p 1, 32 bytes), session and
  access tokens as random values stored only as SHA-256; no passkeys and
  no sign-in through another provider for now.
- **AU. The permissions of the roles:** user: comment; admin: comment,
  moderate (remove any comment), manage accounts; agent: use MCP only,
  without password and without web sign-in. Reading the bundles stays
  open to everyone.
- **AV. The first admin from the environment:** `OKF_ADMIN_LOGIN`,
  `OKF_ADMIN_PASSWORD` and `OKF_ADMIN_NAME` create it at start while no
  admin exists; then they change nothing. No page to register.
- **AW. Rules of signing in:** sessions of 14 days in the cookie
  `okf_session` (HttpOnly, SameSite Lax, Secure behind HTTPS); a login is
  blocked 15 minutes after 10 failures; an unknown login answers like a
  wrong password; passwords of 12 to 200 characters; logins of 2 to 40
  letters, digits, dots, hyphens or underscores.
- **AX. Guards:** the last unlocked admin stays an unlocked admin; an
  admin cannot lock, demote or remove the own account; locking ends the
  sessions; a new password ends the other sessions; an agent that changes
  its role loses its tokens.
- **AY. Comments are seen by signed-in users and admins only,** not by
  readers without an account and not by agents over MCP.
- **AZ. A comment belongs to a page by bundle slug and route,** is plain
  text of at most 4000 characters, is changed by its author only and
  removed by its author or an admin; it stays without a name when its
  author is removed.
- **BA. One database:** `accounts.sqlite` in `OKF_DATA` holds accounts,
  sessions, tokens and comments.
- **BB. The MCP endpoint `/api/mcp`:** the protocol 2026-07-28 of the
  SDK 2.4 with the skills extension (SEP-2640), and Streamable HTTP of
  the 2025 era without sessions on the same address. The transport
  HTTP+SSE of 2024-11-05 is not served, because the SDK 2 no longer has
  it.
- **BC. The tools of MCP read only:** `list_bundles`, `search`,
  `read_page`, `page_links`, `bundle_outline`, `list_tags`,
  `pages_with_tag`, each with `readOnlyHint`; the resource
  `okf://page/<bundle>/<route>`; the skill `okf-reading`. Agents see every
  bundle of the index.
- **BD. Access tokens** are made for agents only, named, shown once with
  the prefix `okfa_`, listed with when they were last used, and revoked
  by an admin on the page of the agent.
- **BE. The split into packages:** `@okfmono/okf-accounts`,
  `@okfmono/okf-comments` and `@okfmono/okf-mcp` without a framework;
  the forms and lists in `@okfmono/okf-react`; `@okfmono/okf-next` for
  Next.js with the session, the actions, the pages as server components
  and the MCP route. An application keeps only its routes and one file
  with `"use server"`.
- **BF. The addresses:** `/sign-in`, `/account`, `/admin/accounts`,
  `/admin/accounts/<id>` for the tokens of an agent, `/api/mcp`; the
  accounts in the header of every page, the comments below every reading
  page.
- **BG. After a form, the page is fetched afresh** (`refresh()` before the
  redirect), and a comment written successfully returns to its page
  without an anchor; a notice of what went wrong stands in the query
  (`?notice=`, `?comment=`).

The next determination gets the letter BH.
