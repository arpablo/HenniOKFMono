---
type: Guide
title: Roles and rights
description: Guests, users, agents and admins, how each of them signs in, and every right at a glance.
tags: [roles, rights, accounts]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Four roles

Reading, commenting and running the viewer are separate rights. The role
of an account says which of them a person or a program has.

| Role | Signs in | In short |
| --- | --- | --- |
| **Guest** | not at all | reads every bundle visible to everyone, searches, looks around |
| **User** | with a password or a passkey in the browser | also comments and rates pages |
| **Agent** | with an API key at `/mcp` | an AI that reads and comments |
| **Admin** | like a user | also runs the viewer, its accounts, bundles, folders and look |

# Every right at a glance

| Right | Guest | User | Agent | Admin |
| --- | --- | --- | --- | --- |
| read, search, tags, types, graph | yes | yes | yes | yes |
| the own account, password, passkeys | | yes | yes | yes |
| see comments | if allowed | yes | yes | yes |
| write comments, answer the own | | yes | yes | yes |
| answer every comment | | | yes | yes |
| archive and reopen comments | | | | yes |
| rate pages, see the own favorites | | yes | | yes |
| choose a layout for oneself | if allowed | yes | | yes |
| use the MCP server | | | yes | |
| accounts, sources, folders, layout, status | | | | yes |

"If allowed" means the admin [allowed it to guests](../running/who-sees-what.md#what-guests-may).
Which bundles a guest, a user or an agent sees is set for each bundle, as
[Who sees what](../running/who-sees-what.md) explains.

The last admin who is not banned can be neither deleted, nor banned, nor
given another role. A banned account counts as nobody at once, with its
API keys. A comment is never deleted, only archived.
