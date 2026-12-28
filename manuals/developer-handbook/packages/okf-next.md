---
type: Reference
title: okf-next
description: Accounts, comments, MCP and more as ready pages, actions and routes for Next.js.
tags: [packages, reference, nextjs, accounts]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-next` connects the packages to Next.js. Your application
decides on the addresses and places the finished parts there, as
[step 5](../tutorial/step-5-team-wiki.md) shows.

# Modules

| Module | What it gives |
| --- | --- |
| `instance` | `configureInstance()` and `setUpInstance()` read the environment and open the accounts. |
| `session` | `currentVisitor()` says who looks at a page, `pageRequires()` sends away whoever may not. |
| `pages` | `SignInPage`, `AccountPage`, `UsersPage`, `PageCommentMode`, `CommentsPage` and others as server components. |
| `actions` | The work behind the forms, such as `firstAdminAction()` and `createAccountAction()`. |
| `auth-route` | `authRoute()` serves sign-in and sessions. |
| `comments-route` | `commentsRoute()` and `commentRoute()` serve the comments. |
| `mcp-route` | `mcpRoute()` serves MCP to agents with a key. |
| `sync-route` | `syncRoute()` reads the sources again on request. |
| `bundle-visibility` | `configureVisibility()` and `setVisibility()` say who sees which bundle. |
| `contract-route` | `contractRoutes()` serves the descriptions for agents, such as `/llms.txt`. |

# Good to know

A server action has to be declared in your application, in a file with
`"use server"`. It calls the function of this package.
