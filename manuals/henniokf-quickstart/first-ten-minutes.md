---
type: Guide
title: Your first ten minutes
description: Becoming the first admin with the setup token, creating accounts for others, and what each role may do.
tags: [quickstart, admin, accounts, beginners]
generated: { by: claude-code/2.1.337, at: "2026-12-08T06:20:00Z" }
---

# Minute 1 to 3: become the admin

A fresh viewer has no accounts at all. The first account you create
becomes the **admin**, the person who runs the viewer.

![The form for the first admin](images/first-admin.png)

1. Click **Sign in** at the top right.
2. The page says **Create the first admin**. Enter:
   - the **setup token**, the secret word from the installation,
   - your **name**, as others will see it,
   - a **username**: 3 to 30 characters, lowercase letters, digits, dot
     or underscore, such as `anna.berg`,
   - a **password** of at least 10 characters.
3. Click **Create**, then sign in with your username and password.

Your name now stands at the top right instead of "Sign in".

> [!WARNING]
> Your browser may offer to fill in a saved password from
> another website. Type the password yourself, and sign out and in once
> to be sure it works, before you remove the setup token.

# Minute 4: put the master key away

The setup token is no longer needed. Remove `OKF_SETUP_TOKEN` from the
settings of your installation and restart: in the Docker Manager, delete
the line and deploy again; with Docker Desktop, it does no harm on your
own computer, since nobody else reaches it.

# Minute 5 to 8: create accounts for others

Nobody can sign up alone. You create every account.

![The user management with three accounts](images/users.png)

1. Click the **gear** in the header for the settings, then **Users**.
2. Under **New account**, enter a name, a username, an initial password
   and a **role**, and click **Create**.
3. Tell the person their username and initial password, in person or by
   phone rather than by e-mail. They change the password under
   **Account** when they first sign in.

The roles:

| Role | May |
| --- | --- |
| **User** | read, comment, see and answer their own comments, rate pages with stars |
| **Admin** | everything a user may, plus: see, answer and archive every comment, manage accounts, bundles, folders and the look |
| **Agent** | for an AI assistant: reads and comments through MCP with an API key |

Reading needs no account at all: anybody with the link is a **guest**.

> [!TIP]
> Create a user account for yourself as well, and use it day to
> day. Sign in as admin only when you run the viewer.

# Minute 9 and 10: look around

- The gear in the header leads to the **settings**: users, layout,
  status, sources and folders.
- **Layout** changes the look of the whole viewer for everyone: three
  ready-made styles, or your own colours and name.
- **Status** shows whether everything is fine.

![The settings of the admin as tiles](images/settings.png)

![The three ready-made styles](images/layout.png)

# Next

[Using it every day](using-it.md).
