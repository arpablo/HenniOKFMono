---
type: Guide
title: Accounts
description: Creating, changing, banning and deleting the accounts of people and agents.
tags: [accounts, roles, passwords]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Who needs an account

Reading needs no account. Every person who comments and every agent with a
key needs one. You create them in one place.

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
until it is approved ([Sign-up and e-mail](sign-up.md)).

The last admin who is not banned can be neither deleted, nor banned, nor
demoted. [Roles and rights](../basics/roles-and-rights.md) lists what each role
may do.

> [!TIP]
> Give the initial password in person or by phone, and ask the
> person to change it at once.

An account with the role agent gets its keys on the same card, as
[Access for agents](agent-access.md) shows.
