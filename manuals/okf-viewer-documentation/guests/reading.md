---
type: Guide
title: Finding and reading
description: The start page, folders, the start page of a bundle, a page with its panel, the phone and the two languages.
tags: [guests, reading, start-page, folders, page-details]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:45:00Z" }
---

# The start page

The start page opens with a dark head that names the library and counts
its bundles. Below it come the **folders** of the top level as tiles. A
switch above them, **Folders** or **All bundles**, shows every bundle at
once instead.

![The start page with the head of the library and the folders as tiles](../images/start-page.png)

A tile shows a picture, the name, what is inside and the extent, such as
"2 bundles" or "17 pages". A bundle without a picture of its own shows
two letters of its title over a standard picture. If the viewer holds exactly one bundle and
no folder, the start page opens that bundle at once.

Open a folder, and you see its subfolders and bundles. The search field
there, "Search in this folder", searches only that folder.

![A folder with its search field and its bundles](../images/folder.png)

# The header

| Item | What it does |
| --- | --- |
| the mark and the name | back to the start page |
| **Explore** | the [graph, the tags and the types](exploring.md) |
| the **i** | the welcome page, an introduction to the viewer with the list of every feature and two sentences for an AI, one to connect it to this viewer and one to install a viewer for you |
| the magnifier | the [search](searching.md) |
| **Sign in** | for users and admins |
| **EN \| DE** | the language of the interface |

On a phone the menu hides behind a button.

# The start page of a bundle

A tile of a bundle leads to its start page. A path above it shows where
the bundle lives, from the library through its folders. The head shows
the title, the description and the button **Start reading**, beside the
cover of the bundle.

**Contents** lists the top sections as numbered chapters. A bundle with
[maps](maps.md) has a card for each map. The column on the right names
the number of pages and whether the bundle conforms with OKF. Below that
you find a search for this bundle only and, under **Explore**, its graph,
tags, types and findings, and its hazards and plugins where it has any.

Signed in, you also find the last page you read in the bundle and your
open comments.

# A page

Here is where you spend most of your time.

![A page with the contents on the left, the type and tags below the title, and the badge Unverified](../images/reading-page.png)

- **On the left** stands the table of contents. Only the section of the
  current page is open, and the current page is always in view when you
  move to another one, however long the list is. The column folds to a narrow strip when you want
  more room, and the browser remembers that.
- **In the middle** comes the page. A breadcrumb leads back through
  bundle, folders and library. Then the title, the type and the tags in
  one row, the description, and a row with the
  [trust badge](trust-and-lifecycle.md) and **Page details**.
- A page that is due for review or deprecated says so above its text,
  with a link to its successor.
- Below the text, **Related pages** names up to three pages of the same
  bundle that are close in meaning and that the text does not link to. It
  stands there only where the admin has switched on the
  [semantic search](../agents/semantic-search.md) and a page is close
  enough. The admin can also [switch them off](../admins/extensions.md).
- At the end, **Previous** and **Next** follow the order of the contents.
- Images open large with a click, and Escape closes them. A small icon in
  a sentence stays as it is.

# Page details

**Page details** opens a panel on the right.

- **Overview** shows the title, bundle, trust badge and page facts.
  Open the rows for translations, sources and provenance when available.
  A reader who can comment can open the comments on the whole page here.
- **Connections** shows the graph, relations, other copies and the pages
  that link here. You can also open the graph of the whole bundle.
- **Technical** appears when the page has a concept profile, a contract
  to inspect or front matter. Open a row to read its fields.

![The Overview of a page](../images/page-panel.png)

The panel opens on **Overview** and then keeps what you chose to see. Go to
the previous or the next page, and it shows the same view, the same parts
unfolded and the same place you scrolled to. Follow the graph from page to
page, and you see the graph of each next page. An open panel stays open on
the next page, except on a narrow screen such as a phone, where it covers
the text. A footnote that cites a source, or the trust badge, opens the panel at the
right place. On a wide screen **Pin** turns it into a column beside the
text.

# On a phone

A reading bar below the header names the bundle and the chapter. Its
buttons **Contents** and **Page details** open the contents from the left
and the panel from the right. Close them, and you are back where you were.

![The same page on a phone, with the reading bar below the header](../images/phone-page.png)

# The language

**EN | DE** switches the interface between English and German and is
remembered for a year. Without a choice, the viewer follows your browser.
The texts of a bundle stay as their authors wrote them.
