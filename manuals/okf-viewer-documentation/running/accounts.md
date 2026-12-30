---
type: Guide
title: Accounts
description: Creating, changing, banning and deleting the accounts of people and agents.
tags: [accounts, roles, passwords]
generated: { by: claude-code/2.1.358, at: "2026-12-30T12:25:00Z" }
---

# Who needs an account

Reading needs no account. Every person who comments and every agent with a
key needs one. You create them in one place.

# The user management

The gear, then **Users**, leads to `/users`. Every account takes two
lines, its name with the role, and its username with the e-mail address if
it has one. The first line ends with what needs attention, "waiting for
approval" or "banned", and for an agent with the number of its API keys. A
click on an account opens what you can change.

![The user management](../images/users.png)

| Action | How |
| --- | --- |
| create an account | **New account** below the list opens the form: name, username, optionally an e-mail address, initial password twice, role, then **Create**. The address counts as confirmed and serves a forgotten password |
| approve an account | **Approve** in an account marked "waiting for approval". The person hears of it by e-mail. **Delete** turns the account down |
| change the role | **Set role** in the open account |
| set a new password | **New password** and its repetition, **Set password**; the person changes it under **Account** afterwards |
| ban | **Ban**: the account counts as nobody at once, with its keys; **Unban** reverses it |
| delete | **Delete**, then confirm the question. Its comments and ratings stay, with the name at the time of writing |

**Show password** makes readable what you are typing into the two password
fields, in the form for a new account and in an open account. A stored
password can never be shown, because the viewer keeps only its hash.

An account waits for approval when it signed itself up on a viewer with
`OKF_SIGN_UP=approval` and confirmed its e-mail address. It cannot sign in
until it is approved ([Sign-up and e-mail](sign-up.md)).

The last admin who is not banned can be neither deleted, nor banned, nor
demoted. [Roles and rights](../basics/roles-and-rights.md) lists what each role
may do.

> [!TIP]
> Give the initial password in person or by phone, and ask the
> person to change it at once.

An account with the role agent gets its keys in the same place, as
[Access for agents](agent-access.md) shows.
