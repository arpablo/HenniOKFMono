# Packages

One page per package: what it is for, its modules with their exports, how
it behaves, and its tests. The order goes from the bottom of the
[Package graph](../structure/package-graph.md) upwards.

# Pages

* [@okfmono/okf](okf.md) - The reading core: front matter, timestamps, actors, the one resolver, the metadata model, trust and lifecycle, the outline, the bundle reader, findings.
* [@okfmono/okf-sources](okf-sources.md) - Where bundles come from: a directory, a zip file or a Git repository, each with one bundle or several; the list of sources, fetching, unpacking.
* [@okfmono/okf-index](okf-index.md) - The SQLite index of read bundles, its configuration, reading it, the full-text search with facets, the graph of a bundle or a page, the views a reading page needs.
* [@okfmono/okf-react](okf-react.md) - React components for a page of a bundle and the pages around it: the Markdown renderer, trust display, contract card, head line, findings, sources, navigation, "Linked from", search results, the graph of a bundle or a page, the image viewer; a shared style sheet for Tailwind CSS 4; labels in English and German.
