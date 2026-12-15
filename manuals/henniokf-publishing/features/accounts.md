---
type: Guide
title: Accounts and sign-up
description: Signing in with a password or a passkey, the page of the account, a forgotten password, signing up with e-mail and approval, and the management of accounts and API keys.
tags: [publishing, features, accounts, sign-up, passkeys]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# Roles

Reading needs no account. Accounts decide who takes part.

| Role | Signs in | May |
| --- | --- | --- |
| Guest | not at all | read, search, explore. See comments and choose a layout when you allow it |
| User | password or passkey | also comment, answer own comments, rate, bookmark, keep a history, choose a layout |
| Admin | like a user | also answer and archive every comment, manage accounts, sources, folders, layouts, extensions and guests |
| Agent | API key at `/mcp` | read and comment through MCP |

Every account has exactly one role. The last admin who is not banned can
be neither deleted, nor banned, nor given another role.

# The first admin

As long as there is no account, `/sign-in` offers **Create the first
admin**. It asks for the setup token of the installation
(`OKF_SETUP_TOKEN`), a name, a username of 3 to 30 characters and a
password of at least 10 characters, twice. Afterwards remove the token
and start the viewer again. The status page says whether it is still
set.

![The form for the first admin](../images/first-admin.png)

# Signing in

**Sign in** in the header opens the form, with username and password,
or **Sign in with a passkey** once the account has one. After signing
in, the reader returns to the page they came from. After too many wrong
attempts the viewer asks them to wait a minute, by default after 5
attempts per username or 30 per address in a minute.

# The page of the account

The name of the reader in the header leads to **Account**.

- **Change password**, with the current one and a new one twice. Other
  sessions are signed out.
- **E-mail address**, for a forgotten password. A new address applies
  once the reader opens the link sent to it.
- **Passkeys**. A passkey replaces the password with a fingerprint, face
  or device PIN. It works only at the main address of the viewer
  (`OKF_URL`).
- **Sign out**.

![The page of the account](../images/account.png)

# Signing up and a forgotten password

Both need e-mail. With `OKF_SMTP_HOST` and its companions set, the
viewer sends mail, and `OKF_SIGN_UP` decides who may create an account.

| `OKF_SIGN_UP` | What happens |
| --- | --- |
| `off`, the default | only an admin creates accounts. The page to sign up says that this is not possible |
| `approval` | anyone may sign up and confirm the e-mail address. The account waits until an admin approves it, and the person hears of it by e-mail |
| `open` | anyone may sign up. The account works once the address is confirmed |

The link in a mail is valid for one hour. `OKF_MAIL_NOTIFY` names an
address that hears of every account waiting for approval. `OKF_CAPTCHA`
puts a check against bots, Turnstile or hCaptcha, in front of signing up
and a forgotten password.

**Forgot your password?** below the form sends a link for a new password
to the address of the account. Without e-mail, the admin sets a new
password.

# Managing accounts

Under the gear, then **Users**, every account stands as a card with its
name, username, role and e-mail address.

| Action | How |
| --- | --- |
| create | **New account** with name, username, optionally an e-mail address, an initial password twice, and the role |
| approve | **Approve** on a card marked "waiting for approval". **Delete** turns it down |
| change the role | **Set role** |
| new password | **New password** twice, **Set password** |
| ban | **Ban**. The account counts as nobody at once, keys included. **Unban** reverses it |
| delete | **Delete**. Its comments and ratings stay, with the name it had |

![The user management](../images/users.png)

# API keys for agents

Only an account with the role agent gets API keys. On its card, enter a
label such as "Claude Code" and **Create key**. The key begins with
`okfa_` and is shown only once. The viewer keeps only a hash of it.
**Revoke** ends a key at once.

![A new key, shown once](../images/api-key.png)

Give the key to the person who connects the agent by a way that others
do not read, never in a chat or an address.
