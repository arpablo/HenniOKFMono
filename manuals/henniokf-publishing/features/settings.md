---
type: Guide
title: Settings for the admin
description: "Every page behind the gear: users, layout, status, sources, folders, extensions, guests and the bundle in focus."
tags: [publishing, features, settings, admin]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# The page Settings

The gear in the header leads an admin to `/settings`. Each entry has a
picture and a sentence about what it holds. The page also carries the
choice of the **bundle in focus** and, with the semantic search on, a
line on how many pages are ready for it.

![The settings of the admin](../images/settings.png)

| Entry | What it holds | Details |
| --- | --- | --- |
| Users | accounts, roles, bans, API keys | [Accounts and sign-up](accounts.md) |
| Layout | the layout for everyone and the editor | [Layouts](layouts.md) |
| Status | the last read, the sources, the findings, the configuration, the version | below |
| Sources | where the bundles come from | below |
| Folders | the title of the library, folders and cover images | below |
| Extensions | maps, skills and plugins, hazards, embeds, the profile | below |
| Guests | what guests may beyond reading | below |

# Sources

Lists every source with its kind, its state and its bundles. A **Git
source** is added here, with an identifier, the address, optionally a
branch or tag and a path, and the layout, one bundle or a collection. A
private repository also needs the name of a token variable
`OKF_SOURCE_...`. The
token itself lies in the environment of the server. Directories and zip
files come from the library file and can only be deleted here.

![The sources and the form for a new Git source](../images/sources.png)

# Folders

Sets the **title of the library** and keeps the folders as a tree. A
folder is created from a name and a place, up to three levels and 200
folders. Its own page renames and moves it, takes a cover image (JPEG,
PNG or WebP up to 10 MB), chooses its bundles from the library with a
filter, and deletes it with its subfolders.

![The folders and the form for a new one](../images/folders.png)

# Extensions

Lists the five extensions with their state. A button switches each off
or on. All are on until switched off. While one is off, no bundle
changes and no page disappears. Its pages are ordinary pages, its
findings are not reported, and its MCP tools are gone. The viewer reads
the bundles again with the next page anyone opens.

![The extensions with their switches](../images/extensions.png)

# Guests

Two switches, both off at first: **Read comments** lets guests see the
comments without writing, and **Choose a layout** lets them pick a
layout for their browser. **Allow guests** and **Only signed-in
accounts** switch each. The change applies with the next page a guest
opens.

![What guests may](../images/guests.png)

# Status

Shows the last read of the sources with its time, duration and any
failure, and **Read now**, which reads every source at once. It lists
the sources with their state, the bundles that have findings, the
configuration without any secret, and the commit and build time of the
running version.

![The status page](../images/status.png)

A script or the webhook of a Git host can read the sources at once with
the sync token, `POST /sync` with `Authorization: Bearer <sync-token>`.
The answer names each source as `read`, `cached` or `failed`.

# Comments of everyone

**Comments** in the header shows an admin every comment with filters,
and the dialog of each comment offers **Archive** and **Reopen**
([Comments](comments.md)).
