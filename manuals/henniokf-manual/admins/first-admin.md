---
type: Guide
title: The first admin
description: Creating the first account with the setup token, and removing the token afterwards.
tags: [manual, admins, setup, accounts]
generated: { by: claude-code/2.1.345, at: "2026-12-12T08:30:00Z" }
---

# Creating it

As long as there is no account, the page to sign in shows **Create the
first admin**. It needs the setup token, `OKF_SETUP_TOKEN` of the
installation; without it the page says that the token is not set.

![The form for the first admin](../images/first-admin.png)

1. Open `/sign-in`.
2. Enter the **setup token**, your **name**, a **username** (3 to 30
   characters: lowercase letters, digits, dot, underscore) and a
   **password** of at least 10 characters, which you enter twice.
3. **Create**, then sign in.

The gear now stands in the header and leads to the settings: users,
layout, status, sources and folders.

# Removing the token

The token is needed only once. Empty `OKF_SETUP_TOKEN` in the settings
of the installation and restart the container (`up -d`, or "Deploy" in
the Docker Manager). `/status` shows whether it is still set.

> [!WARNING]
> Sign out and in once with the new password before you
> remove the token; a browser may have filled in a password saved for
> another address.

# Then

- Create accounts: [Accounts and API keys](accounts-and-keys.md).
- Add bundles: [Sources](sources.md).
- Optionally add a passkey under **Account**.

![The settings as tiles](../images/settings.png)
