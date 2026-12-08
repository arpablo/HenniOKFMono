---
type: Guide
title: What the viewer is for
description: The problem the OKF Bundle Viewer solves, what it does and does not do, and who uses it.
tags: [quickstart, overview, beginners]
generated: { by: claude-code/2.1.337, at: "2026-12-08T23:55:00Z" }
---

# The problem

Every team has knowledge: how the coffee machine is cleaned, which form
goes to whom, how a product works. Usually that knowledge lies in many
places at once: a shared drive, old e-mails, a wiki nobody updates, and
the head of the one colleague who is on holiday right now.

Worse, you rarely know whether what you read is still true. Who wrote
it? Did anybody check it? Is there a newer version?

# The idea

The **Open Knowledge Format** (OKF) is a simple, open way to write
knowledge down: ordinary text files in folders, each with a small label
that says what the page is, who made it and who checked it. Such a folder
of pages is called a **bundle**. Because they are plain text files, any
program can read them, today and in twenty years, and they belong to
you, not to a company.

The page [OKF in plain words](okf-in-plain-words.md) explains the format.

# What the viewer does

The **OKF Bundle Viewer** turns bundles into a website that is pleasant
to read:

![The start page with the search field and the folders as cards](images/start-page.png)

- **Shows** every page nicely, with pictures, tables and links that work.
- **Sorts** bundles into folders, like books on shelves.
- **Searches** all bundles at once, and can filter by how trustworthy a
  page is.
- **Says how far to trust a page:** a badge shows whether a person, a
  program or nobody has checked it ([Can I trust this page?](trust-marks.md)).
- **Lets people talk about pages:** signed-in users comment on a
  paragraph or a picture and rate a page with stars.
- **Lets an AI assistant read along:** an AI such as Claude can search
  and read the same bundles, and answer comments, with a key of its own.
- **Speaks English and German:** "EN | DE" at the top switches.

# What it does not do

> [!IMPORTANT]
> The viewer **never changes a bundle**. It reads and shows.

You do not write pages in the viewer. You write them with any text
editor, or have them written by someone else or by an AI, and the viewer
shows them. Comments and stars are kept by the viewer itself, next to the
bundle, never inside it.

# Who uses it

| Who | What they do | Account needed? |
| --- | --- | --- |
| **Guest** | reads, searches, looks around | no |
| **User** | also comments and rates pages | yes |
| **Admin** | also runs the viewer: accounts, bundles, folders, look | yes |
| **Agent** | an AI that reads and comments through a special door (MCP) | yes, with a key |

![A folder with three bundles](images/folder.png)

You cannot create an account yourself; the admin creates it for you.

# Next

[OKF in plain words](okf-in-plain-words.md).
