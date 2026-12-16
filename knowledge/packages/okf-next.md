---
type: Package
title: "@okfmono/okf-next"
description: The accounts, comments, style variants and MCP endpoint of an OKF application in Next.js - the configuration from the environment, the first admin with a setup token, the server actions, the routes of the accounts library and of MCP, and the pages of accounts as server components.
tags: [package, nextjs, accounts, comments, mcp]
generated: { by: claude-code/2.1.347, at: "2026-12-16T15:05:00Z" }
---

# What it is for

`@okfmono/okf-next` joins [@okfmono/okf-accounts](okf-accounts.md),
[@okfmono/okf-comments](okf-comments.md), [@okfmono/okf-styles](okf-styles.md) and [@okfmono/okf-mcp](okf-mcp.md)
to the App Router of Next.js, with the components of
[@okfmono/okf-react](okf-react.md). An application only wires the pages,
routes and actions; both [apps](../apps/index.md) do so.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `paths` | the addresses of accounts, of the style variants, of the status and of the favorites, and the check of an address to return to | `ACCOUNT_PATHS`, `STYLE_PATHS`, `STATUS_PATH`, `FAVORITES_PATH`, `COMMENTS_PATH`, `signInPath()`, `safeReturn()`, `withNotice()`, `PLUGINS_PATH`, `PLUGIN_FILES`, `pluginArchivePath()` |
| `instance` | the accounts in `users/` and the style variants in `styles/` of the data directory, configured from the environment, once per process; the places of comments and ratings through the lasting identities of the index, and the adoption of earlier records at the setup; what guests may, from `access.json` | `identityPlaces`, `setUpInstance()`, `configureInstance()`, `InstanceOptions`, `ENV`, `mainUrl()`, `setupToken()`, `syncToken()`, `signUpFromEnv()`, `captchaFromEnv()`, `resetInstanceSetup()`, `USERS_DIRECTORY`, `STYLES_DIRECTORY` |
| `guest-access` | what the admin allows guests beyond reading, `GUEST_OPTIONS` of [@okfmono/okf-accounts](okf-accounts.md), as the list `guests` of `access.json` in the data directory; without the file only signed-in accounts may | `GUEST_ACCESS_FILE`, `configureGuestAccess()`, `readGuestAccess()`, `setGuestAccess()`, `GuestAccessRejected` |
| `bundle-visibility` | which bundles guests and signed-in accounts see: the levels `everyone`, `signed-in` (users and agents alike) and `admin` per bundle in `visibility.json` of the data directory, keyed by the hash of the directory of a bundle; the scope of a request for `scope` of [@okfmono/okf-index](okf-index.md), kept for a page in a `cache` of React, run for a route or an action with `AsyncLocalStorage`, and the whole library for the work of reading | `VISIBILITY_FILE`, `VISIBILITY_LEVELS`, `configureVisibility()`, `readVisibility()`, `setVisibility()`, `visibilityKey()`, `roleSees()`, `scopeOf()`, `installAudience()`, `establishAudience()`, `asVisitor()`, `asRequest()`, `asLibrary()`, `scopedRoute()`, `VisibilityRejected` |
| `personal-style` | the style variant a visitor chose for himself, from the cookie `PERSONAL_STYLE_COOKIE`, where he has `chooseStyle` and it names a known variant | `personalCookie()`, `mayChooseStyle()`, `personalStyleFor()`, `personalStyleOf()`, `currentPersonalStyle()` |
| `mail` | the delivery of e-mail over SMTP with Nodemailer from the environment, and the texts of the messages from the labels of a language | `smtpFromEnv()`, `SmtpSettings`, `smtpMail()`, `composeMail()`, `MailLabels`, `MAIL_ENV`, `SMTP_PORT_DEFAULT` |
| `session` | who calls a page, and the gate of a page | `currentVisitor()`, `pageRequires()` |
| `actions` | the work behind the forms: the first admin and the user management answer in the shape of `useActionState` with a message in the language of the page, and a new password counts only when `passwordRepeat` repeats it (`passwordMismatch`); the stars answer the new state of the page or null | `firstAdminAction`, `createAccountAction`, `setRoleAction`, `setPasswordAction`, `banAction`, `approveAction`, `removeAccountAction`, `createApiKeyAction`, `revokeApiKeyAction`, `readNowAction`, `rateAction` |
| `auth-route` | `GET` and `POST` of `app/api/auth/[...all]/route.ts`: signing in and out, session, password, passkeys, served by the library | `authRoute()` |
| `mcp-route` | `GET`, `POST` and `DELETE` of `app/mcp/route.ts`, which accept the API keys of agents; the comments of `@okfmono/okf-comments` for the comment tools, acting as the account of the key | `mcpRoute()`, `McpRouteOptions`, `mcpComments` |
| `sync-route` | `POST /sync`: reads anew through a function of the application, for a script with the instance token or the session of an account with the permission `status` | `syncRoute()`, `SyncRouteOptions`, `SyncRun`, `SyncSourceResult`, `SyncSourceState`, `syncSourceState()` |
| `comments-route` | the routes of the comments: `GET` and `POST` of `/api/comments` (the list of a page with what the account may do, and a new comment), `PATCH` of `/api/comments/<id>` (a reply, archiving and reopening). Reading needs `readComments`, writing a session and the permission `comment`; the reason of a refusal names the label of the dialog | `commentsRoute()`, `commentRoute()`, `COMMENT_BODY_LIMIT` |
| `styles-route` | the routes of the style variants: `/style.js`, `GET` and `PUT` of `/api/style` (the choice for everyone), `PUT` and `DELETE` of `/api/style/personal` (the own choice), `GET` of `/api/styles`, `PUT` and `DELETE` of `/api/styles/<id>` | `styleScriptRoute()`, `styleChoiceRoute()`, `personalStyleRoute()`, `PERSONAL_STYLE_MAX_AGE`, `customStylesRoute()`, `customStyleRoute()`, `STYLE_BODY_LIMITS` |
| `plugin-release` | Checks schema version 1, the plugin and marketplace identities, state, sizes, digests and pinned addresses under an origin that `releaseOriginValid()` accepts. The Markdown uses the same descriptor. | `PluginDescriptor`, `pluginId()`, `parseDescriptor()`, `describeRelease()`, `releaseInstructions()` |
| `plugins-route` | what the routes of the plugins share. `pluginOrigin()` gives the origin of every address: the HTTPS origin in `OKF_URL`, or HTTP on the loopback host for a preview. Without `OKF_URL` only a development request on the loopback host has one. `pluginAddresses()` names the addresses an agent fetches. `pluginDownload()` answers with a zip file, which carries its digest as `ETag` and answers 304 to `If-None-Match`. The application decides what it serves | `pluginOrigin()`, `pluginAddresses()`, `pluginDownload()` |
| `contract` | the descriptions for agents, pure: the own address of a request (forwarded host and protocol only when they can be one), `/llms.txt` after llmstxt.org, an OpenAPI 3.1 document from a list of routes with Zod schemas, the parameters of search and graph, and the routes every application shares (descriptions, MCP, the accounts library, the style variants) | `baseAddress()`, `renderLlmsTxt()`, `toOpenApi()`, `RouteDefinition`, `RouteParameter`, `sharedRoutes()`, `searchParameters()`, `graphParameters()`, `pathParameter()`, `ANSWERS`, `SECURITY_DESCRIPTION` |
| `contract-route` | `GET` of `/llms.txt`, `/agents.md` and `/openapi.json` from the name, summary, intro, pages and routes of the application. `ContractOptions.extensions` names the extensions that are on, for the instructions for agents | `contractRoutes()`, `llmsTxt()`, `ContractOptions` |
| `version` | the commit and the time of the build from `OKF_COMMIT` and `OKF_BUILT_AT` | `buildInfo()`, `BUILD_ENV`, `BuildInfo` |
| `status` | the rows of the page `/status` as server components: the configuration of the instance without any value of a secret (whether the setup token and the instance token are set), and the version | `instanceRows()`, `buildRows()` |
| `pages` | the pages as server components, and the menu, the stars and the comment mode of a page, and the favorites | `SignInPage`, `SignUpPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AccountPage`, `UsersPage`, `StylesPage`, `CustomizeStylePage`, `PersonalStylePage`, `HeaderAccountMenu` (with further links of the admin as `adminLinks`, and the favorites for a user and the admin), `PageRating`, `PageCommentMode`, `FavoritesPage`, `CommentsPage`, `accountsMetadata()`, `param()` |

# The environment

| Variable | What |
| --- | --- |
| `OKF_URL` | the main address; passkeys are bound to its host, and with https the session cookie is set only for encrypted connections. Without it the address of the development server applies |
| `OKF_AUTH_SECRET` | the session secret, at least 32 characters; without it one is generated in `users/secret` |
| `OKF_TRUSTED_ORIGINS` | further origins from which a browser may sign in, separated by commas, such as `http://192.168.1.20:3382`. Without it only the origin of `OKF_URL` is trusted, and while that names the own computer every port of `localhost`, `127.0.0.1` and `[::1]` too |
| `OKF_SIGN_IN_LIMIT` | sign-in attempts per minute and address; 30 by default |
| `OKF_ACCOUNT_SIGN_IN_LIMIT` | sign-in attempts per minute and user name, 5 by default |
| `OKF_MCP_LIMIT` | MCP requests per minute and agent account, 120 by default |
| `OKF_COMMENT_LIMIT` | comments written or changed per minute and account, 20 by default |
| `OKF_SYNC_LIMIT` | readings at `POST /sync` per minute and instance, 5 by default |
| `OKF_UPLOAD_LIMIT` | uploaded files per minute and account, 10 by default |
| `OKF_SETUP_TOKEN` | the token that creates the first admin on the page to sign in, while there is no account |
| `OKF_STYLE` | the style variant that applies while the admin has chosen none; OKF without it |
| `OKF_SYNC_TOKEN` | the instance token of `POST /sync`, as bearer token; without it only a signed-in admin reads anew there |
| `OKF_SIGN_UP` | who may create an account: `off` (the default), `approval` or `open`. Without the delivery of e-mail it stays `off`, and the start logs why |
| `OKF_SMTP_HOST`, `OKF_SMTP_PORT` | the mail server; port 587 by default with STARTTLS, 465 encrypted from the start. Without the host no e-mail is sent |
| `OKF_SMTP_USER`, `OKF_SMTP_PASSWORD` | the sign-in at the mail server; blanks in the password are dropped, as Google shows an app password in groups |
| `OKF_MAIL_FROM` | the sender; without it the user of the mail server |
| `OKF_MAIL_NOTIFY` | the address that hears of an account waiting for approval |
| `OKF_CAPTCHA`, `OKF_CAPTCHA_SITE_KEY`, `OKF_CAPTCHA_SECRET` | `turnstile` or `hcaptcha` with its two keys, in front of signing up and a forgotten password |
| `OKF_COMMIT`, `OKF_BUILT_AT` | the commit and the time of the build, set by whoever builds the image; `/status` shows them, or "not known" |

# Using it

An application adds the packages to `transpilePackages` and:

1. a function that calls `setUpInstance({ dataDirectory, appName,
   fallbackUrl, mailLabels })`, also from `instrumentation.ts`;
   `mailLabels` gives the labels of the language of a request for the
   e-mails, English without it;
2. one file with `"use server"` whose actions call that function and
   then the actions of `actions` with the labels of the request (a
   server action must be declared in the application);
3. the routes `/sign-in`, `/sign-up`, `/forgot-password`,
   `/reset-password`, `/account` and `/users` with the components of
   `pages`, `/api/auth/[...all]` with `authRoute()`, and `/mcp`
   with `mcpRoute()`;
4. the routes `/settings/styles` and `/settings/styles/customize` with
   `StylesPage` and `CustomizeStylePage`, `/layout` with
   `PersonalStylePage`, and `/style.js`, `/api/style`,
   `/api/style/personal`, `/api/styles` and `/api/styles/[id]` with the
   routes of `styles-route`;
5. `/llms.txt`, `/agents.md` and `/openapi.json` with `contractRoutes()`,
   and a list of its routes that adds its own to `sharedRoutes()`;
6. `HeaderAccountMenu` in its layout, and `PageRating` with a server
   action that calls `rateAction()` and `PageCommentMode` below a reading
   page, `/api/comments` and `/api/comments/[id]` with the routes of
   `comments-route`, `data-comment-body` on the element around the
   rendered body, and the words `comments` for the speech bubble of
   `HeaderMenu` for whoever may read comments; `/favorites` with `FavoritesPage`; `/comments` with `CommentsPage`, every comment for whoever may read them, with the filters `state` (`open` by default, `archived`, `all`), `bundle`, `author` and `page`, `COMMENTS_PER_PAGE` (20) to a page with `Paging`, filtered, counted and paged by the database (`pageOfComments()`, the choices from `commentChoices()`, the titles of the bundles from `bundleTitle`), and a link to it in the menu for whoever may read comments; in the head of the layout the script `/style.js`, and the texts
   of `appliedShellTexts()` of [@okfmono/okf-styles](okf-styles.md), with
   `currentPersonalStyle()`, in the places marked `data-shell`;
7. `/status` with the rows of `status`, `ReadNowButton` of
   [@okfmono/okf-react](okf-react.md) and an action that calls
   `readNowAction()` with its own function that reads again, and
   `/sync` with `syncRoute()` and the same function.

# Behaviour

- **The first admin.** While there is no account, `/sign-in` shows the
  form for the first admin instead of signing in; it needs
  `OKF_SETUP_TOKEN`, compared in constant time. Without the variable the
  page says so and offers no form. After an error, name and username stay.
- **Signing in** happens in the browser through the library; afterwards
  the page reloads completely, so that the server pages see the cookie.
  The page links to `/sign-up` while signing up is allowed and to
  `/forgot-password` while e-mail is delivered, and shows a notice after
  a confirmed address (`notice=verified`), a new password
  (`notice=reset`) or an invalid link (`error`).
- **Signing up and a new password.** `/sign-up`, `/forgot-password` and
  `/reset-password` send their forms to the library from the browser,
  with the answer of the captcha as a header. The link of a message
  passes through the library, which returns to `/reset-password` with a
  token. `/account` shows the own address with a form to change it while
  e-mail is delivered, for every role but agent. `/users` marks an
  account that waits for approval and offers `approveAction()`.
- **Returning.** `safeReturn()` accepts only a path of the application:
  one leading `/`, no host, no backslash, no white space or control
  character.
- **The user management** checks in every action that an admin calls it,
  and the library checks again. The messages of the library are not
  shown; an unexpected error answers "That did not work."
- **Once per process.** The setup and the handler of MCP live on
  `globalThis`, because Next.js loads a module once per bundle; a second
  setup would close the database.
- **Gates.** `pageRequires()` sends a guest to sign in and back, and
  whoever lacks the permission to the start page.
- **Descriptions for agents.** `/llms.txt`, `/agents.md` and
  `/openapi.json` are open and hold no data, no key and no value of the
  environment; every address in them is the base address of the request.
  The OpenAPI document describes the inputs as JSON Schema from Zod and
  the answers in words.
- **The status.** `/status` needs the permission `status` (the admin
  only). It shows the last read, the sources, the bundles that have findings
  with a link to the findings of each, the configuration and the version; of the setup token and the secret only
  whether they are set or where they come from. "Read now" reads the
  sources again and always builds the index anew; `readNowAction()`
  checks the permission itself.
- **`POST /sync`** accepts the instance token as bearer token, compared
  in constant time, or the session of an account with the permission
  `status` whose request comes from the own address. A token in the
  address is refused with 400, even when it is right. The answer names
  when the reading ended, how long it took and whether it built the
  index; a failed reading answers 500 without its reason, which the
  status page shows.
- **The style variants.** Reading the choice, the custom variants and
  `/style.js` is open to everyone. Choosing for everyone, saving and
  deleting need a session with the permission `styles` (401 for a guest,
  403 otherwise), take JSON of at most 1 KiB or 8 KiB (413 beyond), and
  answer the refusals of the store with 400, 404, 409 or 503.
- **The own variant.** `PUT /api/style/personal` takes the identifier of
  a known variant and sets the cookie `okf-style` for a year (HttpOnly,
  SameSite Lax, Secure behind https). It needs `chooseStyle`: every user
  and the admin with a session, a guest when the admin allows it.
  `DELETE` removes the cookie for anyone. `/style.js` and the texts of
  the shell apply the cookie only while the visitor has `chooseStyle` and
  the variant exists. The script then answers `private, no-cache` with
  `Vary: cookie`. `/layout` shows the cards of the variants for oneself
  and sends a guest who may not to sign in. `PUT /api/style` removes the
  cookie of the admin who chooses for everyone, so that he sees his
  choice (determination HU).
- **What guests may.** `configureInstance()` hands `readGuestAccess()` to
  `configureGuests()`, so that every check of `readComments` and
  `chooseStyle` for a guest reads `access.json` and a change applies with
  the next request. The comments route answers a guest who may read with
  `canWrite` false and `account` null, and 401 otherwise.
- **Which bundles a reader sees.** `setUpInstance()` names `visibility.json`
  and installs the provider of the scope of the index. A page calls
  `establishAudience()` before it reads, a route runs in `scopedRoute()`
  and an action in `asRequest()`; `mcpRoute()` runs the tools with the
  account of the key. Whatever reads outside of these sees what a guest
  sees, so that a forgotten case hides rather than shows. The admin sees
  every bundle. The resolver of the places names the hidden bundles, so
  that comments and ratings on them stay stored and unseen.

# Tests

`packages/okf-next/test/paths.test.ts` checks the addresses,
`contract.test.ts` the own address, `llms.txt`, the OpenAPI document and
the instructions for agents, `comments-route.test.ts` the routes of the
comments by role and for guests, `guest-access.test.ts` the file of the
access of guests, the cookie of the own variant and the script with it, `bundle-visibility.test.ts` the file of the levels and the bundles each role sees, `mcp-comments.test.ts` the comments of the MCP tools with real accounts, `version.test.ts` the commit and the time of the build, `sync-route.test.ts` the token, the session and every refusal of `/sync`. The rest
needs Next.js; the browser tests of both apps create the first admin with
the setup token, a user and an agent with a key, and check signing in,
the gates, comments, the last admin and MCP.

# MCP in a release descriptor

A version 1 descriptor can include an `mcp` object for the skills that
declare live access. The parser checks the configured origin plus
`/mcp`, client authentication, tool names and unique skill names against
the release. At least one required skill sets `requiresMcp` to true.
