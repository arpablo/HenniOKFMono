---
type: Guide
title: Using the packages
description: The way of an application from a directory of bundles to a searched and rendered page, step by step, with the code of the test that runs this way.
tags: [usage, example, index, rendering]
generated: { by: claude-code/2.1.337, at: "2026-12-07T12:00:00Z" }
---

# The way in five steps

The test `tests/pipeline.test.tsx` goes this way; when it changes, this
page changes along.

1. **Configure the index.** `configureIndex()` of
   `@okfmono/okf-index/config` tells the index where its SQLite file lies
   and where the files of a bundle lie. Optionally it sets the addresses of
   pages, media and bundle pages; the defaults are `/read/<bundle>/<route>`,
   `/media/<bundle>/<file>` and `/bundles/<bundle>`
   (`@okfmono/okf/addresses`).
2. **Find and read bundles.** `findBundles(dir)` of `@okfmono/okf/bundle`
   lists the bundles of a directory: the directory itself when it has a
   root `index.md`, else its subdirectories. `readBundle(root, name)`
   reads one without an index and returns pages, media, outline, edges and
   findings.
3. **Build the index.** `buildIndex(locations, file)` of
   `@okfmono/okf-index/build` reads every bundle and writes the index in
   one go. An application builds into a temporary file and renames it into
   place; readers notice the new file by its inode.
4. **Search.** `search(q, filter, limit, offset, now)` of
   `@okfmono/okf-index/search` returns hits with excerpt, markers and
   facets, or `null` while there is no index.
5. **Render.** `readPageSource()` reads the file of a page,
   `bundleView()` of `@okfmono/okf-index/view` collects what the resolver
   needs, and `OkfMarkdown` of `@okfmono/okf-react/markdown` renders the
   body.

# The code

```tsx
configureIndex({
  indexFile: () => indexFile,
  bundleRoot: (b) => path.join(bundlesDir, ...b.location.split("/")),
});
const locations = findBundles(bundlesDir).map((b) => ({
  name: b.name,
  directory: b.name,
  root: b.root,
  source: "",
  location: b.name,
  commit: null,
  rank: 0,
}));
buildIndex(locations, indexFile);

const hits = search("revenue", { bundle: "okf-acme-retail" })!.hits;

const bundle = getBundle("okf-acme-retail")!;
const page = pageByRoute(bundle.slug, "metrics/revenue")!;
const source = readPageSource(bundle, page)!;
const view = bundleView(bundle);
const html = renderToStaticMarkup(
  <OkfMarkdown
    text={source.body}
    context={{
      file: page.file,
      files: view.files,
      page: (file, fragment) => pageHref(view, file, fragment),
      media: (file) => mediaView(view, file),
      citations: page.citations,
      sourceLabels: {},
      sanctionedLine: null,
      labels: okfEn.reading,
    }}
  />,
);
```

# Bundles from sources

In place of step 2 an application with several sources uses
`@okfmono/okf-sources`; `tests/sources.test.ts` goes this way.

```ts
const { sources, errors } = parseSourceList(fs.readFileSync(listFile, "utf8"));
const options = {
  storage: path.join(root, "sources"),
  base: root,
  token: (s: GitSource) => tokenFromEnvironment(s),
};
const loaded = await loadSources(sources, options);
configureIndex({ indexFile: () => indexFile, bundleRoot: bundleRootOf(sources, options) });
buildIndex(loaded.bundles, nextIndexFile, loaded.findings);
// rename nextIndexFile into place, then:
cleanUpStorage(options.storage, statesOf(loaded.results));
```

`errors` of the list become the finding `sources-file` of the
application. More in [Sources](../concepts/sources.md).

# What the application still has to do

The packages stop where an application begins. An application decides:

- where its list of sources lies, when it is read and the index rebuilt;
  `@okfmono/okf-sources` does the fetching and unpacking;
- the routes that answer the addresses of pages and media; the media route
  serves a file only when the index lists it (`getMedia()`), with the type
  of `mediaType()` of `@okfmono/okf/media`;
- the language of the UI: it passes `okfEn` or `okfDe` (or its own
  dictionary that contains their sections) as `t` to the components;
- the look beyond the components: it imports Tailwind CSS 4 and then
  `@okfmono/okf-react/styles.css`, and may give the tokens `okf` values of
  its own (see [@okfmono/okf-react](../packages/okf-react.md)); with
  [@okfmono/okf-styles](../packages/okf-styles.md) it adds the bundled
  fonts and the style variants the admin chooses;
- the graph: a page that renders `GraphView` with `bundleGraph()`, and a
  route that answers the local graph as JSON for `LocalGraph`
  ([The graph](../concepts/graph.md)); `ImageViewer` once in its layout;
- who may do what: with [@okfmono/okf-next](../packages/okf-next.md) an
  application in Next.js gets accounts with the roles user, admin and
  agent, comments and the MCP endpoint, and places the pages on its
  routes ([Accounts, comments and MCP](../concepts/accounts-and-mcp.md)).
