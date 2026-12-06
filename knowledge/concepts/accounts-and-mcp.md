---
type: Concept
title: Accounts, comments and MCP
description: The three roles of an application - users comment, admins manage accounts, agents read over MCP with an access token - and how the packages okf-accounts, okf-comments, okf-mcp, okf-next and the components share the work.
tags: [concept, accounts, roles, comments, mcp, agents, security]
generated: { by: claude-code/2.1.337, at: "2026-12-06T14:00:00Z" }
---

# The roles

| Role | Signs in | May |
| --- | --- | --- |
| user | on the web, with login and password | read and write comments; change and remove the own comments |
| admin | on the web, with login and password | what a user may; remove any comment; create accounts, change their role, lock them, set passwords, remove them; issue and revoke the access tokens of agents |
| agent | never on the web; with an access token at the MCP endpoint | read the bundles over MCP |

Reading the bundles needs no account. The first admin comes from the
environment (`OKF_ADMIN_LOGIN`, `OKF_ADMIN_PASSWORD`, `OKF_ADMIN_NAME`)
while there is no admin; every further account is made by an admin.

# Who does what

```
 apps/*  routes, "use server" wrappers, the layout
   |
 @okfmono/okf-next      Next.js: cookie, actions, pages, MCP route
   |         \
   |       @okfmono/okf-react   components and labels
   |         /
 @okfmono/okf-comments  -> @okfmono/okf-accounts   (one SQLite file)
 @okfmono/okf-mcp       -> @okfmono/okf-index      (the index)
```

- [@okfmono/okf-accounts](../packages/okf-accounts.md) keeps accounts,
  sessions and tokens and checks every change against the acting account.
- [@okfmono/okf-comments](../packages/okf-comments.md) keeps the comments
  in the same database.
- [@okfmono/okf-mcp](../packages/okf-mcp.md) serves the index to agents;
  it asks a function given by the application whether a token is valid.
- [@okfmono/okf-react](../packages/okf-react.md) brings the forms, the
  table of accounts, the list of tokens, the menu and the comments panel.
- [@okfmono/okf-next](../packages/okf-next.md) joins them to Next.js.

The data lies in `accounts.sqlite` in the data directory of the
application (`OKF_DATA`), next to the index. The bundles are never
changed: a comment is a record of the application about a page.

# An agent at work

1. An admin creates an account with the role agent and issues a token on
   its page; the token is shown once.
2. The agent is configured with the address `<origin>/api/mcp` and the
   header `Authorization: Bearer <token>`.
3. A client of the protocol 2026-07-28 discovers the server, lists the
   tools and the skills (`skills/list`, `skills/get`) and reads; a client
   of the 2025 era initializes in stateless Streamable HTTP and uses the
   same tools.
4. Revoking the token, locking the agent or changing its role ends its
   access at once.

# Security

- Passwords only as scrypt hashes; session and access tokens only as
  SHA-256. No secret goes into a log or an address.
- The session cookie is HttpOnly and SameSite Lax, and Secure when the
  request came over HTTPS. Server actions of Next.js check the origin of
  a request.
- Signing in blocks a login for 15 minutes after 10 failures, and answers
  an unknown login like a wrong password.
- A return address after signing in or after a form is only a path of the
  application.
- The text of a comment is shown as text.
- The MCP tools only read; the resource and the tools see only the index.

# Open

- Passkeys and sign-in through another provider are not built.
- The transport HTTP+SSE of 2024-11-05 is not served.
- Agents see every bundle of the index; an application can narrow it
  with the option `bundles`, which no app uses yet.
