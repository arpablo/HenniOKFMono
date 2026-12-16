---
type: Guide
title: Tags, types and the graph
description: The tag cloud, the type cloud, the graph of a bundle and the local graph of a page, and what your front matter decides in them.
tags: [publishing, features, tags, types, graph]
generated: { by: claude-code/2.1.347, at: "2026-12-16T10:00:00Z" }
---

# The tag cloud

**Tags** in the header shows every keyword of the pages, larger the more
pages carry it. A tag leads to its pages. The cloud exists for every
bundle together, for one bundle from the start page of the bundle, and for a
folder from the folder page. The tags in the head of a page lead to the
pages with that tag in the same bundle.

![The tag cloud of every bundle](../images/tags.png)

The cloud is only as good as your tags. Write them as a list,
`tags: [cleaning, daily]`, keep one spelling per idea across your
bundles, and prefer a few precise tags to many vague ones. A tag written
as a single string is a finding.

# The type cloud

**Types** shows the types of the pages with their counts, such as Guide,
Reference or Definition. A type leads to its pages, first in the same
bundle, with a link to the same type in every bundle.

![The types of the pages](../images/types.png)

OKF leaves the `type` free. A small, fixed set of types across your
bundles lets readers ask "show me every guide" or "every definition".
The types `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and `OKF-Hazard` have a
meaning of their own in the viewer ([Maps](maps.md), [Plugins from skills](plugins.md),
[Hazards](hazards.md)).

# The graph of a bundle

**Graph** shows every page of a bundle as a dot and every link as a
line, coloured by type. Readers choose the bundle in a list, zoom, fit
the graph to the window, find a page with a field, and open a page with
a click on its dot.

![The graph of a bundle](../images/graph.png)

The graph shows how your pages hang together. A page without lines is
linked from nowhere. A cluster of one colour shows a part of the bundle
that refers mostly to itself.

# The local graph of a page

In the panel of a page, the view **Graph** shows the page with its
neighbours one or two steps away. It can be widened and shown in full
screen, and a link opens the graph of the whole bundle. A reader can
walk from page to page through it, since the panel keeps the view.

# What you control

- `tags` and `type` of each page decide the clouds and the colours.
- Links between pages decide the lines of the graph. The lists of the
  `index.md` files do not count, since an index is no page of its own.
- Path fields of the front matter, such as `superseded_by` or the
  `resource` of a source that lies in the bundle, join pages too.
- An embed is a line of its own kind ([Embeds](embeds.md)).
