---
type: Guide
title: The reading page
description: The table of contents, the head of a page with its row of actions, the text with images, alerts and footnotes, the panel of details and the reading on a phone.
tags: [publishing, features, reading]
generated: { by: claude-code/2.1.347, at: "2026-12-16T10:00:00Z" }
---

# Every page has an address

Each page of a bundle is a web page of its own. The address follows the
path of the file without `.md`.

| File in the bundle | Address in the viewer |
| --- | --- |
| `index.md` | `/bundles/<bundle>` |
| `cleaning-and-care/descaling.md` | `/bundles/<bundle>/read/cleaning-and-care/descaling` |
| `images/machine.jpg` | `/media/<bundle>/images/machine.jpg` |

A section of a page has an anchor from its heading, so a link can point
to a paragraph of a long page. Keep paths stable once you share links. A
page that moves gets a new address.

![A page of a bundle](../images/reading-page.png)

# The table of contents

On the left stands the table of contents of the bundle. The viewer builds
it from the `index.md` of each folder, in the order of the links there.
Only the section of the current page is open, so even a large bundle
stays short. The column folds to a narrow strip, and the browser
remembers that.

Above the contents stands the name of the bundle. It leads to the start
page of the bundle, which holds its tools. These are the graph, the tags
and the types of the bundle, its findings, and where they exist its
hazards and plugins. The start page also has a card for the contents and
one for each map, and the search in this bundle.

A bundle with maps also offers **Contents by** with **Folders** and each
map ([Maps](maps.md)).

# The head of a page

The head shows, in this order,

1. the **breadcrumb**, the way from the bundle through its folders. Its
   first link leads to the start page of the bundle,
2. the **title** from `title`,
3. one row of chips with the **type** first and then the **tags**, each a
   link to the other pages with that type or tag,
4. the **description** from `description`,
5. one row of **actions** with the badge of trust and lifecycle, and
   the buttons of the page.

| Action | Who sees it | What it does |
| --- | --- | --- |
| badge of trust | everyone, when the bundle carries trust | opens the provenance ([Trust and lifecycle](trust-and-lifecycle.md)) |
| Bookmark | signed-in users and admins | keeps the page in the private bookmarks |
| Comment | everyone who may see comments | comments on the whole page, with the number of open comments |
| Page details | everyone | opens the panel of the page |
| Embeds | on pages with embeds | switches between Resolved and Source ([Embeds](embeds.md)) |

Below the head stand notices where they apply. They mark a page that is
due for review, a deprecated page with a link to its successor, and a
page with a newer revision elsewhere. The boxes of its hazards follow.

# The text

The body is Markdown as OKF and CommonMark write it, with the tables of
GitHub. The viewer shows

- headings with anchors, lists, tables, quotes and code with its
  language,
- **images** from the bundle. A click opens an image large, and Escape
  closes it,
- **alerts** in the form of GitHub, such as `> [!TIP]`,
  `> [!IMPORTANT]`, `> [!WARNING]` and `> [!NOTE]`, as coloured boxes,
- **footnotes**. A footnote whose label is the `id` of an entry in
  `sources` opens that source in the panel,
- **links** between pages as links within the viewer. A link to a page
  that does not exist yet stays visible and becomes a finding,
- fenced blocks of the language `warning` as safety boxes, while the
  extension Hazards is on.

At the end of the text stand **Previous** and **Next** in the order of
the contents, and the stars of the [ratings](ratings-and-reading-lists.md).

# The panel of the page

**Page details** opens a panel on the right with two views.

- **Details** lists the type, the tags, the date of the last change, the
  **Sources** and the **Provenance** with every `generated` and
  `verified`. Then come the pages that link here (**Linked from**, with
  those that embed it in a group of their own) and the whole front
  matter. In a bundle with
  concept ids the panel **Concept** stands first ([Concepts with an id](concepts.md)).
- **Graph** shows the page with its neighbours one or two steps away,
  which can be widened and shown in full screen.

The panel keeps the view the reader chose from page to page. On a wide
screen **Pin** turns it into a column beside the text. Escape or
**Close** closes it.

![The panel of a page with its details](../images/page-panel.png)

# Reading on a phone

Below 1024 pixels the contents and the panel move off the screen. A
reading bar below the header names the bundle and the chapter. Its
buttons **Contents** and **About the page** slide them in from the left
and from the right. While the reader scrolls down, the header and the
bar leave the screen, and they return on the first movement up.

![The same page on a phone](../images/phone-page.png)

![The panel of the page on a phone, from the right](../images/phone-panel.png)

# What you control

- The order of the contents, through the lists in your `index.md` files.
- The head, through `title`, `type`, `tags` and `description`.
- Long pages stay readable with headings, because each heading gets an
  anchor that others can link to.
- Images, tables and alerts need nothing beyond plain Markdown.
