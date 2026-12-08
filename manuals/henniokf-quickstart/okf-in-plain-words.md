---
type: Guide
title: OKF in plain words
description: The Open Knowledge Format without jargon - bundles, pages, the label at the top of a page, folders and links.
tags: [quickstart, okf, beginners, format]
generated: { by: claude-code/2.1.337, at: "2026-12-08T06:20:00Z" }
---

# A bundle is a folder

Imagine a ring binder. The binder is the **bundle**, the sheets in it
are the **pages**, and the coloured dividers are **folders** inside the
bundle. In OKF, the binder is literally a folder on a computer, and every
sheet is a small text file.

```
coffee-machine/            <- the bundle
  index.md                 <- the cover page and table of contents
  cleaning/                <- a folder inside the bundle
    index.md               <- the table of contents of this folder
    daily.md               <- a page
    descaling.md           <- another page
  log.md                   <- the list of changes
```

The full rules are public at [okf.md](https://okf.md). The viewer
follows version 0.3.

# A page is a text file

Each page is a file ending in `.md`. That stands for **Markdown**: plain
text with a few marks for formatting. You write `# Title` for a
heading, `**bold**` for **bold**, and `- item` for a list. That's
basically it. Markdown looks fine even in Notepad, which is the whole
point.

# The label at the top

Most pages start with a small block between two lines of three dashes.
This block is the page's label, called **front matter**:

![A page in the viewer: the contents on the left, the label below the title](images/reading-page.png)

```yaml
---
type: Guide
title: Descaling the machine
description: How to descale the coffee machine once a month.
tags: [cleaning, monthly]
---
```

| Line | What it says |
| --- | --- |
| `type` | what kind of page it is: a guide, a definition, a rule ... A page with a type is called a **concept**. |
| `title` | the title the viewer shows |
| `description` | one sentence about the page; shown in the search |
| `tags` | keywords; the viewer collects them into a tag cloud |

Optional lines say who made the page and who checked it. The next page,
[Can I trust this page?](trust-marks.md), explains them.

> [!NOTE]
> The label is written in a format called YAML.
> You only need to know two rules: a colon after the name, and lists in
> square brackets.

# The special pages

- **`index.md`** stands in every folder. In the top folder it is the
  cover of the bundle: its label names the OKF version, the title, a
  description and the licence. In every other folder it is simply the
  table of contents.
- **`log.md`** is the change list, newest date first.

# Links

A page links to another page with an ordinary Markdown link:
`[Descaling](cleaning/descaling.md)`. The viewer checks every link. A
link to a page that does not exist is marked, but nothing breaks.

> [!IMPORTANT]
> A bundle is just files. You can copy it, put it in a
> zip file, send it by e-mail or keep it in Git, and it stays the same
> bundle.

# When something is not quite right

The viewer never refuses a bundle. If a page breaks a rule of OKF, the
viewer still shows it and writes a **finding**: a short note of what is
off. The admin sees all findings on the page "About this viewer", the
**i** in the header.

# Next

[Can I trust this page?](trust-marks.md).
