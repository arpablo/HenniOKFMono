---
type: Guide
title: What the OKF Viewer is
description: The problem it solves, what it does and never does, and who uses it.
tags: [overview, basics]
generated: { by: claude-code/2.1.358, at: "2026-12-29T11:50:00Z" }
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

Extensions add reading paths that you can also take along as an
[e-book](../reading/maps.md#a-map-as-an-e-book), safety messages, plugins from the skills of
a bundle, and pages with a lasting id. The admin switches each of them on
or off.

# What it never does

- **It never changes a bundle.** You write pages with any editor, and the
  viewer reads them. A change in the source shows up within a minute.
- **It never refuses a bundle.** Whatever does not follow OKF is shown
  anyway and noted as a [finding](../reference/glossary.md#finding).
- **It lets nobody sign up unless the admin allows it.** By default only
  the admin creates accounts.

# Who uses it

A **guest** reads without an account. A **user** also comments and rates.
An **agent** is an AI that reads and comments with a key of its own, and an
**admin** runs the viewer. [Roles and rights](roles-and-rights.md)
lists what each of them may do.
