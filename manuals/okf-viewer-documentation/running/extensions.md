---
type: Guide
title: Extensions
description: Switching on and off what the viewer does beyond plain OKF, such as maps, hazards, embeds and plugins, and features such as ratings and related pages.
tags: [extensions, maps, hazards, embeds, plugins, scp, ratings]
generated: { by: claude-code/2.1.358, at: "2027-01-02T10:40:00Z" }
---

# Plain OKF, plus eighteen switches

Out of the box the viewer reads plain OKF. Seven extensions add more,
such as reading paths, safety messages and plugins. Eleven features of the
viewer itself have a switch too, such as the ratings. You decide which of
them your library uses.

# What an extension is

The viewer reads every OKF bundle. An extension is something it does
beyond that for pages of a certain type or with a certain key.

| Extension | Reads | What the viewer does with it |
| --- | --- | --- |
| Maps | pages of the type `OKF-Map` | offers the map as a table of contents, opened from its card on the start page of the bundle |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | offers them as plugins for Claude Code and Codex, and over MCP |
| Hazards | pages of the type `OKF-Hazard` and blocks `warning` in a text | shows a safety message as a box, on its page and on every page it belongs to |
| Embeds | links with the title `embed` that stand alone in their paragraph | sets the text of the linked page in the place of the link |
| Vocabulary of types and tags | pages of the types `OKF-Typedef` and `OKF-Tagdef` with the key `x-okf-aliases` | shows what a type or a tag means above its pages, and takes its other names together ([One vocabulary for all bundles](vocabulary.md)) |
| Rules of a bundle | pages of the type `OKF-Rule` with the key `x-okf-rule` | checks what such a page asks of the concepts of its bundle, and lists what is missing among the [findings](../writing/findings.md#rules-of-your-own). One bundle can hold the [rules for all bundles](rules.md) |
| Structured Concept Profile | the key `x-okf-scp` | shows copies, translations, relations and newer revisions in Page details |

[Maps](../reading/maps.md), [Hazards](../reading/hazards.md),
[Embeds](../reading/embeds.md),
[Concepts with an id](../reading/concepts.md) and
[Installing a plugin](../agents/installing-plugins.md) describe what readers and agents
see of them.

Eleven more switches stand in the same list. They are features of the viewer
itself.

| Feature | What the viewer does |
| --- | --- |
| Ratings | shows five stars below every page, and the list **Favorites** to a signed-in account ([Ratings and favorites](../taking-part/ratings-and-favorites.md)) |
| Related pages | names up to three pages close in meaning below the text of a page, and to agents. It needs the [semantic search](semantic-search.md) |
| Pictures inside SVG files | shows a photo that an SVG file holds also when a reader opens the file on its own |
| Reader for maps and index pages | shows a whole map, or an index page with every index below it, as one text whose pages open and close in place ([Maps](../reading/maps.md)). For maps it needs the extension Maps |
| Maps as e-books | offers a whole map as an EPUB file at the top of the reader ([Maps](../reading/maps.md#a-map-as-an-e-book)). It needs the reader for maps |
| Maps as PDF | lays a whole map out in pages, to print or to save as a PDF ([Maps](../reading/maps.md#a-map-as-a-pdf)). It needs the reader for maps. **Set up** beside it leads to the [layout of the pages](pdf-layout.md) |
| Bundles bring their layout | shows a bundle in the layout it names with the key `x-okf-viewer-layout` ([Preparing a bundle](../writing/preparing-a-bundle.md#a-layout-for-the-bundle)) |
| Page-turning effects | turns the page like the leaf of a book with **Previous** and **Next** ([A page and its details](../reading/page.md)), and unfolds a concept in the reader for maps |
| Check against the version of the bundle | checks a bundle against the version of OKF it declares, not always against 0.3 ([Findings](../writing/findings.md#the-version-a-bundle-is-checked-against)). It is off at first |
| Check against OKF 0.1 and 0.2 | says on the page **Findings** of a bundle what a reader of an earlier version would find in it ([Findings](../writing/findings.md#earlier-versions-of-okf)). It is off at first |
| Images from the internet | shows an image whose address leads to another server, such as in an article saved from the web. It is off at first, and on at first in the [desktop app](../installing/desktop-app.md) |

# Switching an extension or a feature

The gear, then **Viewer Configuration**, lists all eighteen in its section
**Extensions**, below the switches for
[guests](who-sees-what.md#what-guests-may). A toggle switches its
extension or feature off or on. The button **?** beside a name explains it and says
what it reads, and a click on the title of a section folds it. Everything but the two checks against other versions of OKF and the images from the internet is on until
you switch it off, unless the setting `OKF_EXTENSIONS` of the installation
names those that start on. Once you switch one here, your choice counts
and the setting no longer does.

![The page Viewer Configuration with the switches for guests and the extensions](../images/extensions.png)

After you switch an extension or **Check against the version of the bundle**,
the viewer reads the bundles again. With many bundles that takes a moment. The
other features change at once.

# The height of icons

The section **Text** on the same page holds one number, **Icons in the line
up to**. It is 64 pixels until you change it, and a change applies at once.

Markdown only says where a picture stands. Whether it is the icon of a
button or a photo, it does not say, so the viewer goes by the height of the
file. A picture up to this height that stands in a sentence or in a cell of
a table stays in its line, no taller than the line. A taller one gets a line
of its own. A picture that stands alone in its paragraph is never affected.

| Value | What happens |
| --- | --- |
| 0 | every picture gets a line of its own |
| low, such as 16 | larger icons tear their sentence apart |
| 64 | fits most icons |
| high, such as 400 | photos right below a text, without an empty line between, shrink to the height of a line too. A click shows them large |

# What changes while one is off

No bundle is changed, and no page disappears. A page of the extension is
shown as an ordinary concept with its type, and the findings of the
extension are not reported.

* **Maps off.** A bundle offers only its folders as contents. The tool
  `bundle_maps` of MCP is gone.
* **Skills and plugins off.** The menu has no entry "Plugins", and the
  page and the downloads of the plugins answer "not found". An agent that
  installed a plugin keeps it but gets no update. MCP offers no skills
  of the bundles.
* **Hazards off.** A hazard is an ordinary page, no page shows the box of
  a hazard, and a block `warning` is a code block. The tool
  `bundle_hazards` of MCP is gone.
* **Embeds off.** An embed is the link it is written as, no page has the
  switch "Embeds", and `read_page` of MCP gives neither `embeds` nor
  `resolved`.
* **Vocabulary of types and tags off.** A definition is an ordinary page. Every
  type and every tag stands for itself, and the page **Vocabulary** says that it is
  switched off. The shared vocabulary and the shared rules you chose stay stored.
* **Rules of a bundle off.** A rule is an ordinary page, and nothing it asks
  for is checked.
* **Structured Concept Profile off.** No page shows the fields of
  the profile, an address `/concept/<id>` answers "not found", and the tool
  `find_concept` of MCP is gone. Comments and ratings stay on their pages.
* **Ratings off.** No page shows the stars, the header has no entry
  "Favorites", and the page `/favorites` answers "not found". The ratings
  given so far stay stored.
* **Related pages off.** No page names related pages, and `read_page` of
  MCP gives no `related`. The search still finds pages by meaning.
* **Pictures inside SVG files off.** An SVG file that is opened on its own
  shows its lines and texts, but no photo it holds. The pages of a bundle
  show the photo as before.
* **Reader for maps and index pages off.** The link **Read as one text** is gone from the
  start page of a bundle and from its pages, and the address of the reader
  answers "not found". The maps stay as contents. The e-books and PDFs are gone as well.
* **Maps as e-books off.** The button **Download as e-book** is gone from the
  reader, and the address of a book answers "not found". Books that were
  downloaded before stay with whoever has them.
* **Maps as PDF off.** The button **Save as PDF** is gone from the reader, and
  the address of the print view answers "not found". The
  [layout you chose for PDFs](pdf-layout.md) stays stored.
* **Bundles bring their layout off.** The key of a bundle is ignored. The
  layout of its folder applies, else the one of the reader or the general one.
* **Page-turning effects off.** The previous and the next page show at once,
  and so does a concept in the reader for maps.
* **Check against the version of the bundle off.** Every bundle is checked
  against OKF 0.3.
* **Check against OKF 0.1 and 0.2 off.** The page **Findings** of a bundle
  has no section about earlier versions.
* **Images from the internet off.** The description of such an image stands in
  its place, and no other server is asked.

Switching it on again brings all of it back, the ratings included.

# When to switch on the images from the internet

An image in a page can lie in the bundle or on another server, with an
address such as `https://example.org/photo.jpg`. With the switch on, the
browser of each reader fetches the second kind from that server. The server
learns the address of the reader's computer and the time. The viewer
does not tell it which page was open.

Leave the switch off when your viewer is public, or when readers must not be
visible to others. Switch it on when your bundles hold articles from the web
and the people who read them agree. Such an image is missing without a
connection to the internet, and when its server no longer has it. An image
that should last belongs [into the bundle](../writing/preparing-a-bundle.md#images-files-and-links).

A [PDF](../reading/maps.md#a-map-as-a-pdf) shows these images too while the
switch is on. An e-book always has their description instead.

# When to switch off the pictures inside SVG files

A drawing in a manual is often a photo with lines and numbers over it,
saved as one SVG file. With the switch on, such a file is complete also when
a reader opens it by its link.

The file then opens under the address of your viewer. A picture in it could
pass for one of its pages. Leave the switch on for bundles of your own or
from people you know. Switch it off when your library takes bundles from
people you do not know and nobody needs such files on their own.

The switch does not touch the other limits. An SVG file runs no script and
loads nothing from another server, with the switch on or off.
