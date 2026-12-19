---
type: Guide
title: What the OKF Viewer is
description: The problem it solves, what it does and never does, who uses it, and where it keeps its data.
tags: [overview, roles, data-directory]
generated: { by: claude-code/2.1.353, at: "2026-12-19T12:00:00Z" }
---

# The problem

Every team has knowledge. How the coffee machine is cleaned, which form
goes to whom, how a product works. Usually it lives in many places at
once. A shared drive, old e-mails, a wiki nobody updates, and the head of
the one colleague who is on holiday right now.

And even when you find a page, you rarely know whether to trust it. Who
wrote it? Did anybody check it? Is there a newer version?

# The idea

The [Open Knowledge Format](https://okf.md), OKF for short, writes
knowledge down as ordinary text files in folders. Each file carries a
small label that says what the page is, who made it and who checked it.
Such a folder is a **bundle**. Any program can read it, today and in
twenty years, and it belongs to you.

[OKF in plain words](okf-in-plain-words.md) explains the format in five
minutes.

# What the viewer does

The **OKF Viewer** turns bundles into a website that is pleasant to read.

![The start page of the OKF Viewer with the head of the library and its folders](../images/start-page.png)

- It **shows** every page, with pictures, tables and links that work.
- It **sorts** bundles into folders, like books on shelves.
- It **searches** every bundle at once, or just the ones you choose.
- It **says how far to trust a page**, with a badge that shows whether a
  person, a program or nobody has checked it.
- It **lets people talk about pages**. Signed-in users comment on a
  paragraph or a picture and rate pages with stars.
- It **lets AI agents read along**, over MCP, with a key of their own.
- It **speaks English and German**. **EN | DE** at the top switches.

Extensions add reading paths, safety messages, plugins from the skills of
a bundle, and pages with a lasting id. The admin switches each of them on
or off.

# What it never does

- **It never changes a bundle.** You write pages with any editor, and the
  viewer reads them. A change in the source shows up within a minute.
- **It never refuses a bundle.** Whatever does not follow OKF is shown
  anyway and noted as a [finding](../glossary.md#finding).
- **It lets nobody sign up unless the admin allows it.** By default only
  the admin creates accounts.

# Who uses it

| Who | What they do | Account needed? |
| --- | --- | --- |
| **Guest** | reads, searches, looks around | no |
| **User** | also comments and rates pages | yes |
| **Agent** | an AI that reads and comments over MCP | yes, with an API key |
| **Admin** | also runs the viewer, its accounts, bundles, folders and look | yes |

This documentation is ordered the same way. [Guests](../guests/index.md),
[Users](../users/index.md), [Agents](../agents/index.md) and
[Admins](../admins/index.md) each have a folder of their own.

# Every right at a glance

| Right | Guest | User | Agent | Admin |
| --- | --- | --- | --- | --- |
| read, search, tags, types, graph | yes | yes | yes | yes |
| the own account, password, passkeys | | yes | yes | yes |
| see comments | if allowed | yes | yes | yes |
| write comments, answer the own | | yes | yes | yes |
| answer every comment | | | yes | yes |
| archive and reopen comments | | | | yes |
| rate pages, see the own favorites | | yes | | yes |
| choose a layout for oneself | if allowed | yes | | yes |
| use the MCP server | | | yes | |
| accounts, sources, folders, layout, status | | | | yes |

"If allowed" means the admin allowed it to guests in the settings.

The last admin who is not banned can be neither deleted, nor banned, nor
given another role. A banned account counts as nobody at once, with its
API keys. A comment is never deleted, only archived.

# Where its data lives

Everything the viewer keeps lies in one **data directory**. Comments and
ratings live there, beside the bundles, never inside them.

| In the data directory | What |
| --- | --- |
| `library.json` | the sources and folders, as the admin changes them |
| `users/` | accounts, comments, ratings and the session secret |
| `styles/` | the chosen and the custom style variants |
| `folder-images/` | uploaded cover images of folders |
| `index.sqlite`, `storage/` | the search index and the fetched sources, rebuilt when missing |

[Settings](settings.md) says where the directory lies, and
[Updates and backups](updates-and-backups.md) how it is backed up.
