# Status: Accounts and comments

What exists and since when, on accounts, sign-in, permissions, visibility, comments, ratings.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2026-12-30: the user management as a list that unfolds

`/users` shows two lines per account, the forms of an account behind a click,
and the form for a new account behind a button (`UserManager` in
`accounts.tsx`). Decision 192, determination MK.

## 2026-12-21: bundles visible by default, `OKF_VISIBILITY_STRICT`

A bundle the admin has not set is seen by everyone; the admin hides it on
`/settings/visibility` (decision 108, determination II). With
`OKF_VISIBILITY_STRICT=true` a new bundle stays with the admins until an admin
releases it, as since 2026-12-19. The settings page says which rule
applies. The documentation, the series, `README.md`, `INSTALL.md` and the
Compose file for a VPS say so.

## 2026-12-19: bundles stay with the admins until released, no reading history

A new bundle is seen by the admins only until an admin releases it on
`/settings/visibility` (decision 104, determination IC). An existing
installation keeps its bundles visible: at its first start the viewer
writes the level of every bundle it holds into `visibility.json`, version
2. The reading history is gone with its tables, its actions, the section
under Favorites and the links "Continue reading" and "Continue". The
documentation and the series say so. `npm run check` 664 tests, browser
tests 118.

## 2026-12-15: which bundles guests and users see

The admin gives each bundle a level on `/settings/visibility`:
"Everyone" (the default until decision 104), "Signed-in accounts" (users and agents alike)
or "Admins only". An admin sees every bundle. A hidden bundle is missing
for that reader everywhere, MCP and the plugins included, and its
addresses answer 404. The index leaves it out of every query through
temporary views per connection (`scope` of `@okfmono/okf-index`), and the
viewer runs every page, route and action with the scope of its account
(`bundle-visibility` of `@okfmono/okf-next`). Comments, ratings and saved
pages on a hidden bundle stay stored and unseen. The levels stand in
`visibility.json` of the data directory. Decision 88, determination HO.
`npm run check` 647 tests, browser tests 114.

## 2026-12-14: comments on the fields of a concept

In the comment mode the fields of the panel "Concept" are places too:
the concept as a whole, its translations, its copies, each relation and
the technical details. They open the same dialog and carry the same
speech bubbles. Decision 83, determination GS.

## 2026-12-14: a comment on the whole concept

The head of a reading page has the button "Comment on the whole concept"
with the number of the open comments on it, without the comment mode.
"Page details" shows the number of the open comments on the panel
"Concept". Determination GT.

## 2026-12-13: comments for every account, a layout for oneself

Every signed-in account sees every comment. A user replies to the own
ones, the admin and agents to every one. Users and the admin choose one
of the layouts for themselves on `/layout`, kept in a cookie. On
`/settings/viewer` the admin allows guests to read the comments and to
choose a layout, both off by default. Decision 82, determination GP.
`npm run check` 591 tests, browser tests 96.

## 2026-12-12: trusted origins and request limits

- **Decision 78:** the two urgent points of small effort of the security
  audit (determination GG).
- **`@okfmono/okf-accounts`:** `limits` with the sliding window, the MCP
  requests at the same time and the answer 429, `trustedOrigins()`, the
  sign-in limit per user name.
- **`@okfmono/okf-next`:** `OKF_TRUSTED_ORIGINS` and the five limits in
  the environment, 429 in the routes of MCP, comments and `/sync`, which
  checks `Origin` against the trusted origins.
- **OKF Viewer:** the upload of a cover image is limited, Compose passes
  `OKF_TRUSTED_ORIGINS`, the browser tests set high limits.
- Open from the audit: private access, admin authentication, a Content
  Security Policy, scopes of agent keys, a log of security events, the
  checks in CI.

## 2026-12-12: a new password twice

- **Decision 79:** every form that sets a password asks for it twice.
- **`@okfmono/okf-accounts`:** the rejection code `passwordMismatch`.
- **`@okfmono/okf-react`:** the field "Repeat the password" in the four
  forms, labels in English and German.
- **`@okfmono/okf-next`:** the actions compare `passwordRepeat`.
- **OKF Viewer:** browser tests for a differing repetition.

## 2026-12-12: signing up, e-mail and a forgotten password

- **Decision 80:** self-registration by configuration, off by default
  (determination GH).
- **`@okfmono/okf-accounts`:** signing up with a confirmed address, the
  approval by an admin, a forgotten password, a new address, an address
  given by the admin, an optional captcha, the delivery of e-mail as a
  function of the application.
- **`@okfmono/okf-next`:** `mail` with SMTP over Nodemailer, the
  variables `OKF_SIGN_UP`, `OKF_SMTP_*`, `OKF_MAIL_*`, `OKF_CAPTCHA*`,
  the pages to sign up, for a forgotten password and a new one,
  `approveAction()`.
- **`@okfmono/okf-react`:** the forms to sign up and for a new
  password, the own address, the approval in the user management,
  `captcha`.
- **OKF Viewer:** the routes `/sign-up`, `/forgot-password`,
  `/reset-password`; tried in Chromium against a local mail server.
- Open: no browser test of these pages, no test against a real mail
  provider or a captcha service, mails of an approval in the language of
  the admin.

## 2026-12-12: the reason of a passkey that was not added

- On the VPS adding a passkey on an iPad failed with "That did not
  work." Better Auth adds a passkey only within a day of signing in
  (`freshAge`, `SESSION_NOT_FRESH`), reproduced locally. Determination
  GJ.
- **`@okfmono/okf-react`:** the reason of the device or the server, and
  "Sign in again" for a sign-in older than a day.
- **OKF Viewer:** a browser test adds a passkey with a virtual
  authenticator.

## 2026-12-08: the comment mode

- **The comment mode** (decision 29, determinations DU to DY): the speech
  bubble of `HeaderMenu`, `comment-mode` and `comment-mode-state` in
  `@okfmono/okf-react`, `model` and the new storage with replies and the
  states open and archived in `@okfmono/okf-comments`, `comments-route`
  and `PageCommentMode` in `@okfmono/okf-next`, `/api/comments` in the
  bundle viewer. `CommentsPanel`, `PageComments` and the comment actions
  are gone.
- **The list of all comments** (decision 30, determination DZ):
  `/comments` with `CommentsPage`, `CommentList` and `COMMENT_PARAM`;
  the filter by bundle and author (decision 31, determination EA);
  paging, 20 to a page (decision 32, determination EB).
- **Comments in the MCP tools** (decision 33, determination EC):
  `list_comments`, `get_comment`, `comment_on_page` and
  `reply_to_comment` in `comments` of `@okfmono/okf-mcp`, the store
  `mcpComments` in `@okfmono/okf-next`, the permission `review`; the
  agent comments and answers as its own account.
- **Three bundles in the folder Knowledge** (decision 35, determination
  ED): `knowledge/` as HenniOKFMono, and in `manuals/` the bundles
  HenniOKFQuickstart and HenniOKFManual.
- **Alerts of GitHub** (decision 37, determination EE): `> [!TIP]` and
  the other kinds in their colours, in `OkfMarkdown`.
- **"Search in"** (decisions 39 and 41, determination EF): the search on any
  number of folders and bundles, in the field of the header and on the
  search page.
- **Screenshots in the handbooks** (decisions 40 and 41, determination EG), from
  `apps/bundle-viewer/scripts/manual-screenshots.mjs`.
- **After a review** (2026-12-08, determinations EH to EJ): a broken
  library file keeps the last state with its index and fetched sources,
  and `POST /sync` names each source as `read`, `cached` or `failed`
  (EH); the backup service removes old archives only after a backup that
  succeeded, runs once with `--once`, and the workflow "Image" restores
  its archive into a fresh container, `tests/backup.test.ts` with
  accounts, comments and replies (EI); the list of all comments and
  `list_comments` let the database filter, count and page (EJ).
- **The lasting identity of a page** (decision 42, determinations EK
  and EL): comments and ratings hang on `dir:<source id>/<name>` and
  `route:<route>` from `identity` of `@okfmono/okf-index`, through
  `places` of `@okfmono/okf-comments`; earlier records are adopted where
  the index knows their bundle. The comment mode finds a place whose
  text changed again by its excerpt (`comment-place`). No bundle changes.
- **The panel of a page** (decision 43, determination EM): "About the
  page" opens a panel on the right with "Details" and "Graph"
  (`page-panel` of `@okfmono/okf-react`), over the page or pinned as a
  column from 90rem on; the reading bar on a phone has "Contents" and
  "About the page"; the head of a page keeps the title, the badges and
  the notices; the view is kept from page to page (decision 44).
- **The search page** (decision 45, determination EN): the count with
  where the search looked below the field, the filters set as chips,
  the facets behind "Filter", and after no hit the same words in every
  bundle or without the filters.
- **Comments at their place** (decision 46, determination EO): a speech
  bubble with the number of open comments beside each place, also
  outside the comment mode; its thread in the panel of the page, in place
  of a pinned view until it closes. Next, each after the user's
  agreement: the start page, boxes of warnings.
- **The start page** (decision 47, determination EP): a search field
  over every bundle, the folders and the loose bundles as compact cards
  with what is inside and an image only of their own. Every determination
  up to EO is confirmed.
- **An article** (decision 47, determination EQ): the bundle
  `introducing-henniokf` in `manuals/`, in the folder Knowledge.
- **A variant of the espresso machine** (decision 53, determination
  EW): the example bundle `fina-s2`, without keys of the profile.
- **The packages read the profile** (decision 63, determination FK):
  `@okfmono/okf/scp`, `ReadBundle.profile`, findings `scp-...`; step 1
  of 5. The index, the viewer and MCP do not use it yet.
- **Relations in the profile** (decision 60, determinations FH and FI):
  the page "Relations" of `okf-structured-concept-profile`.
- **Maps in the profile** (decision 59, determination FE): the page
  "Maps" of `okf-structured-concept-profile`, a concept marked with
  `role: map` that holds the structure of a bundle.
- **The espresso machines with the profile** (decision 58,
  determination FD): `fina-s1-scp` and `fina-s2-scp`, copies with the
  map `x-okf-scp`; pages with the same text share their concept id,
  the others relate as `variant-of` (decision 62, determination FJ).
- **The draft of the OKF Structured Concept Profile** (decision 48,
  determinations ER and ES): the bundle `okf-structured-concept-profile`
  in `manuals/`, version 0.1, with the answers of decision 49
  and the concept id as a URN of decision 50 (determination EU) and its keys in one map `x-okf-scp` of decisions 51 and 52
  (determination EV); no package reads the profile yet.

## 2026-12-07: ratings

- **`@okfmono/okf-comments`:** `ratings`, one to five stars per account
  and page in the table `rating`, the average open to everyone
  (determinations CT to CX).
- **`@okfmono/okf-react`:** `ratings` with `RatingLine` and
  `FavoriteList`; `AccountMenu` links the favorites.
- **`@okfmono/okf-next`:** `PageRating`, `FavoritesPage`, `rateAction()`,
  `FAVORITES_PATH`; **`@okfmono/okf-accounts`:** the permission `rate`.
- **The bundle viewer:** the stars above the comments of every reading
  page through the server action `ratePage()`, and `/favorites`.

## 2026-12-06: accounts, comments and MCP

- **Packages:** `@okfmono/okf-accounts` (roles, accounts, sessions,
  access tokens), `@okfmono/okf-comments`, `@okfmono/okf-mcp` (the
  protocol 2026-07-28 with skills, stateless Streamable HTTP of the 2025
  era) and `@okfmono/okf-next` (Next.js: cookie, actions, pages, MCP
  route); `accounts`, `token-issue` and `comments` in
  `@okfmono/okf-react` (decision 16, determinations AT to BG).
- **The bundle viewer:** sign-in, the own account, the accounts for an
  admin, the tokens of an agent, comments below every reading page,
  `/api/mcp`; the first admin from `OKF_ADMIN_LOGIN` and
  `OKF_ADMIN_PASSWORD`.
- **`knowledge/`:** the four package pages and the concept
  `concepts/accounts-and-mcp.md`; the package graph changed.
- **Tests:** 29 test files, 268 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; 20 browser tests of the bundle viewer pass, among them a real MCP client with a token.

## 2026-12-06: accounts on Better Auth

- **Decision 17:** the accounts follow the user management that is tried
  and tested in practice; nothing new without good reason. Determinations
  AT to BG are withdrawn, BH to BR take their place.
- **Decision 18:** the user confirmed BH to BR.
- **`@okfmono/okf-accounts`:** Better Auth 1.7.26 with username, admin,
  passkeys and API keys; the roles user, admin and agent; the first admin,
  the last admin, API keys only for agents, `identify()`.
- **`@okfmono/okf-mcp`:** the handler answers 401, 403, 405, 413 and 503
  itself and serves the revisions of 2025 without a session; `/mcp`.
- **`@okfmono/okf-comments`** on the signed-in account of the bundle viewer;
  **`@okfmono/okf-react`** with the client components of signing in, the
  first admin, the own account with passkeys and the user management;
  **`@okfmono/okf-next`** with the environment (`OKF_URL`,
  `OKF_AUTH_SECRET`, `OKF_SIGN_IN_LIMIT`, `OKF_SETUP_TOKEN`), `authRoute()`
  and the pages `/sign-in`, `/account`, `/users`.
- **The bundle viewer:** the routes `/sign-in`, `/account`, `/users`,
  `/api/auth/[...all]` and `/mcp`; `/admin/accounts` and `/api/mcp` are
  gone; the browser tests create the first admin in a project "setup".
- **Tests:** 29 test files, 271 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; 26 browser tests of the bundle viewer pass.
