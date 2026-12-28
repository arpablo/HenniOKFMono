---
type: Reference
title: okf-accounts
description: Accounts with the roles user, admin and agent, their sessions and API keys.
tags: [packages, reference, accounts, security]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-accounts` knows who sends a request and what that account may
do. [Step 5](../tutorial/step-5-team-wiki.md) uses it through
[okf-next](okf-next.md), which wires it to Next.js.

# Modules

| Module | What it gives |
| --- | --- |
| `users` | `configureAccounts()` and `setUpUsers()` open the database. `identify()` says who sends a request, `createAccount()` and `createApiKey()` make accounts and keys. |
| `roles` | `can()` decides whether a role has a permission. `configureGuests()` says what a visitor without an account may do. |
| `limits` | `hit()` counts requests per minute, `tooManyRequests()` is the answer to one too many. |

# Good to know

- An API key belongs to an account with the role agent. It is shown once
  and only its hash is stored.
- The package builds on Better Auth. Its version is fixed in the
  repository, so do not raise it in your application alone.
