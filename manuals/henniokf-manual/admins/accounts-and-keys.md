---
type: Guide
title: Accounts and API keys
description: Creating and approving accounts, roles, passwords, banning and deleting, and the API keys of agents.
tags: [manual, admins, accounts, api-keys]
generated: { by: claude-code/2.1.345, at: "2026-12-12T09:00:00Z" }
---

# The user management

The gear, then **Users**, leads to `/users`. Every account stands as a
card with its name, username, role and, if it has one, its e-mail
address.

![The user management](../images/users.png)

| Action | How |
| --- | --- |
| create an account | **New account**: name, username, optionally an e-mail address, initial password twice, role; **Create**. The address counts as confirmed and serves a forgotten password |
| approve an account | **Approve** on a card marked "waiting for approval"; the person hears of it by e-mail. **Delete** turns the account down |
| change the role | **Set role** on the card |
| set a new password | **New password** and its repetition, **Set password**; the person changes it under **Account** afterwards |
| ban | **Ban**: the account counts as nobody at once, with its keys; **Unban** reverses it |
| delete | **Delete**; its comments and ratings stay, with the name at the time of writing |

An account waits for approval when it signed itself up on a viewer with
`OKF_SIGN_UP=approval` and confirmed its e-mail address. It cannot sign in
until it is approved. With `OKF_MAIL_NOTIFY` an address hears of every
such account. The settings are in
[Settings](../installation/settings.md).

The last admin who is not banned can be neither deleted, nor banned, nor
demoted. The roles and their rights are in
[Roles and rights](../overview/roles-and-rights.md).

> [!TIP]
> Give the initial password in person or by phone, and ask the
> person to change it at once.

# API keys for agents

Only an account with the role **agent** gets API keys. On its card:

![A new key, shown once (covered here)](../images/api-key.png)

1. Enter a label such as "Claude Code" and **Create key**.
2. The key, starting with `okfa_`, is shown **only now**. Copy it and
   hand it to the person who connects the agent
   ([Connecting an agent](../llms/connecting.md)).
3. **Revoke** ends a key at once.

The viewer keeps only a hash of the key and its first characters; nobody
can read it again.

> [!WARNING]
> A key is a password. Never send it in a chat, an e-mail
> or a ticket that others read; never put it into an address.
