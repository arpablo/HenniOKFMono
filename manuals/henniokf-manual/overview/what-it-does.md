---
type: Concept
title: What the viewer does
description: The functions of the viewer at a glance, what it never does, and where its data lies.
tags: [manual, overview]
generated: { by: claude-code/2.1.345, at: "2026-12-12T09:00:00Z" }
---

# In one sentence

The OKF Viewer reads bundles in the Open Knowledge Format from
their sources and shows them as a website, with search, trust display,
folders, graphs, comments, ratings and an MCP server for language models.
Extensions add maps, hazards, plugins from skills and concepts with an id.

![The start page with the folders of the library](../images/start-page.png)

# The functions

| Function | For | Described in |
| --- | --- | --- |
| a search field and folders and bundles as cards on the start page | everyone | [Finding and reading](../guests/reading.md) |
| every page with its trust badge and lifecycle | everyone | [Trust and lifecycle](../guests/trust-and-lifecycle.md) |
| the search over every bundle, one bundle or a folder | everyone | [Searching](../guests/searching.md) |
| tag cloud, type cloud, graph of a bundle, local graph of a page | everyone | [Tags, types and the graph](../guests/exploring.md) |
| maps as another order of the pages of a bundle | everyone | [Maps](../guests/maps.md) |
| safety messages as boxes on every page they belong to | everyone | [Hazards](../guests/hazards.md) |
| concepts with an id, a revision, a language and relations | everyone | [Concepts with an id](../guests/concepts.md) |
| English and German | everyone | [Finding and reading](../guests/reading.md) |
| comments on a place of a page or the whole page | users, admins, agents | [Commenting](../users/comments.md) |
| ratings with one to five stars, favorites | users, admins | [Ratings and favorites](../users/ratings-and-favorites.md) |
| accounts, sources, folders, layout, status | admins | [Admins](../admins/index.md) |
| an MCP server for language models | agents | [LLMs](../llms/index.md) |
| the skills of a bundle as plugins for Claude Code and Codex | agents | [Skills as plugins](../llms/plugins.md) |
| switching maps, hazards, plugins and concepts with an id on and off | admins | [Extensions](../admins/extensions.md) |

![A page of a bundle](../images/reading-page.png)

# What it never does

- **It never changes a bundle.** Pages are written elsewhere, with any
  editor; the viewer reads them. A change in the source shows within a
  minute.
- **It never refuses a bundle.** Whatever does not follow OKF is still
  shown and noted as a **finding** on the page of findings of its bundle.
- **It lets nobody sign up unless the admin allows it.** By default only
  the admin creates accounts. With a mail server, visitors may sign up
  with a confirmed e-mail address, if needed only after an admin approved
  the account.

# Where its data lies

Everything the viewer keeps lies in one **data directory**. Comments
and ratings are kept there, beside the bundles, never in them.

| In the data directory | What |
| --- | --- |
| `library.json` | the sources and folders, as the admin changes them |
| `users/` | accounts, comments, ratings and the session secret |
| `styles/` | the chosen and the custom style variants |
| `folder-images/` | uploaded cover images of folders |
| `index.sqlite`, `storage/` | the search index and fetched sources; built anew when missing |

The [Settings](../installation/settings.md) say where the directory
lies; [Updates and backups](../installation/updates-and-backups.md) how
it is backed up.
