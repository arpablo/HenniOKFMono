# Inventory

Every module and test file and what it holds. Read to find a function or
before building something that may exist already. Update after every
change of a module. The explanation is in `knowledge/packages/`.

State: 2026-12-06.

## `@okfmono/okf`

| Module | What | Exports |
| --- | --- | --- |
| `actor.ts` | the actor convention | `ActorForm`, `Actor`, `parseActor` |
| `addresses.ts` | the default addresses of a reading application | `bundleHref`, `readHref`, `mediaHref`, `decodeSegments` |
| `bundle.ts` | reading a bundle, finding bundles, addresses of pages | `BUNDLE_LIMITS`, `PageKind`, `pageIdOf`, `fingerprintOf`, `routeOf`, `linkRoute`, `linkCandidates`, `realFile`, `FileList`, `listFiles`, `Citation`, `BundlePage`, `MediaEntry`, `Edge`, `BundleLink`, `ReadBundle`, `readBundle`, `findBundles` |
| `findings.ts` | finding codes with severity and rule; conformance | `SEVERITIES`, `Severity`, `FINDING_CODES`, `FindingCode`, `isFindingCode`, `severityOf`, `CONFORMANCE_CODES`, `Finding`, `LocalFinding`, `countBySeverity`, `conformance`, `compareFindings` |
| `front-matter.ts` | strict split, YAML 1.2 core schema, limits | `FRONT_MATTER_LIMITS`, `Split`, `splitFrontMatter`, `FrontMatter`, `parseFrontMatter` |
| `image-size.ts` | width and height from the header of PNG, GIF, JPEG, WebP, SVG | `Size`, `imageSize` |
| `markdown.ts` | parsing a body; the facts of a body; the visible text | `parseBody`, `Located`, `FencedBlock`, `BodyFacts`, `bodyFacts`, `bodyWithoutTitle`, `visibleText` |
| `media.ts` | the types of served files | `MEDIA_TYPES`, `TEXT_NAMES`, `IMAGE_EXTENSIONS`, `extension`, `mediaType`, `isImage`, `isText` |
| `metadata.ts` | the metadata model of concepts and bundles | `STANDARD_KEYS`, `LEGACY_KEY`, `ROOT_KEYS`, `STATUS_VALUES`, `EffectiveStatus`, `ATTESTED_COMPUTATION`, `UsageWindow`, `SourceEntry`, `Generated`, `VerifiedEvent`, `Parameter`, `Contract`, `ConceptMetadata`, `NormalizeContext`, `isAbsent`, `readString`, `normalizeTag`, `normalizeConcept`, `KNOWN_VERSIONS`, `LEGACY_VERSIONS`, `License`, `BundleMetadata`, `isSpdx`, `readVersion`, `normalizeBundle` |
| `outline.ts` | the outline | `OutlineNode`, `buildOutline` |
| `resolve.ts` | the one resolver | `BundleFiles`, `INDEX_FILE`, `LOG_FILE`, `LINK_SCHEMES`, `BUNDLE_SCHEME`, `Resolved`, `dirOf`, `isHiddenPath`, `parseBundleLink`, `resolve`, `PathField`, `toPathField`, `LinkDecision`, `decideLink` |
| `slug.ts` | the slug rule | `SLUG`, `SLUG_LENGTH`, `slugify`, `isSlug` |
| `timestamp.ts` | RFC 3339 timestamps | `Timestamp`, `rawText`, `parseTimestamp` |
| `trust.ts` | trust, staleness, lifecycle, attestability, replacements; computed at read time | `TRUST_TIERS`, `TrustTier`, `TrustInput`, `HistoryEntry`, `Trust`, `computeTrust`, `showsTierBadge`, `Staleness`, `computeStaleness`, `isFresh`, `Lifecycle`, `computeLifecycle`, `Attestability`, `computeAttestability`, `REPLACEMENT_STEPS`, `followReplacement`, `pageTrust` |
| `warning-block.ts` | the warning block | `WARNING_INFO`, `WARNING_LEVELS`, `WarningLevel`, `WARNING_STANDARDS`, `WarningStandard`, `WARNING_LIMITS`, `WARNING_FIELDS`, `WarningPart`, `Warning`, `WarningResult`, `parseWarning`, `warningText`, `warningImages`, `markEmbeddedWarnings` |
| `yaml-text.ts` | front matter as text: setting keys, appending a verified event | `Segment`, `topLevelSegments`, `AppendedEvent`, `verifiedList`, `sameValue`, `AppendFailed`, `appendVerified`, `KeyValue`, `setKeys` |

## `@okfmono/okf-index`

| Module | What | Exports |
| --- | --- | --- |
| `build.ts` | building the index | `BundleLocation`, `Counts`, `assignSlugs`, `buildIndex` |
| `config.ts` | the configuration of the index and the addresses | `IndexConfig`, `configureIndex`, `indexConfig`, `pageHrefOf`, `mediaHrefOf`, `bundleHrefOf`, `clearIndexConfig` |
| `read.ts` | the connection and every query | `closeIndex`, `openIndex`, `indexCommit`, `BundleRow`, `listBundles`, `getBundle`, `bundleRoot`, `PageRow`, `pageRow`, `conceptFields`, `listPages`, `getPage`, `pageByRoute`, `pageByFile`, `PageSource`, `readPageSource`, `NodeRow`, `outline`, `TreeNode`, `outlineTree`, `sequence`, `trail`, `EdgeRow`, `edgesFrom`, `edgesTo`, `MediaRow`, `getMedia`, `listMedia`, `listFindings`, `staleFindings` |
| `schema.ts` | the tables and the FTS5 table | `SCHEMA_VERSION`, `SCHEMA`, `SEARCH_SEPARATOR` |
| `search.ts` | the full-text search with facets | `Segment`, `MIN_LENGTH`, `MAX_LENGTH`, `PAGE_SIZE`, `API_LIMIT`, `SUGGESTIONS`, `OPEN`, `CLOSE`, `STATUS_VALUES`, `STALE_VALUES`, `StaleValue`, `ftsQuery`, `segments`, `Markers`, `NO_MARKERS`, `PageFacts`, `pageFacts`, `markersOf`, `replacementOf`, `SearchFilter`, `hasFacet`, `Hit`, `FacetCount`, `SearchResult`, `search`, `locationOf`, `Suggestion`, `suggestions`, `readFilter` |
| `view.ts` | what a reading page needs: files, addresses, start page, table of contents | `TocEntryView`, `TocGroupView`, `TocSectionView`, `MediaView`, `BundleView`, `bundleView`, `pageHref`, `mediaView`, `bundleLinkHref`, `startHref`, `tableOfContents` |

## `@okfmono/okf-knowledge-base`

| Module | What | Exports |
| --- | --- | --- |
| `import.ts` | the import of an original into a knowledge base bundle | `ID_KEY`, `ORIGIN_KEY`, `LANG_KEY`, `MAP_TYPE`, `MAP_FOLDER`, `INTRODUCTION_TYPE`, `INTRODUCTION_FOLDER`, `IMAGE_FOLDER`, `FILE_FOLDER`, `KNOWLEDGE_BASE_TITLE`, `IMPORT_FINDINGS`, `ImportFindingCode`, `ImportFinding`, `Origin`, `MappedType`, `ImportOptions`, `ImportCounts`, `ImportResult`, `textFingerprint`, `withOrigins`, `introductionOf`, `importInto` |
| `links.ts` | rewriting the targets of links, images and path fields in place | `rewriteLinks`, `rewriteWarningImages`, `rewritePathFields`, `pathFields` |
| `maps.ts` | the maps as navigation | `MapNode`, `KnowledgeMap`, `ioOf`, `isMap`, `readMaps`, `withMap`, `hrefUnder`, `mapFor`, `mapsWith`, `variantsOf`, `mapToc` |
| `param.ts` | the address parameter of the map | `MAP_PARAM` |

## `@okfmono/okf-react`

| Module | What | Exports |
| --- | --- | --- |
| `contract-card.tsx` | the card of an Attested Computation | `ContractCard` |
| `fill.tsx` | placeholders filled with React nodes | `fill` |
| `front-matter.tsx` | the raw front matter | `AllFrontMatter` |
| `head-line.tsx` | the head line of a page | `HeadLinePage`, `HeadLine` |
| `i18n.ts` | languages, Intl tags, format() | `LOCALES`, `Locale`, `DEFAULT_LOCALE`, `INTL_LOCALE`, `isLocale`, `toLocale`, `format` |
| `icons.tsx` | line icons | `PersonIcon`, `GroupIcon`, `GearIcon`, `ToolIcon`, `ReviewedIcon`, `ConfirmedIcon`, `UnverifiedIcon`, `ClockIcon`, `ArchiveIcon`, `DraftIcon` |
| `labels-de.ts` | the German labels | `okfDe` |
| `labels-en.ts` | the English labels and their type | `okfEn`, `OkfLabels` |
| `markdown.tsx` | the renderer of a body | `RenderContext`, `RenderLabels`, `headingId`, `placeId`, `OkfMarkdown` |
| `markers.tsx` | compact markers and their words | `CompactMarkers`, `outlineSuffix` |
| `media-view.ts` | the shape of a file to embed or link | `MediaView` |
| `path-field.tsx` | a path field as link or text | `Lookup`, `PathFieldView` |
| `tier-badge.tsx` | the badge of a tier (client) | `TierIcon`, `TierBadge` |
| `time.tsx` | an instant in UTC | `formatInstant`, `Instant` |
| `trust.tsx` | badges, banners, notices, sources and provenance panels | `PROVENANCE_ID`, `SOURCES_ID`, `ActorView`, `Badges`, `DeprecatedBanner`, `StaleNotice`, `SourceCredibility`, `SourcesPanel`, `ProvenancePanel` |
| `warning.tsx` | a warning block | `WarningImage`, `warningFromPre`, `WarningBlock` |

## Tests

| File | What |
| --- | --- |
| `packages/okf-index/test/okf-trust.test.ts` | tiers, staleness, replacements on the index of the fixtures |
| `packages/okf-index/test/search.test.ts` | the search |
| `packages/okf-knowledge-base/test/knowledge-base-import.test.ts` | the import |
| `packages/okf-knowledge-base/test/knowledge-base-maps.test.ts` | maps, the table of contents under a map, one hit per information object |
| `packages/okf-react/test/labels.test.ts` | the labels |
| `packages/okf-react/test/reading.test.tsx` | the components |
| `packages/okf/test/findings.test.ts` | codes, severities, conformance |
| `packages/okf/test/okf-bundle.test.ts` | reading a bundle, the outline, warning blocks |
| `packages/okf/test/okf-examples.test.ts` | the fixtures and, with `OKF_TEST_BUNDLES`, the upstream bundles |
| `packages/okf/test/okf-metadata.test.ts` | the metadata model |
| `packages/okf/test/okf-resolve.test.ts` | the resolver |
| `packages/okf/test/okf-syntax.test.ts` | front matter, timestamps, actors |
| `tests/knowledge.test.ts` | the bundle `knowledge/` |
| `tests/pipeline.test.tsx` | from a directory of bundles to a rendered page |

`test-support/helpers.ts`: `tempDir`, `cleanUp`, `CASE_SENSITIVE`, `writeFiles`, `makeBundle`, `FIXTURES`, `upstreamBundles`, `setIndex`.

## Frame

`package.json` (workspaces, scripts), `package-lock.json`, `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.nvmrc`, `.gitignore`, `.github/workflows/check.yml`, `LICENSE`, `NOTICE`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `apps/README.md`, `knowledge/` (25 files).
