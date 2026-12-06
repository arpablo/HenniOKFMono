---
type: Package
title: "@okfmono/okf-next"
description: The accounts, comments and MCP endpoint of an OKF application in Next.js - the configuration from the environment, the session cookie, the server actions, the route of MCP and the pages of accounts as server components.
tags: [package, nextjs, accounts, comments, mcp]
generated: { by: claude-code/2.1.337, at: "2026-12-06T14:00:00Z" }
---

# What it is for

`@okfmono/okf-next` joins [@okfmono/okf-accounts](okf-accounts.md),
[@okfmono/okf-comments](okf-comments.md) and [@okfmono/okf-mcp](okf-mcp.md)
to the App Router of Next.js, with the components of
[@okfmono/okf-react](okf-react.md). An application only wires the pages
and actions to its routes; both [apps](../apps/index.md) do so.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `paths` | the addresses of accounts and the check of an address to return to | `ACCOUNT_PATHS`, `tokensPath()`, `signInPath()`, `safeReturn()`, `withNotice()` |
| `instance` | `accounts.sqlite` in the data directory, the first admin from `OKF_ADMIN_LOGIN`, `OKF_ADMIN_PASSWORD` and `OKF_ADMIN_NAME`, once per process | `setUpInstance()`, `configureInstance()`, `resetInstanceSetup()`, `ACCOUNTS_FILE` |
| `session` | the cookie `okf_session` (HttpOnly, SameSite Lax, Secure behind HTTPS), the account of the request, the gate of a page | `currentAccount()`, `sessionToken()`, `sessionHash()`, `setSessionCookie()`, `clearSessionCookie()`, `requireAccount()` |
| `actions` | the work behind every form: sign in and out, the own account, managing accounts, tokens, comments; each redirects with a notice code | `signInAction`, `signOutAction`, `renameAction`, `changePasswordAction`, `createAccountAction`, `setRoleAction`, `setLockedAction`, `setPasswordAction`, `removeAccountAction`, `issueTokenAction`, `revokeTokenAction`, `addCommentAction`, `editCommentAction`, `removeCommentAction` |
| `mcp-route` | `GET`, `POST` and `DELETE` of `app/api/mcp/route.ts`, which accept the tokens of agents | `mcpRoute()`, `McpRouteOptions` |
| `pages` | the pages as server components, and the menu and the comments of a page | `SignInPage`, `OwnAccountPage`, `ManageAccountsPage`, `AgentTokensPage`, `HeaderAccountMenu`, `PageComments`, `accountsMetadata()`, `param()` |

# Using it

An application adds the four packages to `transpilePackages` and:

1. a function that calls `setUpInstance(<data directory>)`, also from
   `instrumentation.ts`;
2. one file with `"use server"` whose actions call that function and then
   the actions of `actions` (a server action must be declared in the
   application);
3. the routes `/sign-in`, `/account`, `/admin/accounts` and
   `/admin/accounts/[id]` with the components of `pages`, and
   `/api/mcp` with `mcpRoute()`;
4. `HeaderAccountMenu` in its layout and `PageComments` below a reading
   page.

# Behaviour

- **Returning.** `safeReturn()` accepts only a path of the application:
  one leading `/`, no host, no backslash, no control character.
- **Fresh after a form.** Each action calls `refresh()` of `next/cache`
  before it redirects: the client router would otherwise keep the old
  page when only the anchor of the address changes. On success a comment
  returns to the page without an anchor.
- **Once per process.** The setup and the handler of MCP live on
  `globalThis`, because Next.js loads a module once per bundle; a second
  setup would close the database.
- **Gates.** `requireAccount()` sends a reader without a session to sign
  in and answers 404 when the role lacks the permission.

# Tests

`packages/okf-next/test/paths.test.ts` checks the addresses. The rest
needs Next.js; the browser tests of both apps sign in, create a user, who
comments, and give an agent a token with which a client reads over MCP.
