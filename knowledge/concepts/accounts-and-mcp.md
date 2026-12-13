---
type: Concept
title: Accounts, comments and MCP
description: The three roles of an application - users comment, admins manage accounts, agents read over MCP with an API key and comment there - and how the packages okf-accounts, okf-comments, okf-mcp, okf-next and the components share the work.
tags: [concept, accounts, roles, comments, mcp, agents, security]
generated: { by: claude-code/2.1.345, at: "2026-12-13T10:00:00Z" }
---

# The roles

| Role | Signs in | May |
| --- | --- | --- |
| user | on the web, with username and password or a passkey | see every comment, comment on a place of a page or on the page as a whole, answer the own comments; rate a page with one to five stars and see the own favorites; choose a style variant for oneself; the own account |
| admin | on the web, like a user | what a user may; answer every comment, archive and reopen it; create accounts, set their role and password, ban and delete them; create and revoke the API keys of agents; decide what guests may beyond reading; choose and edit the style variants for everyone |
| agent | with an API key at the MCP endpoint; on the web only for the own account | read the bundles over MCP; see and answer every comment there and comment on a whole page, without archiving |

Reading the bundles needs no account. Reading the comments and choosing
a style variant for oneself need one, unless the admin allows them to
guests too (`GUEST_OPTIONS` of `@okfmono/okf-accounts/roles`). The first admin is created on the
page to sign in with the setup token (`OKF_SETUP_TOKEN`) while there is
no account; every further account is made by an admin.

# Who does what

```
 apps/*  routes, "use server" wrappers, the layout
   |
 @okfmono/okf-next      Next.js: environment, actions, pages, routes
   |         \
   |       @okfmono/okf-react   components, labels, the client of the library
   |         /
 @okfmono/okf-comments  -> @okfmono/okf-accounts   (Better Auth, one SQLite file)
 @okfmono/okf-mcp       -> @okfmono/okf-index      (the index)
```

- [@okfmono/okf-accounts](../packages/okf-accounts.md) sets up Better
  Auth and adds the roles, the first admin, the last admin and API keys
  only for agents.
- [@okfmono/okf-comments](../packages/okf-comments.md) keeps the ratings
  beside the comments, and the comments
  in the same database.
- [@okfmono/okf-mcp](../packages/okf-mcp.md) serves the index to agents;
  it asks a function of the application who sends a request, and takes
  the comments as a store acting as that account, without knowing the
  roles.
- [@okfmono/okf-react](../packages/okf-react.md) brings the forms of
  signing in and of the first admin, the own account with passkeys, the
  user management, the menu and the comments panel.
- [@okfmono/okf-next](../packages/okf-next.md) joins them to Next.js.

The data lies in `users/users.sqlite` in the data directory of the
application (`OKF_DATA`), next to the index, and belongs in the backup.
The bundles are never changed: a comment is a record of the application
about a page. Comments and ratings hang on the lasting identity of the
page that the index gives (the source and name of its bundle, and its
route), not on the slug, which can change when two bundles of the same
name exchange their places; a comment on a place whose text changed is
found again by its excerpt.

A concept with an id of the OKF Structured Concept Profile is named by
its id and language instead of its route. Its comments follow it when it
moves within its bundle. They stay with the bundle they were written in,
and a copy of the concept in another bundle shows how many there are.

# An agent at work

1. An admin creates an account with the role agent in the user
   management and creates a key on its card; the key is shown once.
2. The agent is configured with the address `<origin>/mcp` and the
   header `Authorization: Bearer okfa_…`.
3. A client of the protocol 2026-07-28 discovers the server, lists the
   tools and the skills (`skills/list`, `skills/get`) and reads; a client
   of the 2025 era initializes without a session and uses the same tools.
   With `list_comments` it reads what people wrote on the pages, answers
   with `reply_to_comment`, and writes with `comment_on_page`; its name
   stands at its comments and replies like a person's.
4. Revoking the key, banning the agent or changing its role ends its
   access at once.

# Security

- Passwords, sessions, passkeys and API keys are kept by Better Auth;
  keys only as a hash. No secret goes into a log or an address.
- No self-registration unless `OKF_SIGN_UP` and a mail server allow it.
  Then every account that signs itself up confirms its e-mail address
  first, and with `approval` waits, banned, until an admin approves it.
  The answer of signing up and of a forgotten password does not tell
  whether an address is known, and both can sit behind a captcha. The
  first admin only with the setup token; the last admin stays.
- Signing in is limited per minute and address (`OKF_SIGN_IN_LIMIT`)
  and per minute and user name (`OKF_ACCOUNT_SIGN_IN_LIMIT`).
- MCP, writing comments, `POST /sync` and uploads are limited per
  minute, and an agent account runs at most 4 MCP requests at the same
  time. One request more gets 429 with `Retry-After`.
- Requests with a cookie must come from the origin of `OKF_URL` or from
  one of `OKF_TRUSTED_ORIGINS`, never from an origin taken from the
  headers. Server actions of Next.js check the origin themselves.
- MCP takes only an API key, never a session cookie, and only POST; 401,
  403, 413 and 503 come before the server sees the request.
- A return address after signing in is only a path of the application.
- The text of a comment is shown as text.
- The ten tools of reading and the resource only read, and see only
  the index. An API key of an agent also writes: `comment_on_page` and
  `reply_to_comment` write a comment and a reply as its account, never a
  bundle. Archiving and reopening stay with the admin; no tool does them.
- `list_comments` lets the database filter, count and page, as the list
  of all comments does.

# Open

- Sign-in through another provider, such as GitHub or Google, is not
  built. The delivery of e-mail is tested against a local mail server
  only, not against a provider.
- Passkeys are not tested in a browser.
- The transport HTTP+SSE of 2024-11-05 is not served.
- Agents see every bundle of the index; an application can narrow it
  with the option `bundles`, which no app uses yet.
