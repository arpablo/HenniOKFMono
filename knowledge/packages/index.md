# Packages

One page per package: what it is for, its modules with their exports, how
it behaves, and its tests. The order goes from the bottom of the
[Package graph](../structure/package-graph.md) upwards.

# Pages

* [@okfmono/okf](okf.md) - The reading core: front matter, timestamps, actors, the one resolver, the metadata model, trust and lifecycle, warning blocks, the outline, the bundle reader, findings.
* [@okfmono/okf-index](okf-index.md) - The SQLite index of read bundles, its configuration, reading it, the full-text search with facets, the views a reading page needs.
* [@okfmono/okf-knowledge-base](okf-knowledge-base.md) - The import of original bundles into one knowledge base bundle, the rewriting of links, reading through maps.
* [@okfmono/okf-react](okf-react.md) - React components for a page of a bundle: the Markdown renderer, warning blocks, trust display, contract card, head line, with labels in English and German.
