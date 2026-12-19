---
type: Guide
title: The graph
description: How the graph of the OKF Viewer draws the pages of a bundle as dots and their links as lines, and what the local graph of a page shows.
tags: [graph, links, local-graph]
generated: { by: claude-code/2.1.353, at: "2026-12-19T12:00:00Z" }
---

# A bundle as a picture

The graph draws every page of a bundle as a dot and every link as a line.
The colour of a dot says the type of its page. You open it from
**Explore** in the header and choose a bundle in the list.

![The graph of an espresso machine manual](../images/graph.png)

Three boxes decide whether the index files, the log and the pages without
links take part. The buttons zoom and fit the graph, and a field finds a
page by its name. A click on a dot opens the page.

# What to look for

The chapters of a manual become hubs with many lines. The procedures sit
around them. A page without any links stands apart from the rest, and
that is often the page worth a look, because nobody points to it.

# The local graph of a page

The panel **Page details** of every page has a view **Graph**. It shows
only the page and its neighbours, one or two steps away. Follow a
neighbour, and the panel shows the graph of that page next. A link below
it opens the graph of the whole bundle.

The idea comes from the graph view of Obsidian.

Back to the [first article](../from-obsidian-to-a-viewer.md).
