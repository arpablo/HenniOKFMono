---
type: Reference
title: Tags and graph
description: "The components that show a bundle from above. The tag cloud and the cloud of the types, the pages of a tag, and the graph of a bundle or of one page with its legend and list."
tags: [components, tags, graph, reference]
generated: { by: claude-code/2.1.358, at: "2026-12-29T16:30:00Z" }
---

# Tags and types

All four come from `tags.tsx` and render on the server.

| Component | What it shows | Props |
| --- | --- | --- |
| `TagCloud` | the tags of a bundle or of all bundles. The font of a tag grows in five steps with the number of its pages. | `tags` from `tagCloud()`, `href`, `t` |
| `TypeCloud` | the types of the concepts as a cloud. A type leads to its concepts. | `types` from `typeCounts()`, `href`, `t` |
| `TaggedPages` | the pages of a tag or of a type, each with its bundle, type and markers | `pages`, `tag`, `label`, `bundleHref`, `typeHref`, `t` |
| `PageTags` | the type and the tags of one page as chips ([Reading a page](reading.md)) | `tags`, `href`, `type`, `hint`, `t` |

With `bundleHref` and `typeHref`, the bundle and the type of a page in
`TaggedPages` are links. The clouds show the description of a
[definition](../packages/okf-index.md) as a hint and its other names beside
the name, outside the link. `PageTags` shows the text that `hint` gives for a
name.

# The graph

The graph is drawn with Sigma.js and Graphology. ForceAtlas2 computes the
layout once from a fixed start, so the same graph always gives the same
picture. The libraries load only in the browser, only when a graph is
drawn. The colours of the types come from the tokens
`--color-okf-graph-1` to `--color-okf-graph-10` and
`--color-okf-graph-none`. A click on a node opens its page.

| Component | Module | What it shows | Main props |
| --- | --- | --- | --- |
| `GraphView` | `graph-view.tsx` | the graph of a bundle as a page shows it, with the count, the drawing, the legend and the list. Too many pages or none give a notice instead. | `data` from `bundleGraph()`, `height`, `fill`, `t` |
| `GraphCanvas` | `graph-canvas.tsx`, client | the drawing alone | `data`, `focus`, `height`, `local`, `fill`, `t` |
| `GraphLegend` | `graph-parts.tsx` | the colours by type, the shared last colour with its types | `types`, `fold`, `t` |
| `GraphList` | `graph-parts.tsx` | every page of the graph with its type and its links out and in. It stands open where no drawing is possible. | `data`, `open`, `query`, `onOpenChange`, `t` |
| `LocalGraph` | `local-graph.tsx`, client | the local graph of a page in a closed panel. Opening it loads the graph from `src`, and a switch widens it from one step to two. | `src`, `fill`, `pageId`, `t` |

`LocalGraph` adds the parameter `depth` with `1` or `2` to `src`. With
`fill` it stands without the panel and loads at once. Up to `LABELS_ALL`
(60) nodes, a local graph shows every title at once.

With `fill`, `GraphView`, `GraphCanvas` and `LocalGraph` take the height
their parent leaves them. The parent is a flex column with a height of its
own, such as the class `okf-graph-stage`, which fills the window below the
header. The drawing follows every change of its size, and the list takes
its place on demand. That is how the viewer shows a graph beside the
contents ([`PageGraphStage`](viewer-components.md)).

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## `TagCloud`

![TagCloud in the style variant OKF](../images/components/tag-cloud.png)

![TagCloud in the style variant Playground](../images/components/tag-cloud-playground.png)

## `TypeCloud`

![TypeCloud in the style variant OKF](../images/components/type-cloud.png)

![TypeCloud in the style variant Playground](../images/components/type-cloud-playground.png)

## `TaggedPages`

![TaggedPages in the style variant OKF](../images/components/tagged-pages.png)

![TaggedPages in the style variant Playground](../images/components/tagged-pages-playground.png)

## `GraphView`

![GraphView in the style variant OKF](../images/components/graph-view.png)

![GraphView in the style variant Playground](../images/components/graph-view-playground.png)

## `GraphLegend`

![GraphLegend in the style variant OKF](../images/components/graph-legend.png)

![GraphLegend in the style variant Playground](../images/components/graph-legend-playground.png)

## `GraphList`

![GraphList in the style variant OKF](../images/components/graph-list.png)

![GraphList in the style variant Playground](../images/components/graph-list-playground.png)

## `LocalGraph`

![LocalGraph in the style variant OKF](../images/components/local-graph.png)

![LocalGraph in the style variant Playground](../images/components/local-graph-playground.png)

`GraphCanvas` is the drawing inside the graph view. `PageTags` is shown on [Reading a page](reading.md).
