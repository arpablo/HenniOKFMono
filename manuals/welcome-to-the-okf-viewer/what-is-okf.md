---
type: Guide
title: What is OKF?
description: The idea behind the Open Knowledge Format, explained with a jar of jam.
tags: [okf, beginners]
generated: { by: claude-code/2.1.358, at: "2027-01-01T12:30:00Z" }
---

# A jar with a label

Think of a jar in a kitchen cupboard. The jam is what you want. The label tells
you what it is, who made it and when.

Most documents are jars without a label. You find a page about the coffee
machine, but nobody can say who wrote it, or whether anyone checked it. Is it
still right? You open the jar and hope for the best.

The **Open Knowledge Format**, OKF for short, puts a label on every page.

![A page of OKF. At the top a label says what the page is, who wrote it and who checked it. Below it stands the text. Several pages in a folder make a bundle.](images/okf-page.png)

# What the label says

- **What it is**, such as a guide, a recipe or a rule.
- **Who wrote it**, a person or a program, and when.
- **Who checked it**, and when.
- **Where it comes from**, such as a manual or a website.

Only the first line is required. The more a label says, the easier it is to
decide whether to trust the page.

# A folder full of pages

A page is a plain text file. A folder of such pages is called a **bundle**. You
can copy it, send it by e-mail or keep it on a memory stick, and it stays the
same bundle.

You need no special program to read a page. Any text editor opens it, today and
in twenty years. And because the label always has the same form, programs and AI
assistants can read it too.

# What the OKF Viewer adds

The OKF Viewer turns bundles into a website with pictures, links and a search.
It reads the label and shows a badge at the top of the page.

| Badge | What it means |
| --- | --- |
| **Human-reviewed** | a person checked the page after its last change |
| **Machine-confirmed** | a program checked it after its last change, but no person |
| **Unverified** | nobody has checked it since it last changed |

The viewer never changes a bundle. It only shows what is there.

# Read on

- [What is SCP?](what-is-scp.md) explains an addition to OKF.
- [OKF in plain words](https://okfviewer.henrietteeinstein.cloud/bundles/okf-viewer-documentation/read/basics/okf-in-plain-words) shows how a label is written.
- [Trust and lifecycle](https://okfviewer.henrietteeinstein.cloud/bundles/okf-viewer-documentation/read/reading/trust-and-lifecycle) explains the badges in full.
- The rules of the format are public at [okf.md](https://okf.md).
