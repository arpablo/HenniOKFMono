---
type: Guide
title: Making your own bundle
description: The smallest possible bundle, step by step, and how to get it into the viewer.
tags: [quickstart, okf, bundle, beginners]
generated: { by: claude-code/2.1.337, at: "2026-12-09T06:15:00Z" }
---

# The smallest bundle in the world

You need a text editor (Notepad on Windows, TextEdit on a Mac in "plain
text" mode, or any code editor) and ten minutes.

1. Make a folder named `coffee` (lowercase letters, digits and hyphens
   are safest; the name becomes part of the web address).
2. In it, make a file `index.md` with this text:

   ```markdown
   ---
   okf_version: "0.3"
   title: Our coffee corner
   description: Everything about the coffee machine on the second floor.
   license: CC-BY-4.0
   ---

   # Our coffee corner

   * [Daily cleaning](daily-cleaning.md) - What to do every evening.
   ```

3. Make a second file `daily-cleaning.md`:

   ```markdown
   ---
   type: Guide
   title: Daily cleaning
   description: What to do every evening, in five minutes.
   tags: [cleaning, daily]
   generated: { by: "human:anna", at: "2026-12-08T09:00:00Z" }
   ---

   # Every evening

   1. Empty the drip tray.
   2. Rinse the milk frother.
   3. Wipe the steam wand with a damp cloth.
   ```

That's a complete bundle: a cover page with its label and one page.

> [!IMPORTANT]
> The label of the cover (`index.md` at the top) needs four
> lines: `okf_version`, `title`, `description` and `license`. A licence
> such as `CC-BY-4.0` says what others may do with the text.

> [!TIP]
> Save the files as UTF-8 text. Most editors do that anyway.

# Getting it into the viewer

The viewer reads bundles from **sources**: a folder on the server, a zip
file, or a **Git repository**, an online folder that remembers every
change, such as one on GitHub. For a team, a Git repository is the most
practical, because everybody can see who changed what.

The simplest way without any tools:

1. Create a repository on GitHub and upload the two files with the
   button **Add file → Upload files** in the browser.
2. As admin, open the gear in the header, then **Sources**, and add a
   Git source: an id such as `coffee`, the address of the repository,
   and the layout "one bundle". If the repository is private, the source
   also needs a token; the **OKF Viewer Manual** explains how.
3. Under **Status**, click **Read now**, or wait a minute.
4. Under **Folders**, put the new bundle into a folder if you like.

Your bundle now has a card on the start page.

> [!WARNING]
> The viewer reads, it never writes. To change a page,
> change the file in the repository; the viewer picks the change up
> within a minute.

# Getting help writing pages

An AI assistant can write and check OKF pages for you. Give it the link
`https://okf.md`, describe what you need, and check what comes back.
Mark such pages honestly: `generated: { by: "process:assistant", ... }`
until a person has read them.

# Next

[Ten things to remember](ten-things.md).
