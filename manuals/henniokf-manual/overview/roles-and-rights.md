---
type: Reference
title: Roles and rights
description: Guest, user, admin and agent, with every right each role has.
tags: [manual, roles, rights, accounts]
generated: { by: claude-code/2.1.337, at: "2026-12-13T10:00:00Z" }
---

# The four audiences

Without signing in, everybody is a **guest**. Every account has exactly
one role: **user**, **admin** or **agent**. Only an admin creates
accounts and sets their role.

| Role | Signs in | In short |
| --- | --- | --- |
| Guest | not at all | reads |
| User | in the browser, with username and password or a passkey | reads, comments, rates |
| Admin | like a user | runs the viewer |
| Agent | with an API key at the MCP endpoint `/mcp` | a language model that reads and comments |

# Every right

| Right | Guest | User | Admin | Agent |
| --- | --- | --- | --- | --- |
| read every bundle, search, tags, types, graph | yes | yes | yes | yes |
| the own account: password, passkeys, sign out | | yes | yes | yes |
| see every comment | if allowed | yes | yes | yes |
| write comments, answer the own | | yes | yes | yes |
| answer every comment | | | yes | yes |
| archive and reopen comments | | | yes | |
| rate pages, see the own favorites | | yes | yes | |
| manage accounts and API keys | | | yes | |
| choose a layout for oneself | if allowed | yes | yes | |
| choose and edit the layout for everyone | | | yes | |
| decide what guests may | | | yes | |
| see the status, read the sources anew | | | yes | |
| change sources and folders | | | yes | |
| use the MCP server | | | | yes |

An agent signed in in a browser may comment there as well; its usual
place is MCP ([LLMs](../llms/index.md)).

"If allowed" means that the admin has allowed it to guests on the
settings page [Guests](../admins/guests.md). Without that, only signed-in
accounts see the comments and choose a layout for themselves.

# Protections

- The **last admin** who is not banned can be neither deleted, nor
  banned, nor given another role.
- A **banned** account counts as nobody at once, also with its API keys.
- A comment is never deleted; the admin archives it.
