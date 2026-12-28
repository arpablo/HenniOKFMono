---
type: Guide
title: The first admin
description: Creating the first admin with the setup token, removing the token, and what to do next.
tags: [first-admin, setup-token, accounts]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# Becoming the admin

A fresh viewer has no accounts at all. Someone has to be first, and that
someone needs the **setup token**, the secret word from the installation
(`OKF_SETUP_TOKEN`). As long as there is no account, the sign-in page
offers **Create the first admin**.

![The form for the first admin on the sign-in page](../images/first-admin.png)

1. Open `/sign-in`.
2. Enter the setup token, your name, a username of 3 to 30 characters
   (lowercase letters, digits, dot, underscore) and a password of at least
   10 characters, twice.
3. Click **Create**, then sign in.

A gear now appears in the header. It leads to the
[settings](../running/settings-overview.md).

![The settings of the admin as tiles](../images/settings.png)

# Removing the token

You need the token only once. With npm there is nothing to do, unless you set
`OKF_SETUP_TOKEN` yourself. With Docker, empty `OKF_SETUP_TOKEN` in the
settings of the installation and start the viewer again. The status page shows whether it
is still set.

> [!WARNING]
> Sign out and in once with the new password before you remove the token.
> A browser may have filled in a password it saved for another address.

# What next?

Ten minutes are enough for the four things that matter most.

1. **Add your bundles.** [Adding a Git repository](../running/git-sources.md)
   shows the usual way.
2. **Check who sees the bundles.** A new bundle is seen by everyone.
   Under **Visibility of bundles** you hide a bundle from guests or from
   everyone but the admins. [Who sees what](../running/who-sees-what.md)
   explains the levels.
3. **Give the library some order.** [Folders](../running/folders.md) groups
   the bundles, each folder with an image of its own.
4. **Create accounts** for the people who should comment
   ([Accounts](../running/accounts.md)), and one for your AI assistant
   ([Access for agents](../running/agent-access.md)).

If you like, add a passkey under **Account** too, so you can sign in
without typing your password.
