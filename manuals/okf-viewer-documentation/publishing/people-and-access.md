---
type: Guide
title: People and access
description: Guests, users, admins and agents, creating accounts, letting people sign up, what guests may see, and looking after comments.
tags: [publishing, accounts, roles, sign-up, comments]
generated: { by: claude-code/2.1.353, at: "2026-12-27T15:30:00Z" }
---

# Who may do what

Reading, commenting, running the viewer. Each of these is a separate
decision, and you make each one once.

# Four audiences

| Role | Signs in | In short |
| --- | --- | --- |
| Guest | not at all | reads every bundle visible to everyone, searches, explores |
| User | password or passkey in the browser | also comments and rates |
| Admin | like a user | runs the viewer |
| Agent | an API key at `/mcp` | a language model that reads and comments |

Reading needs no account. Which bundles a guest reads you decide per
bundle, by releasing it ([Who sees what](../admins/who-sees-what.md)).
Accounts decide who takes part ([The path in seven steps](the-path.md)).

# The first admin

As long as there is no account, the page `/sign-in` offers **Create the
first admin**. It asks for the setup token of the installation, a name,
a username and a password. Afterwards empty `OKF_SETUP_TOKEN` and start
the viewer again. The gear in the header now leads to the settings.

# Accounts

The gear, then **Users**, creates accounts with a role and an initial
password, sets roles and passwords, bans and deletes. The last admin who
is not banned cannot be removed or demoted. A deleted account leaves its
comments and ratings behind, with the name it had.

![The user management](../images/users.png)

# Letting people sign up

By default only an admin creates accounts. With a mail server set up,
`OKF_SIGN_UP` opens the door further.

| `OKF_SIGN_UP` | Who gets an account |
| --- | --- |
| `off` (default) | only those the admin creates |
| `approval` | anyone who confirms an e-mail address, after an admin approves the account |
| `open` | anyone who confirms an e-mail address |

With e-mail, users can also reset a forgotten password. `OKF_MAIL_NOTIFY`
tells an address of every account that waits for approval.
`OKF_CAPTCHA` puts a check against bots in front of signing up. For a
public library, `approval` with a captcha is the careful choice.

# What guests may see

Two switches under the gear, then **Viewer Configuration**, are off at
first.

| Switch | When on, a guest may |
| --- | --- |
| Read comments | see the comments of every page and the list of comments, without writing |
| Choose a layout | pick one of the layouts for their own browser |

Open comments to guests when the discussion is part of what you publish.
Keep them closed when comments are working notes between you and your
reviewers.

# Looking after comments

Comments are how readers tell you what is wrong or missing. They lie in
the viewer, never in your bundle, so you change the page in its source
and then settle the comment.

- Every signed-in account sees every comment. A user answers only their
  own. Admins and agents answer every comment.
- **Archive** settles a comment and **Reopen** brings it back. Nothing is
  ever deleted.
- The list **Comments** filters by state, bundle and author, and leads
  to the place on the page.
- An agent with the tools of MCP can read the open comments, answer
  them or propose changes to your pages.

Rate limits keep a single account from flooding the comments. The
defaults are in the manual, page "Settings". The pages
[Accounts and sign-up](../admins/accounts-and-keys.md), [Comments](../users/comments.md)
and [Settings for the admin](../getting-started/settings.md) describe all of this
in full.
