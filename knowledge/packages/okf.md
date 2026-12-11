---
type: Package
title: "@okfmono/okf"
description: The reading core of OKF v0.3 in pure Node; what every module of packages/okf/src does, its main exports, and the guarantees it keeps.
tags: [package, okf, reading, resolver, metadata, trust, findings]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What it is for

`@okfmono/okf` reads a bundle from the file system and turns it into data:
pages with their kind and normalized front matter, media, the outline, the
edges between concepts, and findings. It never
writes a file of a bundle and never throws for a faulty bundle. Everything
except `bundle.ts` and `image-size.ts` is pure and runs in a browser too.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `front-matter` | the strict split (the block exists only if the first line is exactly `---` and ends at the next such line) and the parse with YAML 1.2, core schema, with limits | `splitFrontMatter()`, `parseFrontMatter()`, `FRONT_MATTER_LIMITS` |
| `timestamp` | RFC 3339 timestamps, quoted or YAML-native; a date alone is 00:00 UTC | `parseTimestamp()`, `rawText()`, `Timestamp` |
| `actor` | the actor convention: `<producer>/<version>` or `<scheme>:<id>` (`human:`, `team:`, `process:`, others non-human) | `parseActor()`, `Actor` |
| `resolve` | the one resolver for links, images and path fields; schemes, root-relative and relative paths, outside the root, hidden paths, the fallback of 0.2 | `resolve()`, `decideLink()`, `toPathField()`, `BundleFiles`, `LINK_SCHEMES` |
| `metadata` | the metadata model: the standard keys of a concept and of the root `index.md`, absent values, one item as a list, vocabularies, licenses as SPDX or path, versions | `normalizeConcept()`, `normalizeBundle()`, `ConceptMetadata`, `BundleMetadata`, `STATUS_VALUES`, `KNOWN_VERSIONS`, `isSpdx()` |
| `trust` | computed at read time: the trust tier from current verification events, staleness from `stale_after`, lifecycle, attestability of an Attested Computation, following replacements | `computeTrust()`, `computeStaleness()`, `computeLifecycle()`, `computeAttestability()`, `pageTrust()`, `followReplacement()`, `TRUST_TIERS` |
| `markdown` | parsing a body with GFM; the facts the index needs (links, images, footnotes, headings, fenced blocks); the visible text; the ID of a heading and the sections of a body, each from a heading of the top level to the next of its level or above | `parseBody()`, `bodyFacts()`, `visibleText()`, `bodyWithoutTitle()`, `headingId()`, `sections()`, `Section` |
| `outline` | the outline of a bundle from its directory tree and the order of the links in each `index.md` | `buildOutline()`, `OutlineNode` |
| `bundle` | reading a whole bundle, with its maps (`ReadBundle.maps`), its hazards (`ReadBundle.hazards`) and its embeds (`ReadBundle.embeds`). An embed is an edge of the kind `link` and one of the kind `embed`. `ReadOptions.readers` takes the readers of extensions that live in another package, such as `scpReader` of [@okfmono/okf-scp](okf-scp.md). Each runs while its extension is on and gets the set of extensions that are on, and `ReadBundle.parts` keeps what it gave under the id of the extension; finding bundles in a directory; addresses of pages | `readBundle()`, `ReadOptions`, `BundleReader`, `ReaderPage`, `findBundles()`, `subBundles()`, `listFiles()`, `realFile()`, `pageIdOf()`, `routeOf()`, `fingerprintOf()`, `ReadBundle`, `BundlePage`, `BUNDLE_LIMITS` |
| `extension-types` | the types the extensions of a viewer know: a concept whose `type` is `OKF-Map`, `OKF-Skill`, `OKF-Plugin` or `OKF-Hazard`, compared without regard to case, is a map, a skill, a plugin or a hazard. No profile is needed | `EXTENSION_TYPES`, `ExtensionType`, `extensionType()` |
| `extensions` | the register of the extensions `maps`, `skills`, `hazards`, `embeds` and `scp`, each with the types it knows, the key it reads and the start of its finding codes. An application passes the set that is on to `readBundle()`. While `scp` is off the reader of the profile does not run, while `maps` is off it reads no map, while `hazards` is off it reads no hazard, and while `embeds` is off it reads no embed. Without a set every extension is on | `EXTENSION_IDS`, `ExtensionId`, `Extension`, `EXTENSIONS`, `ExtensionSet`, `ALL_EXTENSIONS`, `isExtensionId()`, `extensionSet()`, `extensionList()`, `extensionOfType()`, `activeType()` |
| `maps` | the maps of a bundle (`ReadBundle.maps`): every concept of the type `OKF-Map`, with its structure from the first list of its body as nested entries. A map without a list, an entry without a link and maps that link each other in a cycle become findings `map-...` | `readMaps()`, `BundleMap`, `MapEntry`, `MapPageInput` |
| `hazards` | the hazards of a bundle (`ReadBundle.hazards`): every concept of the type `OKF-Hazard` with the block `x-okf-hazard` of its front matter, its level (`danger`, `warning`, `caution`, `notice`), sign, symbol and standard. A hazard without a readable level is `hazard-level`, a sign or symbol that names no file is `hazard-image`, a block that is no mapping or holds an unknown key is `hazard-block`. It also reads a fenced block of the language `warning` in a body, fields up to the first empty line and then the message | `HAZARD_KEY`, `HAZARD_LEVELS`, `HazardLevel`, `isHazardLevel()`, `hazardLevel()`, `hazardRank()`, `readHazards()`, `BundleHazard`, `HazardPageInput`, `WARNING_BLOCK`, `readWarningBlock()`, `WarningBlock` |
| `embeds` | the embeds of a bundle (`ReadBundle.embeds`): a link with the title `embed` that stands alone in its paragraph and leads to a concept of the bundle, with a fragment to one section of it. A link with the title in running text is `embed-inline`, a target that is no concept `embed-target`, a section that is not there `embed-section`, pages that embed each other in a circle `embed-cycle`, and a chain of more than `EMBED_DEPTH` (3) embeds `embed-depth`. In each case the link stays a link. It also gives the text an embed sets in, the rule whether a reader that stands in a chain of pages may set a target in, and the body of a page with its embeds set in between comments that name their file | `EMBED_TITLE`, `EMBED_DEPTH`, `isEmbedTitle()`, `bodyEmbeds()`, `readEmbeds()`, `embedText()`, `mayEmbed()`, `resolvedBody()`, `headingDepthAt()`, `topHeadingDepth()`, `Embed`, `BundleEmbed`, `EmbedProblem`, `EmbedSource`, `EmbedPageInput` |
| `cycles` | the cycles of a directed graph, each once, for relations, maps and embeds | `cycles()` |
| `yaml-text` | the front matter as text: setting keys and appending a `verified` event without touching another line | `topLevelSegments()`, `setKeys()`, `appendVerified()` |
| `findings` | the finding codes with severity and rule; conformance | `FINDING_CODES`, `severityOf()`, `conformance()`, `countBySeverity()`, `compareFindings()`, `Finding` |
| `addresses` | the default addresses of a reading application | `readHref()`, `mediaHref()`, `bundleHref()`, `decodeSegments()` |
| `slug` | the slug rule for bundles and names | `slugify()`, `isSlug()`, `SLUG` |
| `media` | which files may be served, with which type | `mediaType()`, `isImage()`, `isText()`, `MEDIA_TYPES` |
| `image-size` | width and height from the header of PNG, GIF, JPEG, WebP, SVG | `imageSize()` |

# How it behaves

- **Kinds of files.** `index.md` is kind `index`, `log.md` kind `log`, a
  Markdown file with front matter and a non-empty `type` kind `concept`,
  any other Markdown file kind `other` (finding `not-a-concept`). Any
  other file is an asset.
- **Addresses.** A page's route is its path without `.md`; a folder
  stands for its `index.md`. `pageIdOf()` gives the identifier of a page
  from its path.
- **Safety.** Nothing outside the bundle root is read; symbolic links that
  leave the root are skipped; names that start with a dot are not part of a
  bundle (`path-hidden`).
- **Limits.** `BUNDLE_LIMITS`: a Markdown file over 2 MB is not read, and
  at most 5000 Markdown files of a bundle are; beyond that the finding
  `bundle-size`.
- **Older versions.** For `okf_version` 0.2 and earlier, bare path fields
  fall back to the root and `timestamp` stands in for a missing
  `generated` (findings `path-fallback`, `legacy-key`).

The full list of rules is [OKF v0.3 consumer rules](../reference/consumer-rules.md),
the codes are in [Finding codes](../reference/findings.md), the ideas in
[OKF as the packages read it](../concepts/okf-format.md) and
[Trust and lifecycle](../concepts/trust-and-lifecycle.md).

# Tests

`packages/okf/test/`: `okf-syntax` (front matter, timestamps, actors),
`okf-resolve` (the resolver), `okf-metadata` (the metadata model),
`okf-bundle` (reading a bundle, the outline),
`okf-examples` (the fixtures, and the upstream bundles when
`OKF_TEST_BUNDLES` names a directory with them), `findings`.
