---
type: Package
title: "@okfmono/okf-accounts"
description: Accounts with the roles user, admin and agent, their permissions, passwords, sessions and the access tokens of agents, in one SQLite file the application names; without a framework.
tags: [package, accounts, roles, security, sqlite]
generated: { by: claude-code/2.1.337, at: "2026-12-06T14:00:00Z" }
---

# What it is for

`@okfmono/okf-accounts` keeps the accounts of an application: who may
comment, who manages accounts, and which agent may read over MCP. It
knows no framework; [@okfmono/okf-next](okf-next.md) joins it to
Next.js, and [Accounts, comments and MCP](../concepts/accounts-and-mcp.md)
explains the whole. It imports no other package of the workspace.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `roles` | the three roles and the four permissions, and which role has which | `ROLES`, `Role`, `PERMISSIONS`, `Permission`, `can()`, `isRole()`, `signsInWithPassword()` |
| `store` | the configuration and the open database on `globalThis`, with the tables `account`, `session` and `access_token`, WAL and foreign keys | `configureAccounts()`, `accountsDb()`, `closeAccounts()`, `clearAccountsConfig()`, `accountsConfigured()`, `now()`, `nowIso()` |
| `secrets` | scrypt for passwords (N 16384, r 8, p 1, 32 bytes, stored as `scrypt$N$r$p$salt$hash`), random tokens and their SHA-256 | `PASSWORD_LENGTH`, `passwordProblem()`, `hashPassword()`, `verifyPassword()`, `newToken()`, `tokenHash()`, `newId()` |
| `accounts` | reading and changing accounts; every change takes the acting account and checks it | `Account`, `AccountError`, `ACCOUNT_ERRORS`, `LOGIN_PATTERN`, `NAME_MAX`, `accountById()`, `listAccounts()`, `createAccount()`, `ensureFirstAdmin()`, `setRole()`, `setLocked()`, `rename()`, `setPassword()`, `removeAccount()` |
| `sessions` | signing in with login and password, the session of a cookie, signing out | `SESSION_COOKIE`, `SESSION_DAYS`, `MAX_FAILURES`, `BLOCK_MINUTES`, `signIn()`, `sessionAccount()`, `signOut()` |
| `tokens` | the access tokens of an agent: issue, list, revoke, and the agent of a token | `TOKEN_PREFIX`, `TOKEN_NAME_MAX`, `AccessToken`, `issueToken()`, `tokensOf()`, `revokeToken()`, `agentOfToken()` |

# Behaviour

- **Roles.** A user comments; an admin comments, removes any comment and
  manages accounts; an agent only reads over MCP. An agent has no
  password and cannot sign in on the web.
- **What is stored.** A password only as its scrypt hash; a session token
  (`okfs_…`) and an access token (`okfa_…`) only as their SHA-256. A
  token is shown once, when it is made.
- **Signing in.** An unknown login costs as much time as a wrong password.
  After `MAX_FAILURES` (10) failures in a row an account is blocked for
  `BLOCK_MINUTES` (15). A session lasts `SESSION_DAYS` (14). A locked
  account signs in no more and loses its sessions; its tokens stop
  working.
- **Guards.** The last unlocked admin stays an unlocked admin; an admin
  cannot lock, demote or remove the own account. Setting a password ends
  the other sessions of that account.
- **The first admin** comes from `ensureFirstAdmin()` while no admin
  exists; afterwards it changes nothing.
- **Errors** are `AccountError` with a code of `ACCOUNT_ERRORS`, which
  the labels of [@okfmono/okf-react](okf-react.md) name.

# Tests

`packages/okf-accounts/test/accounts.test.ts`: the permissions of the
roles; hashing and checking a password; the first admin once; who creates
accounts, and agents without a password; one admin stays, and an admin
cannot change the own account; renaming and passwords; sessions that open,
end after their days, when locked and when the password changes; the same
answer for an unknown login, a wrong password, an agent and a locked
account; blocking after too many failures; tokens only for agents, shown
once, revoked, and gone when the agent becomes a user.
