---
type: Package
title: "@okfmono/okf-accounts"
description: Accounts with the roles user, admin and agent on Better Auth - username and password, passkeys, sessions, the API keys of agents - the first admin, the rule for the last admin and who sends a request, in one SQLite file in a directory the application names.
tags: [package, accounts, roles, security, sqlite, better-auth]
generated: { by: claude-code/2.1.345, at: "2026-12-12T08:30:00Z" }
---

# What it is for

`@okfmono/okf-accounts` keeps the accounts of an application: who may
comment, who manages accounts, and which agent may read over MCP.
Signing in, sessions, password hashes, passkeys and API keys are the work
of the library Better Auth 1.7.26 with its plugins `username`, `admin`,
`passkey` (`@better-auth/passkey`) and `apiKey` (`@better-auth/api-key`);
the package sets the library up and adds the rules of the roles. It knows
no framework; [@okfmono/okf-next](okf-next.md) joins it to Next.js, and
[Accounts, comments and MCP](../concepts/accounts-and-mcp.md) explains the
whole. It imports no other package of the workspace.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `roles` | the three roles, the eleven permissions and which role has which; who is signed in; the limits of an account. Pure, also for the browser | `ROLES`, `Role`, `DEFAULT_ROLE`, `isRole()`, `Permission`, `can()`, `SignedIn`, `API_KEY_PREFIX`, `API_KEY_ROLE`, `USERNAME`, `LIMITS`, `emailFor()` |
| `http` | a secret compared in constant time, the token of `Authorization: Bearer` | `secretEquals()`, `bearerToken()` |
| `users` | the configuration, Better Auth with its tables, the first admin, accounts, the last admin, API keys, who sends a request | `configureAccounts()`, `AccountsConfig`, `clearAccountsConfig()`, `auth()`, `accountsDb()`, `setUpUsers()`, `closeUsers()`, `identify()`, `countAccounts()`, `createAccount()`, `createFirstAdmin()`, `listAccounts()`, `Account`, `protectLastAdmin()`, `createApiKey()`, `deleteApiKey()`, `AccountRejected`, `REJECTION_CODES`, `passkeyHost()`, `mainOrigin()` |

# Configuration

`configureAccounts()` takes the directory of `users.sqlite` (it belongs
in the backup), the main address, the session secret (null: one is
generated into the file `secret` of the directory, readable only by the
owner), the limit of sign-ins per minute and address (30 by default), and
the name of the application. Configuration and open database live on
`globalThis`. Until it is configured nobody is signed in.

# Behaviour

- **Roles and permissions.**

  | Permission | guest | user | admin | agent |
  | --- | --- | --- | --- | --- |
  | `read` | yes | yes | yes | yes |
  | `account` (own account) | | yes | yes | yes |
  | `comment` (write comments, answer the own) | | yes | yes | yes |
  | `rate` (stars on a page, the own favorites) | | yes | yes | |
  | `review` (see and answer every comment) | | | yes | yes |
  | `moderate` (archive and reopen comments) | | | yes | |
  | `users` (user management) | | | yes | |
  | `styles` (choose and edit the style variants) | | | yes | |
  | `status` (the state of the instance, read again now) | | | yes | |
  | `sources` (change the sources of a library) | | | yes | |
  | `folders` (keep the folders of a library) | | | yes | |
  | `extensions` (switch the extensions on and off) | | | yes | |
  | `mcp` | | | | yes |

- **No self-registration.** Sign-up of the library is off; accounts are
  made by `createFirstAdmin()` and `createAccount()`. A username has 3 to
  30 characters (lowercase letters, digits, dot, underscore), a password
  at least 10.
- **The first admin** comes only while there is no account; the
  application guards it with a setup token.
- **The last admin** who is not banned can be neither deleted nor banned
  nor demoted (`protectLastAdmin()`).
- **API keys** exist only for the role agent, with the prefix `okfa_`;
  the library stores their hash and the first characters; the key is
  shown once. Without a label a key gets the fallback name.
- **Who sends a request** (`identify()`): an `okfa_` key in
  `Authorization: Bearer` first, otherwise the session cookie; a banned
  account counts as nobody. The answer names the way (`via: "session"`
  or `"apiKey"`).
- **Passkeys** are bound to the host of the main address; at another
  address the password remains.
- **Origins.** Requests to the library with a cookie must come from the
  address they go to (host or `X-Forwarded-Host`, over http or https).
- **Rejections** are `AccountRejected` with a code of `REJECTION_CODES`
  (`passwordMismatch` for a password whose repetition differs) and its
  values, which the labels of [@okfmono/okf-react](okf-react.md)
  name.

# Tests

`packages/okf-accounts/test/accounts.test.ts`: the permissions of the
roles; the first admin only once; name, username and password checked,
upper and lower case the same; every role assignable; passwords only as a
hash; the last admin; API keys only for agents, with their prefix, as a
hash, with the fallback name; who sends a request by session or key,
banned and revoked; nobody without configuration; no self-registration;
the generated secret and the given one; the host of passkeys.
