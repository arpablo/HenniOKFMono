---
type: Concept
title: What the viewer does
description: The functions of the viewer at a glance, what it never does, and where its data lies.
tags: [manual, overview]
generated: { by: claude-code/2.1.345, at: "2026-12-11T09:30:00Z" }
---

# In one sentence

The OKF Viewer reads bundles in the Open Knowledge Format from
their sources and shows them as a website, with search, trust display,
folders, graphs, comments, ratings and an MCP server for language models.

![The start page with the folders of the library](../images/start-page.png)

# The functions

| Function | For | Described in |
| --- | --- | --- |
| a search field and folders and bundles as cards on the start page | everyone | [Finding and reading](../guests/reading.md) |
| every page with its trust badge and lifecycle | everyone | [Trust and lifecycle](../guests/trust-and-lifecycle.md) |
| the search over every bundle, one bundle or a folder | everyone | [Searching](../guests/searching.md) |
| tag cloud, type cloud, graph of a bundle, local graph of a page | everyone | [Tags, types and the graph](../guests/exploring.md) |
| English and German | everyone | [Finding and reading](../guests/reading.md) |
| safety messages as boxes above the pages they belong to | everyone | [Safety messages](../guests/hazards.md) |
| maps as another table of contents, concept ids, copies and translations | everyone | [Concepts with an id](../guests/concepts.md) |
| plugins for Claude Code and Codex from the skills of a bundle | agents | [Skills as plugins](../llms/plugins.md) |
| comments on a place of a page or the whole page | users, admins, agents | [Commenting](../users/comments.md) |
| ratings with one to five stars, favorites | users, admins | [Ratings and favorites](../users/ratings-and-favorites.md) |
| accounts, sources, folders, layout, extensions, status | admins | [Admins](../admins/index.md) |
| an MCP server for language models | agents | [LLMs](../llms/index.md) |

![A page of a bundle](../images/reading-page.png)

# What it never does

- **It never changes a bundle.** Pages are written elsewhere, with any
  editor; the viewer reads them. A change in the source shows within a
  minute.
- **It never refuses a bundle.** Whatever does not follow OKF is still
  shown and noted as a **finding** on the page of findings of its bundle.
- **It has no self-registration.** Only the admin creates accounts.

# Where its data lies

Everything the viewer keeps lies in one **data directory**. Comments
and ratings are kept there, beside the bundles, never in them.

| In the data directory | What |
| --- | --- |
| `library.json` | the sources and folders, as the admin changes them |
| `users/` | accounts, comments, ratings and the session secret |
| `extensions.json` | which extensions are switched on |
| `styles/` | the chosen and the custom style variants |
| `folder-images/` | uploaded cover images of folders |
| `index.sqlite`, `storage/` | the search index and fetched sources; built anew when missing |

The [Settings](../installation/settings.md) say where the directory
lies; [Updates and backups](../installation/updates-and-backups.md) how
it is backed up.
