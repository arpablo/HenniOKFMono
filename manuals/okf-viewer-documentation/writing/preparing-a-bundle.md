---
type: Guide
title: Preparing a bundle
description: What the viewer reads from your files, from the label of the cover page to images and links.
tags: [bundle, front-matter, images, links]
generated: { by: claude-code/2.1.358, at: "2027-01-02T10:40:00Z" }
---

# A bundle that shows well

The viewer shows any bundle. A few small things make yours shine, from a
complete cover page to images that load and links that lead somewhere.

# The cover page

The `index.md` at the root of the bundle is its cover. Its front matter
is the label of the whole bundle.

```markdown
---
okf_version: "0.3"
title: Our coffee corner
description: Everything about the coffee machine on the second floor.
license: CC-BY-4.0
---

# Our coffee corner

![The machine](images/machine.jpg)

* [Daily cleaning](daily-cleaning.md) - What to do every evening.
```

| What you write | Where the viewer shows it |
| --- | --- |
| `title` | the tile on the start page, the head of every page, the search |
| `description` | the tile on the start page, the agents' list of bundles |
| `okf_version` | the page of findings, which says whether the bundle conforms |
| `license` | the agents' list of bundles, so that they know what they may do with the text |
| the first image the cover links | the picture of the bundle's card. Without one the card has none |
| the list of links | the table of contents on the left |

The name of the bundle's folder becomes its **slug**, its part of every
address, such as `/bundles/coffee-corner`. Lowercase letters, digits and
hyphens make clean addresses. A zip file gives its name without `.zip`.
Choose the name before you share links, because a new name changes
every address.

# A layout for the bundle

A bundle can name the [layout](../running/layout.md) it wants to be shown
in, with one key on its cover page.

```yaml
x-okf-viewer-layout: hippo
```

The value is the identifier of a layout, such as `okf`, `playful`, `hippo`,
`cortex`, `cookbook` or `terracotta`, or the name of a variant the admin made. The bundle only names
the layout and brings none along. A viewer that does not have it shows the
bundle as it would without the key.

Several layouts can meet at one bundle. The first of these that exists
applies:

1. the one the bundle names, unless the admin has
   [switched that off](../running/extensions.md)
2. the one of its [folder](../running/folders.md#a-layout-for-a-folder)
3. the one the reader chose
4. the general one

# Folders and their index

Every folder of the bundle has an `index.md` without front matter that
lists its pages with a line of description each. The viewer builds the
table of contents and the order of **Previous** and **Next** from these
lists. A page that no index lists is still read and found by the search,
but readers do not meet it on their way through the bundle.

# The front matter of a page

| Key | What readers get from it |
| --- | --- |
| `title`, `description` | the head of the page and the hits of the search |
| `type` | the type chip, the type cloud, the colour in the graph, the filter of the search |
| `tags` | the tag cloud and the tag links of the page. Write them as a list, `[a, b]` |
| `generated` | who or what wrote the page and when. The time decides what "after the last change" means |
| `verified` | the trust badge. A person gives Human-reviewed, a process or team Machine-confirmed |
| `status` | Draft or Deprecated. With `superseded_by` a deprecated page leads to its successor |
| `stale_after` | the date after which the page is due for review |
| `sources` | the list **Sources** below the text, and footnotes that open it |

Mark pages honestly. A page an assistant wrote carries
`generated: { by: "process:assistant", ... }` until a person has read it
and adds `verified`. The badge then tells your readers exactly that.

# Images, files and links

- Put images and other files inside the bundle and link them with a
  relative path. The viewer serves them under `/media/<bundle>/<path>`.
  A link that leaves the bundle is a finding, and the file is not served.
- An image with an address on the web shows only where an admin has switched on
  [Images from the internet](../running/extensions.md#when-to-switch-on-the-images-from-the-internet).
  Elsewhere its description stands in its place.
- An image up to 64 pixels high that stands in a sentence or in a cell of a
  table is an icon and stays in the line. A larger one gets a line of its
  own. An admin can [change that height](../running/extensions.md#the-height-of-icons).
- Link pages with ordinary Markdown links to their `.md` file. A link to
  a page that does not exist yet is allowed and noted as a finding of
  the lowest severity.
- A single Markdown file over 2 MB is not read, and a bundle reads at
  most 5000 Markdown files.

# Before others see it

Read the [findings](findings.md) of the bundle. They name what the
viewer could not read as you meant it. What readers make of the keys stands
in [A page and its details](../reading/page.md) and
[Trust and lifecycle](../reading/trust-and-lifecycle.md).
