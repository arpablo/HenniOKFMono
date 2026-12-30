# Decisions: Accounts and comments

Decisions and determinations on accounts, sign-in, permissions, visibility, comments, ratings.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

16. **Accounts, comments and MCP in every future application**
    (2026-12-06): user management with the roles user, admin and agent;
    users comment, admins create accounts, agents reach the contents over
    MCP. The newest MCP with skills, and backward compatible over the old
    MCP interface. Built as reusable components. This changes the rule of
    the package graph that accounts, comments and MCP stay outside the
    packages. Determinations AT to BG.
17. **The user management that is tried and tested, nothing new without
    good reason** (2026-12-06): the accounts follow a user management that
    already runs in practice: Better Auth with username, passkeys, the
    admin plugin and API keys, the first admin in the form of the page to
    sign in with a setup token, a user management on one page with the
    API keys of agents, and an MCP endpoint that takes only API keys. Of
    its roles there are only three: user (reads and comments), admin and
    agent (reads over MCP with an API key). Comments stay as they are, one
    panel per page, now on these accounts. Determinations AT to BG are
    withdrawn; BH to BR take their place.
18. **Determinations BH to BR confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
29. **The comment function as in the application the packages were
    ported from** (2026-12-08): the comment mode with the speech bubble,
    places in the body of a page, marks, the bar and the dialog, replies,
    the states open and archived; the simple comments below the page go.
    Determinations DU to DY.
30. **A page that lists all comments** (2026-12-08). Determination DZ.
31. **A filter by bundle and author in that list** (2026-12-08).
    Determination EA.
32. **Paging in that list** (2026-12-08). Determination EB.
42. **Comments anchored lastingly, no second copy of the backups**
    (2026-12-08): no second copy of the backups on another machine. The
    anchoring of comments is built, but no change of a bundle is
    allowed. In a next step the user wants to define an OKF Structured
    Concept Profile: bundles that use it can give a concept an id, a
    revision number and a language, so that, among other things,
    identity and position in the bundle can be told apart.
    Determinations EK and EL.
46. **Determination EN confirmed; comments at the paragraph** (2026-12-08):
    EN as it stands below under "Determined by Claude, confirmed". The
    third step of the suggestions of decision 43: a paragraph with
    comments carries a small speech bubble with their number; a click
    opens the thread; the comment mode stays to choose a new place. On
    the desktop the thread opens in the panel on the right; where a graph
    is pinned there, the thread takes its place for a while, and closing
    it returns to the graph. Determination EO.
78. **Trusted origins and request limits after the security audit**
    (2026-12-12): the user read the summary of `Securityaudit.md` on the
    branch `work` and asked for its two urgent points of small effort.
    Requests with a cookie are trusted only from the origin of `OKF_URL`
    and from origins named explicitly, and MCP, comments, `/sync`,
    uploads and sign-in per account get request limits with HTTP 429.
    Determination GG.
79. **A new password is entered twice** (2026-12-12): the user asked
    that creating an account and changing a password need the password
    twice. Every form that sets a password (the first admin, a new
    account, the password the admin sets, the own password) has a field
    `passwordRepeat`. The server actions compare it and reject with the
    code `passwordMismatch`. The own password goes to Better Auth from the
    browser, so that form compares before it sends.
80. **Signing up with a confirmed address, e-mail and a forgotten
    password** (2026-12-12): the user asked what self-registration would
    need and then asked to build it. It is switched by configuration and
    off by default, every account that signs itself up confirms a real
    e-mail address, mail goes out over SMTP, and "forgot password" comes
    with it. The sender on the VPS is a mailbox at the provider of the
    domain over port 465, with a Gmail address and an app password as
    the documented alternative. Sign-in through GitHub or Google is not
    built. Determination GH.
82. **Every account sees every comment, and a layout for oneself**
    (2026-12-13): the user asked that every user sees all comments, and
    that users choose a layout while only the admin changes the layouts.
    For both the admin decides whether guests may too, and the default is
    signed-in accounts only. Determination GP.
83. **Comments on the fields of a concept** (2026-12-14): the user asked
    for a way to comment on a concept that works like the comments on
    paragraphs and images. Of three proposals (the fields of the panel
    "Concept" as places, comments for every copy of a concept, a single
    button in the panel) the user chose the first. Comments stay with
    their bundle as in decision 62. Determination GS.
88. **The admin decides which bundles guests and users see** (2026-12-15):
    the user asked that the admin can set which bundles guests and users
    may see, with agents treated like users. Determination HO.
104. **A bundle is the admins' until it is released; no reading history**
    (2026-12-19). The user: the default level of a bundle is Admins only,
    not Everyone; an admin releases a bundle explicitly. The reading
    history goes completely: it only adds complexity and has no use. This
    replaces "Everyone (the default)" of decision 88 and the reading
    history that determination HT kept. Asked how the bundles on the VPS
    fare, the user chose that the existing bundles stay visible: they keep
    their level, only bundles that come later start at Admins only
    (determination IC).
108. **Bundles are visible by default, strict on request** (2026-12-21).
    The user: "Per default, sind alle bundles sichtbar. Der Admin kann sie
    auf unsichtbar stellen. Wenn der Config-Wert VISIBILITY_STRICT=true
    gesetzt ist, soll das Verhalten so wie heute bleiben." A bundle the
    admin has not set is seen by everyone. `OKF_VISIBILITY_STRICT=true` keeps
    the rule of decision 104: a new bundle stays with the admins until an
    admin releases it. This replaces the default of decision 104 and
    keeps its removal of the reading history. Asked about the VPS, the
    user: "alle bundles auf dem VPS sollen sichtbar sein. Den VPS auch
    aktualisieren". Determination II.
192. **The user management folds like the page of the sources**
    (2026-12-30). The user found the page `/users` too crowded and asked for
    it to unfold like the page of the sources (decision 155). Deleting an
    account asks first, and a password can be shown with its repetition,
    also where a user changes the own one.

## Determined by Claude, confirmed

On 2026-12-06:

- **BH. Better Auth 1.7.26 exactly,** with `@better-auth/api-key` and
  `@better-auth/passkey` 1.7.26, and `@better-auth/core` 1.7.26 and
  `@better-auth/utils` 0.5.1 held by `overrides`: newer patch versions
  of the plugins need a newer core than `better-auth` 1.7.26 brings, and
  two cores break the types and the plugins.
- **BI. The permissions:** `read` for everyone; `account` for every
  signed-in role; `comment` for user and admin; `moderate` and `users`
  for admin; `mcp` for agent. An agent may sign in on the web for its own
  account, but neither comments nor manages.
- **BJ. The first admin** only on the page to sign in while there is no
  account, with `OKF_SETUP_TOKEN` compared in constant time; without the
  variable the page says so and offers no form. `OKF_ADMIN_*` is gone.
- **BK. The environment of the accounts:** `OKF_URL` (main address,
  host of passkeys; the address of the development server without it),
  `OKF_AUTH_SECRET` (at least 32 characters, else generated in
  `users/secret` with mode 0600), `OKF_SIGN_IN_LIMIT` (30 per minute and
  address by default).
- **BL. The database** `users/users.sqlite` in `OKF_DATA`, with the
  tables of Better Auth and the table `comment`; the author of a comment
  is the id of the account, without a foreign key.
- **BM. Accounts:** usernames of 3 to 30 characters (lowercase letters,
  digits, dot, underscore), passwords of at least 10, names of at most 80;
  no self-registration; the last admin who is not banned can be neither
  deleted nor banned nor demoted; an admin cannot ban or delete the own
  account in the user management.
- **BN. API keys** only for the role agent, prefix `okfa_`, without the
  library's rate limit, shown once; the user management lists name and
  start of each.
- **BO. The MCP endpoint `/mcp`,** POST only: an API key of an agent
  (401 without one or with a session only, 403 for another role), 503
  without an index, 413 above 16 MB; the protocol 2026-07-28 with the
  skills through `createMcpHandler` (`legacy: "reject"`,
  `responseMode: "json"`), the revisions of 2025 through a transport
  without a session per request; GET and DELETE 405. The transport
  HTTP+SSE of 2024-11-05 is not served. The tools, the resource and the
  skill `okf-reading` stay as they were.
- **BP. The addresses:** `/sign-in`, `/account`, `/users`,
  `/api/auth/[...all]`, `/mcp`; the accounts in the header of every page,
  the comments below every reading page. A guest at a closed page goes to
  sign in and back; a role without the permission to the start page.
- **BQ. The split into packages:** `@okfmono/okf-accounts` (Better
  Auth, roles), `@okfmono/okf-comments`, `@okfmono/okf-mcp` (the handler
  with an `identify` of the application) without a framework; the client
  components and `authClient` in `@okfmono/okf-react`, with the actions
  passed in; `@okfmono/okf-next` with the environment, the actions, the
  routes and the pages. Messages of the library are not shown; an
  unexpected error says "That did not work."
- **BR. Comments** stay as determined in AY and AZ before: seen by
  signed-in users and admins only, plain text of at most 4000 characters,
  changed by the author, removed by the author or an admin, with
  `refresh()` before the redirect back to the page.

On 2026-12-08, confirmed with decision 44:

- **EJ. Comments paged by the database** (from a review, 2026-12-08):
  `pageOfComments()` counts with `COUNT(*)` and pages with `LIMIT` and
  `OFFSET`, the replies only of that page; `commentChoices()` gives the
  bundles and authors of the filters (the name of the latest change of
  each). A set of bundles goes to SQLite as one JSON array
  (`json_each`). `CommentsPage` takes `bundleTitle` for the names of the
  bundles among the choices. `McpCommentStore.list` takes the bundles,
  `limit` and `offset` and gives `{ total, comments }`. An index
  `page_comment_changed` on `(changed, id)`.
- **EK. The lasting identity of a page** (decision 42): the index gives
  it, without writing into a bundle: the bundle as `dir:` and its
  `directory` (the source id, or `<source id>/<name>` in a collection),
  which does not depend on the order of the sources; the page as
  `route:` and its route. The prefixes leave room for `id:<id>` from the
  profile of decision 42. Renaming a source changes the identity of its
  bundles. `@okfmono/okf-comments` does not import the index: the
  application hands over a `PlaceResolver` (`identityPlaces` of
  `@okfmono/okf-next`, set in `configureInstance()`). Comments get the
  columns `bundle_ref` and `page_ref` beside `bundle` and `route`, which
  keep the address of writing; the table `rating` is rebuilt with the
  key account, `bundle_ref`, `page_ref`. Records of before, and records
  written while the index did not know the bundle, carry
  `slug:<slug>`; `adoptPlaces()` gives them the lasting identity at the
  setup of the instance and after each build of the index, where the
  index knows the slug, and they are found by their address until then.
  A record whose bundle is gone keeps its address and stays.
- **EL. A place found again by its excerpt** (decision 42): in the
  browser, when the element ID of a comment is not on the page, the
  places of the same kind are compared with its excerpt by the trigrams
  of their normal text (Dice coefficient); the best one counts when it
  reaches 0.6 and leads the second by 0.1. An image is found only by the
  same file name. Otherwise the comment stands with the page as a whole,
  marked "Place no longer found" with its excerpt, as before. The stored
  element ID is not changed; the place is found anew on each visit.

On 2026-12-08, confirmed with decision 47:

- **CT. Ratings are kept per page** in `@okfmono/okf-comments`
  (`ratings.ts`), keyed by account, bundle and route like the comments,
  in a table `rating` of the database of the accounts; the earlier
  application rated the information object of its knowledge base bundle,
  which does not exist here.
- **CU. The stars are set through a server action** of the application,
  bound to the page, instead of the routes `/api/ratings` of the earlier
  application; the action answers the new state or null.
- **CV. The average and the count of a page are open to everyone,** a
  guest included; only a user and the admin set stars, through a new
  permission `rate`. An agent does not rate.
- **CW. A rating keeps the title of its page** from the moment of rating,
  so that `/favorites` can still name a page that left the index; such a
  page is marked "no longer there" and has no link.
- **CX. `/favorites` lists only the own ratings,** from four stars on by
  default, with a slider from one to five that keeps `min` in the
  address; there is no view of the ratings of all accounts.
- **DU. The roles of the comments** (decision 29): the permission
  `comment` (user and admin) writes and answers, and sees only the own
  comments; another's answers 404. `moderate` (the admin) sees every
  comment, answers it, archives and reopens. The roles of the source map
  onto these two: who comments as a reviewer onto user, editor and admin
  onto admin. Nothing is removed and nothing is edited: the earlier
  editing and removing go, a comment is archived.
- **DV. The key of a comment** (decision 29): the slug of the bundle and
  the route of the page, as the ratings, and the element ID of the
  renderer or empty for the page as a whole; the title of the page and
  the name of the author are kept as they were at writing. There is no
  information object and no language here, and no map; the kind
  `warning` goes, because the renderer here makes no warnings of its
  own.
- **DW. The tables** (decision 29): `page_comment` and
  `page_comment_reply` in the database of the accounts, numbered
  comments. The earlier table `comment` becomes open comments on the page
  as a whole, the edited time as the last change, and is dropped.
- **DX. The routes** (decision 29): `GET` and `POST /api/comments`,
  `PATCH /api/comments/<id>` from `comments-route` of
  `@okfmono/okf-next`, only with a session, a body of at most 32 KiB,
  checked without Zod in `model` of `@okfmono/okf-comments`, and in the
  OpenAPI document with the shared routes. The answers carry `reason`,
  the key of the label of the dialog.
- **DY. The place of the mode** (decision 29): the element around the
  rendered body carries `data-comment-body`; `CommentMode` is rendered by
  `PageCommentMode` below the stars only for whoever may comment, the
  speech bubble stands in `HeaderMenu` before the gear and in the narrow
  menu; the mode is kept under `okf:comment-mode` in `localStorage`. The
  styles use the accent colour of the tokens.
- **DZ. The list of all comments** (decision 30): `/comments` with
  `CommentsPage`, for the permission `comment`: a user his own comments,
  the admin every one, the latest change first, as the route of the list
  has it; neither the source of the port nor its archive has such a page,
  so it follows `/favorites`. The filter `state` as links: `open` by
  default, `archived`, `all`. Per comment the page as a link with its
  bundle, the place, the state, author, text and replies; "Open at its
  place" adds `comment=<id>` and the element ID to the address of the
  page, where the comment mode switches on for the visit, opens the
  dialog of the place (with the archived shown for an archived one) and
  removes the parameter. The admin archives and reopens in the list too.
  "Comments" stands in the header after "Favorites" for whoever may
  comment. No filter by bundle or author and no paging.
- **EA. The filter by bundle and author** (decision 31): a form sent by
  GET to `/comments` with two selects, "All bundles" and "All authors"
  first, the button "Filter" and "Reset filter" while one is set; the
  state stays as a hidden field, and the links of the state keep both
  filters. The choices are the bundles (by their title) and the authors
  (by their newest name, the value the id of the account) of every
  comment the account sees, of every state; an unknown value counts as
  no filter. Only the admin gets the author, since a user sees only his
  own comments. The list is filtered after reading every visible
  comment, without a query of its own.
- **EB. Paging in the list of all comments** (decision 32): 20 comments
  to a page (`COMMENTS_PER_PAGE`), with `Paging` of the search
  ("Previous", "Page n of m", "Next") under its own label "Pages of the
  comments"; `page` in the address, a page outside the range shows the
  nearest one. The links of the state, the filter and its reset start at
  page 1; the count above the list names every comment after the
  filters. `Paging` takes only the labels of the search.
- **EO. Comments at their place** (decision 46): the bubble stands for
  the open comments of a place that is found on the page, for every
  account that may comment (only such an account loads comments), in the
  mode and outside it; the page as a whole keeps its button in the bar of
  the mode and has no bubble. It stands beside the first line of its
  place, 6px right of the text where at least 44px are free to the edge
  of the window, else at the upper right corner of the place, in a layer
  the component appends to the body of the page. A click shows the thread
  in the panel of the page on a phone and on the desktop alike: over the
  page, or in place of the views of a pinned panel, with "Back" where the
  panel was open before and "Close" where it was not; Escape closes it.
  The thread has the same parts as the dialog of the mode. A click on a
  place in the mode still opens the dialog. The number after a place in
  the mode gives way to the bubble; the tint of the place stays.

## Determined by Claude, unconfirmed

- **GG. Trusted origins and request limits** (decision 78): Better Auth
  gets `trustedOrigins` as a list, the origin of `OKF_URL` and those of
  `OKF_TRUSTED_ORIGINS` (separated by commas), and no longer the origins
  of `Host` and `X-Forwarded-Host`. `POST /sync` checks `Origin` against
  the same list. An instance that was reached under a second address
  needs that address in `OKF_TRUSTED_ORIGINS`. While the main address
  names the own computer (`localhost`, `127.0.0.1`, `[::1]`, also the
  fallback without `OKF_URL`), every port of these hosts with its
  protocol is trusted, so a clone tried out locally needs no setting
  and no flag (the user asked about this case). The limits live in
  `@okfmono/okf-accounts/limits`, a sliding window of one minute in the
  memory of the process, which fits the one container of the image and
  forgets the counts at a restart. The defaults are those of the audit:
  5 sign-in attempts per user name (a hook before `/sign-in/username`,
  besides the limit per address of the library), 120 MCP requests per
  agent account (per account, not per key), 20 comments written or
  changed per account (REST, not reading), 5 readings at `/sync` per
  instance, 10 uploads per account (the cover image of a folder, the
  only upload). An agent account runs at most 4 MCP requests at the same
  time. Each limit has its variable (`OKF_ACCOUNT_SIGN_IN_LIMIT`,
  `OKF_MCP_LIMIT`, `OKF_COMMENT_LIMIT`, `OKF_SYNC_LIMIT`,
  `OKF_UPLOAD_LIMIT`), and a value below 1 keeps the default. The comment
  routes answer with the reason `tooMany`, which both label sets name.
  The upload refusal uses the existing message of the folders with an
  English detail. The rest of the audit (private access, admin
  authentication, CSP, scopes of keys, a log of security events) is not
  built.
- **GH. Signing up and e-mail** (decision 80): `OKF_SIGN_UP` has three
  values, `off` (the default), `approval` and `open`, and stays `off`
  without a mail server, with a warning at the start. An account waiting
  for approval is banned with the reason `okf:awaiting-approval`, so the
  session check of the admin plugin keeps it out without a new column,
  and approving lifts that ban only. Signing in by user name stays the
  only way, the address serves confirmation and a forgotten password.
  The admin may give an address when creating an account, which counts
  as confirmed. An account with a placeholder address sets one under
  "Account" by confirming it. The mail server is configured by host,
  port, user and password (`OKF_SMTP_*`), not by one URL, so that a
  password needs no escaping. 465 is SSL, every other port must use
  STARTTLS except on the own computer. Messages go out in the background
  in the language of the request (the cookie of the viewer, then the
  browser), with Nodemailer 10 in `@okfmono/okf-next`. The captcha is
  optional, Cloudflare Turnstile or hCaptcha through the captcha plugin
  of Better Auth, on signing up and asking for a new password only.
  Signing up, asking for a new password, sending a confirmation and
  changing the address are limited to 5 per minute and address.
  `OKF_MAIL_NOTIFY` names one address for the admins, since the accounts
  of admins usually have no address.
- **GJ. The reason of a passkey that was not added** (2026-12-12, after
  a report of the user from an iPad): Better Auth keeps `freshAge` at
  its default of one day, so adding a passkey needs a sign-in of the
  last day. The account page names that and offers "Sign in again",
  which signs out and returns to `/account` after signing in. Every
  other failure shows the reason of the device or the server, such as
  `NotAllowedError` from Safari, in place of "That did not work."
- **GP. Comments for every account and the own layout** (decision 82,
  2026-12-13, unconfirmed). Two new permissions, `readComments` and
  `chooseStyle`, belong to every signed-in role (`chooseStyle` not to
  agents). The admin may allow both to guests on `/settings/access`, kept
  as the list `guests` of `access.json` in the data directory, read at
  every check. Writing stays as it was: a user replies only to the own
  comments, a reply to another's is refused with 403 (before, the comment
  did not exist for him, 404). The admin and agents reply to every one. A
  guest who reads gets the comment mode and the list, without a field to
  write. The own layout is a cookie `okf-style` of the browser for a year,
  for accounts and guests alike, not a column of the account. It applies
  only while the visitor has `chooseStyle` and the variant exists. The
  page is `/layout`, linked as "Layout" in the group "Explore", so that the
  bar of the header keeps its width at 768 pixels. Choosing the variant
  for everyone counts as no own choice. The page of the guests uses the
  permission `users` and the photo of the accounts.
- **GS. The places of the panel "Concept"** (decision 83, 2026-12-14,
  unconfirmed). The places are the title (the concept as a whole), the
  translations, the copies, each relation and the technical details
  (id, revision, language). The title was a place too at first and is
  none since determination GT. They are of the new kind `concept`. Their
  element ID comes from what they name, `okf-concept-<name>-<hash>`
  through `conceptPlaceId()`, so that a relation keeps its comments when
  another relation is added. The excerpt is written without labels of
  the interface (`variant-of: Thermoblock`), so that it finds its place
  again in any language. Bubbles stand in a layer of the panel. The bar
  of the mode names the panel only on a page that has one. The comments
  are stored like the others, on the page in its bundle.
- **GT. A comment on the whole concept** (2026-12-14, unconfirmed). The
  user asked for comments on the whole concept, such as "rewrite it
  completely, the customer does not understand it", and agreed to a
  number on the button "Page details". The whole concept is the page as
  a whole (empty element), as the comments of the bar "Comments on this
  page" were already. The head of a reading page gets the button
  "Comment on the whole concept" ("Comment on the whole page" for a page
  that is no concept) with the number of the open ones, beside "Page
  details", only for whoever reads comments, and it opens the dialog
  without the comment mode. The title of the panel "Concept" is no place
  any more, so that there is one place for the whole concept. "Page
  details" shows the number of the open comments on the fields of the
  panel with a speech bubble.
- **HO. Three levels of visibility per bundle** (decision 88, confirmed
  by the user on 2026-12-15). Each bundle has one level: "Everyone" (guests too, the
  default for every bundle, also a new one), "Signed-in accounts" (users,
  agents and admins) or "Admins only". An admin sees every bundle, whatever
  its level. Users and agents always see the same. A level that shows a
  bundle to guests but not to users does not exist, since every signed-in
  account may read what a guest reads. The levels stand in
  `visibility.json` of the data directory, keyed by the hash of the
  source-qualified directory as `featured.json` keys it, so that a level
  survives a new slug and no path stands in a form; the admin sets them on
  their own page, `/settings/visibility`, beside "Guests", with one select
  per bundle and one button to save. A hidden bundle is missing for that
  reader everywhere, as if it were not in the library: start page,
  folders, search, suggestions, tags, types, graph, concept pages, findings,
  media, MCP and plugins; its addresses answer 404, not a request to sign
  in, so that its existence is not told. The filter sits in the index
  itself: every connection gets temporary views by the names of the tables
  with a column `bundle`, so that no query of a package can forget it. What
  reads the index without a known reader sees what a guest sees. Comments,
  ratings and saved pages on a hidden bundle stay stored and unseen, and
  come back when the bundle is visible again. A page of a visible bundle
  that embeds a page of a hidden one shows the embed as unresolved.
  Folders are not levelled themselves: a folder shows the bundles the
  reader sees. An approved plugin follows the bundle it was made from: it is
  missing for a reader who may not see that bundle, and the archive of the
  whole marketplace is offered only to a reader who sees every plugin.
  Since decision 122 it follows the bundles of its skills and references too.
- **IC. Releasing the bundles of an earlier installation** (2026-12-19,
  unconfirmed). Decision 104. `visibility.json` gets `version: 2` and
  names every level, `everyone` too; a bundle it does not name is
  `admin`, and so is every bundle when the file is broken. A file of
  version 1 (without `version`) keeps `everyone` as its default until the
  library has read its bundles; then `settleVisibility()` writes version
  2 with each bundle it does not name at `everyone`. Without a file, a
  library found from an earlier start (`seededAtStart()` false) is
  settled the same way, a library seeded at this start gets an empty
  file of version 2. Without a data directory every bundle is seen, as
  the tests of other packages expect. The tables `reading_entry` and
  `reading_opt_in` are dropped once per start, and with the history go
  "Continue reading" in the banner of the bundle in focus and "Continue"
  on the start page of a bundle. The browser tests release every bundle
  in their setup.
- **II. The default level and `OKF_VISIBILITY_STRICT`** (2026-12-21,
  unconfirmed). Decision 108. The setting first kept the name the user
  gave, `VISIBILITY_STRICT`. Asked whether it should carry the prefix of
  the other settings, the user answered "ja" (2026-12-21), so it is
  `OKF_VISIBILITY_STRICT`. Only the value `true` (any case) makes the
  viewer strict. `configureVisibility` takes
  `{ strict }`, `defaultLevel()` gives `everyone` or `admin`. A level the
  admin saved stays when the setting changes; only bundles never saved
  follow it. A `visibility.json` that cannot be read still hides every
  bundle from all but the admins, strict or not, so that a broken file
  never opens what an admin hid. The settling of a file of version 1 is
  kept as it was.
- **MK. How the user management is laid out** (2026-12-30, unconfirmed).
  Decision 192. The two lines are the name with the role, and the username
  with the e-mail address. The first ends with "waiting for approval" or
  "banned" in red, or with the number of API keys of an agent. The open
  account has the role, the password, and approving, banning and deleting in
  rows of their own. The form for a new account stands below the list behind a
  button and closes after a success. "Show password" shows what is being
  typed, the repetition included, in the two forms of this page and in the
  form for the own password. Signing in and signing up do not have it. A stored password cannot be
  shown, because only its hash is kept. The page shares the classes
  `okf-source-row*` and `okf-source-new` with the sources.
