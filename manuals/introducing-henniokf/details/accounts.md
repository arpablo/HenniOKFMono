---
type: Guide
title: Accounts and roles
description: Who may do what in the OKF Viewer - guests, users, admins and agents - how the first admin is created, how the admin manages accounts, and how passkeys replace the password.
tags: [accounts, roles, passkeys, security]
generated: { by: claude-code/2.1.339, at: "2026-12-09T06:15:00Z" }
---

# Four audiences, three roles

Without signing in, everybody is a [guest](../glossary.md#guest). Every
account has exactly one [role](../glossary.md#role):

| Role | Signs in | In short |
| --- | --- | --- |
| Guest | not at all | reads |
| User | in the browser, with username and password or a passkey | reads, comments, rates |
| Admin | like a user | runs the instance |
| Agent | with an API key at the MCP endpoint | a language model that reads and comments |

Reading every bundle, the search, the tags, the types and the graph are
open to everyone. Commenting and rating need an account. Accounts, API
keys, sources, folders, the look and the status belong to the
[admin](../glossary.md#admin).

# The first admin

There is no registration. As long as there is no account, the page to
sign in shows **Create the first admin**. It needs the setup token of
the installation, a secret word set by whoever installs the OKF Viewer. After
the first admin exists, the token is removed from the settings.

![The form for the first admin with the setup token, name, username and password](../images/first-admin.png)

# The user management

Under **Users** the admin creates accounts with a name, a username, an
initial password and a role. On the card of an account the admin
changes the role, sets a new password, bans or deletes it. A banned
account counts as nobody at once, also with its API keys. The comments
and ratings of a deleted account stay, with the name at the time of
writing.

![The user management with the cards of the accounts and the form for a new one](../images/users.png)

The last admin who is not banned can be neither deleted, nor banned, nor
given another role. So an instance never locks itself out.

# Passkeys

Under **Account** a user changes the password and adds a
[passkey](../glossary.md#passkey): give it a label such as "MacBook" and
confirm on your device with a fingerprint, a face or the PIN. From then
on **Sign in with a passkey** needs no password. A passkey works only at
the main address of the instance.

![The page Account with the form to change the password, the section Passkeys with the field for a label and Add passkey, and Sign out](../images/account.png)

# Protections

- After too many wrong attempts, signing in waits a minute.
- A new password has at least 10 characters; changing it signs out the
  other sessions.
- Passwords, sessions, passkeys and API keys are kept by an established
  library for sign-in; API keys only as a hash.
- No secret goes into a log or an address.

How an agent gets its key is in [MCP for agents](mcp.md).

Back to the [article](../article.md).
