---
type: Guide
title: Roles and accounts
description: The four roles of the OKF Viewer, every right of each, the first admin, the user management and the ways to get an account.
tags: [roles, accounts, users, admin, passkeys]
generated: { by: claude-code/2.1.358, at: "2026-12-31T10:45:00Z" }
---

# Four roles

The OKF Viewer knows four kinds of visitors. A [guest](../glossary.md#guest)
has no account. A user, an [agent](../glossary.md#agent) and an admin
each sign in with an account of their own, and its
[role](../glossary.md#role) decides what they may do.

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

"If allowed" means that an admin switched it on for guests. A comment is
never deleted, only archived.

# The first admin

A new viewer has no accounts. The first admin signs up on the page
`/sign-in` with the setup token, a secret word from the installation.
Afterwards the token can be removed from the settings of the server.

![The form for the first admin](../images/first-admin.png)

The last admin who is not banned can be neither deleted, nor banned, nor
given another role.

# The user management

Admins find every account at `/users`, in two lines with its name, role,
username and, if it has one, its e-mail address. A click opens an account
with everything an admin can change.

![The user management](../images/users.png)

| Action | What happens |
| --- | --- |
| create an account | name, username, optionally an e-mail address, an initial password and a role |
| approve an account | an account that signed itself up may sign in from now on |
| change the role | the account gets the rights of its new role at once |
| set a new password | the person changes it afterwards under Account |
| ban | the account counts as nobody at once, with its API keys, until it is unbanned |
| delete | its comments and ratings stay, with the name it had when it wrote them |

# Getting an account

The setting `OKF_SIGN_UP` decides who may create an account.

| Value | Who creates accounts |
| --- | --- |
| `off`, the default | only an admin |
| `approval` | anyone with a confirmed e-mail address, after an admin approves the account |
| `open` | anyone with a confirmed e-mail address |

With `OKF_MAIL_NOTIFY`, an address hears of every account that waits for
approval. A forgotten password is reset over the confirmed address.

# Passwords and passkeys

Every signed-in account changes its own password under Account. A
[passkey](../glossary.md#passkey) replaces the password with a
fingerprint, a face or the PIN of the device. It works only at the main
address of the viewer.

# Keys for agents

Only an account with the role agent gets [API keys](../glossary.md#api-key).
The admin creates a key with a label on the card of the account. The key
starts with `okfa_`, is shown once and is stored only as a hash. Revoking
it closes the door at once. The page [MCP for agents](mcp.md) shows how
an agent uses it.

![The account of an agent with a new key, its text covered](../images/api-key.png)

Back to [part 5](../roles-and-visibility.md).
