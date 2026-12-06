---
type: Package
title: "@okfmono/okf-knowledge-base"
description: The import of original bundles into one knowledge base bundle with identity and origin per page, the rewriting of links, and reading the knowledge base bundle through its maps.
tags: [package, knowledge-base, import, maps, identity]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# What it is for

Several original bundles often hold the same page. `@okfmono/okf-knowledge-base`
imports them into one **knowledge base bundle**, in which every page
exists once, sorted into the folder of its type, with an identifier of its
own and a record of where it came from. The originals stay unchanged. Each
original becomes a **map**: a page of type `Map` that lists its pages in
their order, so that the knowledge base bundle can be read the way each
original was. The idea in full is in
[The knowledge base bundle](../concepts/knowledge-base-bundle.md).

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `import` | the import of one original into a knowledge base bundle, on two directories; the keys, folders and findings of the import | `importInto()`, `ImportOptions`, `ImportResult`, `ImportCounts`, `ImportFinding`, `IMPORT_FINDINGS`, `MappedType`, `Origin`, `ID_KEY`, `ORIGIN_KEY`, `LANG_KEY`, `MAP_TYPE`, `MAP_FOLDER`, `INTRODUCTION_TYPE`, `INTRODUCTION_FOLDER`, `IMAGE_FOLDER`, `FILE_FOLDER`, `textFingerprint()`, `withOrigins()`, `introductionOf()` |
| `links` | the targets of links, images and reference definitions of a body, the images of warning blocks and the path fields of the front matter, changed in place; every other character stays | `rewriteLinks()`, `rewriteWarningImages()`, `rewritePathFields()`, `pathFields()` |
| `maps` | the maps as navigation, read from the index: the map of a page, the table of contents under a map, the variants of a page | `readMaps()`, `mapFor()`, `mapsWith()`, `hrefUnder()`, `withMap()`, `variantsOf()`, `mapToc()`, `ioOf()`, `isMap()`, `KnowledgeMap`, `MapNode` |
| `param` | the name of the address parameter that carries the map (`map`), in a file of its own because a browser reads it too | `MAP_PARAM` |

# Using the import

```ts
const result = importInto(knowledgeBaseDir, originalDir, {
  slug: "fina-s1",                       // names the origin and the map
  mapType: (t) => ({ folder: t.toLowerCase(), name: t }), // null: keeps its own type
  license: undefined,                    // a string sets it, null removes it
});
if (result.state === "done") {
  result.counts; // added, joined, same, changed, skipped
  result.map;    // the file of the map of this original
} else {
  result.licenses; // "blocked": the licenses differ and none was chosen
}
result.findings; // ImportFinding[]
```

`importInto()` works on the directory it is given. An application that
wants an import to be all or nothing copies the knowledge base bundle
first, imports into the copy and swaps the directories when the result
allows it; then it rebuilds the index. `mapType` is where an application
plugs in its own library of types; for a type it answers `null`, the page
keeps its own type in a folder named after it, with the finding
`type-not-assigned`. A page without any `type` is left out
(`page-without-type`). Differing licenses are the only thing that stops an
import: then nothing is written until `license` is given.

# Using the maps

After the index holds the knowledge base bundle: `readMaps(bundleView(b))`
gives every map with its order and the trail of sections per page.
`mapFor(maps, page, name)` gives the map a page is read under when the
address names one that holds the page, else null; there is no default.
`hrefUnder()` and `withMap()` put `?map=<name>` on an address;
`mapToc()` builds the table of contents of a map in the shape of
`tableOfContents()` of `@okfmono/okf-index/view`.

# Tests

`packages/okf-knowledge-base/test/`: `knowledge-base-import` (pages,
identity, origin, map, introduction, joining, name collision, importing
again, one file per target, findings, license, the original unchanged) and
`knowledge-base-maps` (two originals imported, the index built, the maps,
the map of a page, the table of contents under a map, one search hit per
information object).
