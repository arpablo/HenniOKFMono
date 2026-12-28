---
type: Guide
title: OKF in plain words
description: Bundles, pages, the label at the top of a page, links and findings, explained without jargon.
tags: [okf, beginners, front-matter, bundle]
generated: { by: claude-code/2.1.353, at: "2026-12-19T12:00:00Z" }
---

# A bundle is a folder

Picture a ring binder. The binder is the **bundle**, the sheets are the
**pages**, and the coloured dividers are the folders inside it. In OKF the
binder really is a folder on a computer, and every sheet is a small text
file.

```
coffee-machine/            <- the bundle
  index.md                 <- the cover page and table of contents
  cleaning/                <- a folder inside the bundle
    index.md               <- the table of contents of this folder
    daily.md               <- a page
    descaling.md           <- another page
  log.md                   <- the list of changes
```

The full rules are public at [okf.md](https://okf.md). The viewer follows
version 0.3 and also reads 0.2 and 0.1.

# A page is a text file

Each page is a file that ends in `.md`, for **Markdown**. That is plain
text with a few marks for formatting. `# Title` makes a heading,
`**bold**` makes **bold**, and `- item` makes a list. Markdown looks
fine even in the simplest editor, and that is the whole point.

# The label at the top

Most pages start with a small block between two lines of three dashes.
This is the label of the page, its
[front matter](../reference/glossary.md#front-matter).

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
| `type` | what kind of page it is, such as a guide, a definition or a rule. A page with a type is a **concept**. |
| `title` | the title the viewer shows |
| `description` | one sentence about the page, shown in the search |
| `tags` | keywords, which the viewer gathers into a tag cloud |

The label is written in YAML. For a start you only need two rules. A
colon follows the name, and lists go in square brackets.

# Who wrote it, who checked it

Since version 0.2 a label can also say where the page comes from.

```yaml
generated: { by: claude-code/2.1.353, at: 2026-12-01T09:00:00Z }
verified:
  - { by: "human:anna", at: 2026-12-02T14:00:00Z }
sources:
  - { id: manual, resource: "https://example.org/manual.pdf", title: Service manual }
```

`generated` names who or what wrote the current text and when.
`verified` lists who checked it and when. `sources` lists what the page
is based on. The viewer turns these lines into a badge, explained in
[Trust and lifecycle](../reading/trust-and-lifecycle.md).

# The special pages

- **`index.md`** stands in every folder. In the top folder it is the
  cover of the bundle, and its label names the OKF version, the title, a
  description and the licence. In every other folder it is simply the
  table of contents.
- **`log.md`** is the list of changes, newest date first.

# Links

A page links to another page with an ordinary Markdown link, such as
`[Descaling](cleaning/descaling.md)`. The viewer checks every link. A
link to a page that does not exist is marked, and nothing breaks.

> [!IMPORTANT]
> A bundle is just files. Copy it, zip it, send it by e-mail or keep it in
> Git, and it stays the same bundle.

# When something is not quite right

The viewer never refuses a bundle. When a page breaks a rule of OKF, the
viewer shows it anyway and writes a [finding](../reference/glossary.md#finding), a
short note of what is off. Every bundle has a page with its findings.
