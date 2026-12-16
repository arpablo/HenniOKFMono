---
type: Guide
title: Tags, types and the graph
description: The tag cloud, the type cloud, the graph of a bundle, the local graph of a page and the page about the viewer.
tags: [manual, guests, tags, types, graph]
generated: { by: claude-code/2.1.347, at: "2026-12-16T10:00:00Z" }
---

# Tags

**Tags** in the header shows the tag cloud: every keyword of the pages,
larger the more pages carry it. A tag leads to its pages. The cloud
exists for every bundle together, for one bundle (from the bar of the
bundle) and for a folder (from the folder page). The tags in the head
line of a page lead to the pages with that tag in the same bundle.

![The tag cloud of every bundle](../images/tags.png)

# Types

**Types** shows the types of the pages, such as Guide or Definition, as
a cloud with their counts. A type leads to its pages, first in the same
bundle, with a link to the same type in every bundle.

![The types of the concepts](../images/types.png)

# The graph of a bundle

**Graph** shows every page of a bundle as a dot and every link as a
line, coloured by type. Choose the bundle in the list. The buttons zoom
in and out and fit the graph; a field finds a page. A click on a dot or
its label opens the page.

![The graph of a bundle](../images/graph.png)

# The local graph of a page

On a reading page, the view **Graph** of the panel **About the page**
shows the page with its neighbours, one or two steps away. It can be
widened and shown in full screen; a link below it opens the graph of the
whole bundle.

# About this viewer

The link "About this viewer" at the foot of every page leads to the page about the viewer: the
bundles with their conformance to OKF, the sources, the folders, and
the bundles that have findings. A **finding** is a note on what in a
bundle is not as OKF wants it. A finding never hides a page.

# The findings of a bundle

Each bundle has a page with its own findings. The button **Findings** on
the start page of the bundle leads there, and the line under **Quality**
counts the errors, warnings and infos. A page that has findings names their
number under its title and leads to its own section.

The page says whether the bundle conforms with OKF 0.3 and lists the
findings by file. The name of a file leads to its page. The chips above
the list keep one severity or one code, and the active chip leads back to
all findings.

![About this viewer](../images/about.png)
