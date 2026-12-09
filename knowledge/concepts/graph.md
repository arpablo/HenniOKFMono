---
type: Concept
title: The graph
description: The graph of a bundle and the local graph of a page, which pages and links they hold, the colours by type, the drawing in the browser, the list for readers without a canvas, and what the application adds.
tags: [graph, bundle, local-graph, sigma, accessibility]
generated: { by: claude-code/2.1.337, at: "2026-12-09T06:00:00Z" }
---

# Two graphs, both inside one bundle

A graph never leaves its bundle. There are two:

- **The graph of a bundle** (`bundleGraph()` of `@okfmono/okf-index/graph`):
  every page of the bundle and every edge between them. Three options leave
  out the `index.md` files (`index: false`), `log.md` (`log: false`) or
  pages without an edge (`orphans: false`). With more than 5000 pages (`GRAPH_LIMIT`) the graph
  is `truncated` and holds nothing.
- **The local graph of a page** (`localGraph()`): the page and every page
  of its bundle within one or two steps along an edge, in either direction,
  with the edges among them. An edge to a page beyond the depth is left
  out.

Without an index both answer null; an unknown bundle or page gives an
empty graph.

# Nodes and edges

- **A node** is a page of any kind: a concept, `index.md`, `log.md` or a
  page without `type`. It carries its `pageId` as `id`, the title, the
  type, the kind, the address in the reading view (`pageHrefOf()` of the
  configuration) and its degree, the number of edges that touch it.
- **An edge** is directed. `link` is a Markdown link outside code from one
  page to another of the bundle, between any two pages (the table
  `page_link`); the other kinds are the path fields of a concept that
  resolve to a concept (`sources`, `resource`, `superseded_by`,
  `computation`, `executor`, `attester`, from the table `edge`). Between
  two pages there is at most one edge per kind and direction; a link of a
  page to itself is none.

# Colours by type

The types of the pages shown are sorted by the number of their pages, then
by name (`typeSlots()`). The first nine get the colours
`--color-okf-graph-1` to `-9`, all further types share `-10` ("Other
types"), a page without type gets `--color-okf-graph-none`. The tokens
stand in the shared style sheet and each has a contrast of at least 3:1 to
the canvas; an application may set its own.

# The drawing

`GraphCanvas` of `@okfmono/okf-react` draws with Sigma.js 4, Graphology and
the layout ForceAtlas2, loaded only in the browser and only when a graph is
drawn. The layout is computed once, from a spiral in the order of the
files, so the same graph always gives the same picture; nothing moves by
itself afterwards.

- The size of a node grows with the square root of its degree; labels
  show for larger nodes and when zoomed in, always for the node under the
  pointer and its neighbours.
- Hovering a node highlights it and its neighbours and dims the rest; a
  search field marks the nodes whose title contains the text and moves to
  the first; buttons zoom and fit. A click on a node or on its label opens its page; over both the pointer becomes a hand.
- With `prefers-reduced-motion` the camera jumps instead of gliding.
- The local graph dims nothing at rest, draws its page larger, shows every
  title up to 60 nodes, and can be laid over the whole window; Escape
  brings it back, and the page behind does not scroll meanwhile.

# For readers without a canvas

The canvas has `role="img"` and a name with the number of pages and links.
`GraphList` shows every page of the graph as a table with its type and its
links out and in; the server renders it, so without JavaScript it is the
whole graph. `GraphLegend` names each colour. Both are `<details>`, closed
at first. Without WebGL the drawing says that the browser cannot draw it,
and the list stays.

# What the application adds

- A page for the graph of a bundle: it calls `bundleGraph()` and renders
  `GraphView`, which brings the count, the drawing, the legend and the
  list, or a notice when the graph is truncated or empty.
- A route that answers the local graph as JSON. `readGraphRequest()` reads
  `page` and `depth`, or `index`, `log` and `orphans`, from its address
  (the older `files` stands for `index` and `log` where they are absent);
  `graphFor()` answers. The bundle comes from the route of the
  application.
- The panel `LocalGraph` on a reading page, with the address of that route
  as `src`; the panel adds `depth`. The bundle viewer shows it with
  `embedded` in the view "Graph" of the panel of the page, which mounts it
  only while that view is chosen.
