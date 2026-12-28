---
type: Guide
title: Your first bundle
description: Three small text files that make a bundle, how to look at it in the viewer, and how to put it into Git.
tags: [bundle, beginners, tutorial]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What you make

You write a bundle of two pages about a coffee corner and look at it in the
viewer. You need any text editor and a viewer on your own computer
([On your own computer](../installing/own-computer.md)). The folder lies
beside the folder of the viewer.

```
coffee-corner/
  index.md             <- the cover and the contents
  daily-cleaning.md    <- a page
```

# The cover

Create the folder `coffee-corner`, and in it the file `index.md`.

```markdown
---
okf_version: "0.3"
title: Our coffee corner
description: Everything about the coffee machine on the second floor.
license: CC-BY-4.0
---

# Our coffee corner

Start with the daily cleaning.

* [Daily cleaning](daily-cleaning.md) - What to do every evening.
```

The list is the table of contents. Every page you add gets a line in it.

# The first page

Create `daily-cleaning.md` beside it.

```markdown
---
type: Guide
title: Daily cleaning
description: What to do with the coffee machine every evening.
tags: [cleaning, daily]
---

# Every evening

1. Empty the drip tray and rinse it.
2. Wipe the steam wand with a damp cloth.
3. Switch the machine off.
```

The lines between the dashes are the label of the page.
[OKF in plain words](../basics/okf-in-plain-words.md) explains each of them.

# Look at it

Stop a running viewer with Ctrl+C. Then start it with the path of your
bundle, in the folder of the viewer.

```bash
npm run viewer -- ../coffee-corner
```

Open `http://localhost:3382`. The start page opens your bundle at once,
because it is the only one. Change a sentence in the file, and the page
shows it within a minute.

> [!NOTE]
> Another path fills the library anew. The accounts stay, and the library
> with the examples comes back when you start with `npm run viewer` again.
> Sources and folders you added in the browser are then only in the file
> `library.previous.json` of the [data directory](../reference/data-directory.md).

To see what the viewer would like to have changed, open **Findings** on the
start page of the bundle. [Findings](findings.md) explains the page.

# Put it into Git

A viewer that serves other people usually reads its bundles from a Git
repository. Create an empty repository at your Git host, then send the
bundle there.

```bash
cd ../coffee-corner
git init -b main
git add index.md daily-cleaning.md
git commit -m "Add the coffee corner"
git remote add origin https://<host>/<owner>/<repository>.git
git push -u origin main
```

[Adding a Git repository](../running/git-sources.md) connects it to a viewer.
From then on every push reaches the readers.
