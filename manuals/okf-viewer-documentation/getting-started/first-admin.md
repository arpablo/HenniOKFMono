---
type: Guide
title: Your first ten minutes
description: Creating the first admin with the setup token, removing the token, and what to do next.
tags: [first-admin, setup-token, accounts]
generated: { by: claude-code/2.1.353, at: "2026-12-23T12:20:00Z" }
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

A gear now appears in the header. It leads to the settings, where you
manage users, the layout, the status, the sources and the folders.

![The settings of the admin as tiles](../images/settings.png)

# Removing the token

You need the token only once. Empty `OKF_SETUP_TOKEN` in the settings of
the installation and restart the viewer. The status page shows whether it
is still set.

> [!WARNING]
> Sign out and in once with the new password before you remove the token.
> A browser may have filled in a password it saved for another address.

# What next?

Ten minutes are enough for the four things that matter most.

1. **Create accounts** for the people who should comment, and an agent
   account for your AI assistant. [Accounts and API keys](../admins/accounts-and-keys.md)
   shows how.
2. **Add your bundles.** [Sources](../admins/sources.md) connects a
   directory or a Git repository.
3. **Check who sees the bundles.** A new bundle is seen by everyone.
   Under **Visibility of bundles** you hide a bundle from guests or from
   everyone but the admins. [Who sees what](../admins/who-sees-what.md)
   explains the levels.
4. **Give the library some order.** [Folders](../admins/folders.md) groups
   the bundles, each folder with an image of its own.

If you like, add a passkey under **Account** too, so you can sign in
without typing your password.
