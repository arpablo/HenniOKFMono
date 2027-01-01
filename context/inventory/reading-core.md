# Inventory: the reading core, the sources and the index

## `@okfmono/okf`

| Module | What | Exports |
| --- | --- | --- |
| `actor.ts` | the actor convention | `ActorForm`, `Actor`, `parseActor` |
| `addresses.ts` | the default addresses of a reading application | `bundleHref`, `readHref`, `mediaHref`, `decodeSegments` |
| `bundle.ts` | reading a bundle, finding bundles, addresses of pages | `BUNDLE_LIMITS`, `PageKind`, `pageIdOf`, `fingerprintOf`, `routeOf`, `realFile`, `FileList`, `listFiles`, `bundleDigest`, `readMedia`, `subBundles`, `Citation`, `BundlePage`, `MediaEntry`, `Edge`, `ReadBundle`, `readBundle`, `findBundles` |
| `check-version.ts` | against which version of OKF a bundle is checked, and its findings under that version | `CHECKS`, `Check`, `CheckedVersion`, `checkedVersion`, `findingsUnder` |
| `coverage.ts` | how many concepts of a bundle are described, reviewed and sourced, and what the others lack | `COVERAGE_PARTS`, `CoveragePart`, `COVERAGE_GAPS`, `CoverageGap`, `CoverageConcept`, `CoverageOfPart`, `Coverage`, `coverageGaps`, `coverageOf`, `percentOf` |
| `older-versions.ts` | what a reader of OKF 0.1 or 0.2 would find in a bundle, from its front matter and its findings | `OLDER_VERSIONS`, `OLDER_CODES`, `OlderNote`, `OlderPage`, `olderVersionsFor`, `olderNotes` |
| `rules.ts` | the register of the rules behind the findings, their labels and the versions of OKF that have them | `RULE_MODULES`, `RuleCode`, `rulesByCode`, `RULES`, `ruleLabels`, `codeUnder` |
| `rules/module.ts` | what a rule and a module of rules are | `SEVERITIES`, `Severity`, `Rule`, `RULE_TIMES`, `RuleTime`, `RuleModule` |
| `rules/*.ts` | the rules, a module per topic | `pagesRules`, `valuesRules`, `linksRules` and so on |
| `checks.ts` | the checks of a bundle that was read, in their order | `BUNDLE_CHECKS` |
| `checks/module.ts` | what a check gets, reports and gives back; running the checks | `CheckedPage`, `BundleView`, `CodesOf`, `Report`, `CheckModule`, `checkModule`, `reportAll`, `runChecks` |
| `checks/*.ts` | the checks, one per module of rules with `at: "bundle"` | `links`, `logFiles`, `maps` and so on |
| `findings.ts` | finding codes with severity and rule, from the register; conformance | `SEVERITIES`, `Severity`, `FINDING_CODES`, `FindingCode`, `isFindingCode`, `severityOf`, `CONFORMANCE_CODES`, `Finding`, `LocalFinding`, `countBySeverity`, `conformance`, `compareFindings` |
| `front-matter.ts` | strict split, YAML 1.2 core schema, limits | `FRONT_MATTER_LIMITS`, `Split`, `splitFrontMatter`, `FrontMatter`, `parseFrontMatter` |
| `image-size.ts` | width and height from the header of PNG, GIF, JPEG, WebP, SVG | `Size`, `imageSize` |
| `markdown.ts` | parsing a body; the facts of a body; the visible text | `parseBody`, `Located`, `BodyImage`, `FencedBlock`, `BodyFacts`, `bodyFacts`, `bodyWithoutTitle`, `visibleText` |
| `media.ts` | the types of served files | `MEDIA_TYPES`, `TEXT_NAMES`, `IMAGE_EXTENSIONS`, `extension`, `mediaType`, `isImage`, `isText` |
| `metadata.ts` | the metadata model of concepts and bundles | `STANDARD_KEYS`, `LEGACY_KEY`, `ROOT_KEYS`, `STATUS_VALUES`, `EffectiveStatus`, `ATTESTED_COMPUTATION`, `UsageWindow`, `SourceEntry`, `Generated`, `VerifiedEvent`, `Parameter`, `Contract`, `ConceptMetadata`, `NormalizeContext`, `isAbsent`, `readString`, `normalizeTag`, `normalizeConcept`, `KNOWN_VERSIONS`, `LEGACY_VERSIONS`, `License`, `BundleMetadata`, `isSpdx`, `readVersion`, `normalizeBundle` |
| `outline.ts` | the outline | `OutlineNode`, `buildOutline` |
| `extension-types.ts` | the types `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and `OKF-Hazard` | `EXTENSION_TYPES`, `ExtensionType`, `extensionType` |
| `extensions.ts` | the register of the extensions and the set that is on | `EXTENSION_IDS`, `ExtensionId`, `Extension`, `EXTENSIONS`, `ExtensionSet`, `ALL_EXTENSIONS`, `isExtensionId`, `extensionSet`, `extensionList`, `extensionOfType`, `activeType` |
| `maps.ts` | the maps of a bundle, concepts of the type `OKF-Map` | `MapEntry`, `BundleMap`, `MapPageInput`, `readMaps`, `readListing` |
| `embeds.ts` | the embeds of a bundle, links with the title `embed` alone in their paragraph, the text an embed sets in and the body with its embeds set in | `EMBED_TITLE`, `EMBED_DEPTH`, `isEmbedTitle`, `bodyEmbeds`, `readEmbeds`, `embedText`, `mayEmbed`, `resolvedBody`, `headingDepthAt`, `topHeadingDepth`, `Embed`, `BrokenEmbed`, `BundleEmbed` |
| `rule-pages.ts` | the rules a bundle states itself: reading the block, whom it concerns, what is missing | `RULE_KEY`, `RuleCondition`, `RuleBlock`, `readRule`, `checkRulePages`, `RuledPage`, `NameOf`, `fieldEntries`, `ruleConcerns`, `unmetConditions` |
| `vocabulary.ts` | the definitions of types and tags of a bundle, their aliases and findings | `ALIASES_KEY`, `TERM_KINDS`, `TermKind`, `definedKind`, `termKey`, `readAliases`, `checkDefinitions` |
| `hazards.ts` | the hazards of a bundle, concepts of the type `OKF-Hazard`, and the block `warning` of a body | `HAZARD_KEY`, `HAZARD_LEVELS`, `HazardLevel`, `isHazardLevel`, `hazardLevel`, `hazardRank`, `BundleHazard`, `HazardPageInput`, `readHazards`, `WARNING_BLOCK`, `WarningBlock`, `readWarningBlock` |
| `cycles.ts` | the cycles of a directed graph | `cycles` |
| `resolve.ts` | the one resolver | `BundleFiles`, `INDEX_FILE`, `LOG_FILE`, `LINK_SCHEMES`, `Resolved`, `dirOf`, `isHiddenPath`, `resolve`, `PathField`, `toPathField`, `LinkDecision`, `decideLink` |
| `slug.ts` | the slug rule | `SLUG`, `SLUG_LENGTH`, `slugify`, `isSlug` |
| `timestamp.ts` | RFC 3339 timestamps | `Timestamp`, `rawText`, `parseTimestamp` |
| `trust.ts` | trust, staleness, lifecycle, attestability, replacements; computed at read time | `TRUST_TIERS`, `TrustTier`, `TrustInput`, `HistoryEntry`, `Trust`, `computeTrust`, `sourceChangedSince`, `showsTierBadge`, `Staleness`, `computeStaleness`, `isFresh`, `Lifecycle`, `computeLifecycle`, `Attestability`, `computeAttestability`, `REPLACEMENT_STEPS`, `followReplacement`, `pageTrust` |
| `yaml-text.ts` | front matter as text: setting keys, appending a verified event | `Segment`, `topLevelSegments`, `AppendedEvent`, `verifiedList`, `sameValue`, `AppendFailed`, `appendVerified`, `KeyValue`, `setKeys` |
| `zip-writer.ts` | a zip file from texts or bytes, stored, sorted, without a clock | `ZipFiles`, `ZipRejected`, `isZipPath`, `zipFiles` |

## `@okfmono/okf-scp`

| Module | What | Exports |
| --- | --- | --- |
| `scp.ts` | the OKF Structured Concept Profile, draft 0.2 | `SCP_KEY`, `SCP_VERSIONS`, `RELATION_TYPES`, `RelationType`, `ScpRef`, `ScpRelation`, `ScpConcept`, `ScpProfile`, `ScpPageInput`, `isUrn`, `urnKey`, `canonicalLang`, `conceptText`, `readProfile`, `scpModule`, `profileOf` |

## `@okfmono/okf-sources`

| Module | What | Exports |
| --- | --- | --- |
| `contract.ts` | what every kind of source does alike: the reader and what it delivers | `SourceOptions`, `DeliveredBundle`, `Delivery`, `SourceReader`, `FetchError`, `storageOf`, `bundlesAt` |
| `directory.ts` | reading a directory where it lies | `directoryOf`, `directoryFingerprint`, `directoryReader` |
| `git.ts` | fetching a Git repository into the storage | `FETCH_TIMEOUT_MS`, `GitOptions`, `StoredState`, `FetchError`, `storedState`, `writeState`, `stateName`, `gitEnv`, `explainGitError`, `runGit`, `remoteState`, `fetchGit`, `gitReader` |
| `http.ts` | fetching from a web service with `GET`, without redirects | `HttpClient`, `PARALLEL`, `openClient`, `textOf`, `saveTo` |
| `load.ts` | reading sources into bundle locations; storage | `SourceOptions`, `SourceBundle`, `SourceResult`, `directoryOf`, `storageOf`, `singleName`, `directoryFingerprint`, `loadSource`, `Loaded`, `loadSources`, `bundleRootOf`, `cleanUpStorage`, `statesOf` |
| `service.ts` | reading a web service, one state per bundle | `ServiceLimits`, `SERVICE_LIMITS`, `serviceReader` |
| `service-list.ts` | the answers of a web service: the list of bundles, the list of files, their rules | `SERVICE_INTERFACE`, `VERSION_HEADER`, `BUNDLE_FORMATS`, `BundleFormat`, `SERVICE_LIST_LIMITS`, `ListedBundle`, `ServiceList`, `ListedFile`, `versionIn`, `parseServiceList`, `filePathAllowed`, `parseFileList` |
| `source.ts` | the kinds of sources and the list | `SourceLayout`, `SOURCE_LAYOUTS`, `DirectorySource`, `ZipSource`, `GitSource`, `ServiceSource`, `Source`, `SourceKind`, `SourceOf`, `SOURCE_KINDS`, `SOURCE_LIMITS`, `GIT_SCHEMES`, `TOKEN_PREFIX`, `CheckOptions`, `urlAllowed`, `repositoryPathAllowed`, `refAllowed`, `tokenVariablePattern`, `Checked`, `checkSource`, `SourceList`, `parseSourceList`, `sourceEntry`, `layoutOf`, `isStored`, `placeOf`, `withPlace`, `pathFieldOf`, `tokenVariableOf`, `tokenFromEnvironment` |
| `zip.ts` | unpacking a zip file into the storage | `ZipLimits`, `ZIP_LIMITS`, `fileHash`, `unpack`, `bundleDirectoryOf`, `fetchZip`, `zipReader` |

## `@okfmono/okf-producer`

| Module | What | Exports |
| --- | --- | --- |
| `converter.ts` | what a converter is, and what it reads and gives back | `SourceFile`, `SourceFiles`, `FileContent`, `ProducedBundle`, `ConverterOptions`, `Converter`, `ProducerError` |
| `source.ts` | opening a folder or a Git repository, or one folder in it, with the time each file changed | `SourceOptions`, `OpenedSource`, `isAddress`, `checkAddress`, `refuseSsh`, `sourcePath`, `commitTimes`, `openSource` |
| `produce.ts` | running a converter: the rules for its bundles, hashes and versions | `PreparedFile`, `PreparedBundle`, `Message`, `Production`, `ProduceOptions`, `contentOf`, `prepareBundle`, `produce` |
| `serve.ts` | a converter as a web service | `LIST_PATH`, `ServeOptions`, `Service`, `createService`, `serve` |
| `publish.ts` | writing bundles into a folder or as a commit into a repository | `MANIFEST`, `PublishOptions`, `Published`, `publish` |
| `command.ts` | the command line of every converter | `TOKENS`, `usage`, `CommandOptions`, `runConverter` |
| `check.ts` | the findings of sources without a viewer, and two fetches compared | `CheckedBundle`, `Checked`, `SharedRulesError`, `checkSources`, `checkRepeated`, `checkReport` |
| `check-source.ts` | the command `npm run check-source` | `Output`, `checkSourceCommand` |
| `scripts/typescript.mjs` | lets a command load the TypeScript of the packages in Node.js | |
| `scripts/check-source.mjs` | starts `check-source.ts` | |

## `@okfmono/okf-index`

| Module | What | Exports |
| --- | --- | --- |
| `build.ts` | building the index | `BundleLocation`, `Counts`, `assignSlugs`, `BuildOptions`, `BuildResult`, `buildIndex` |
| `reuse.ts` | what a new index takes over from the one in use: the bundles whose files did not change | `StoredBundle`, `StoredIndex`, `openStored`, `copierInto` |
| `config.ts` | the configuration of the index and the addresses | `IndexConfig`, `configureIndex`, `indexConfig`, `pageHrefOf`, `mediaHrefOf`, `bundleHrefOf`, `clearIndexConfig` |
| `read.ts` | the connection and every query | `closeIndex`, `openIndex`, `bundleVisible`, `hiddenBundles`, `indexCommit`, `BundleRow`, `PageScp`, `listBundles`, `getBundle`, `bundleRoot`, `PageRow`, `pageRow`, `conceptFields`, `listPages`, `PageBrief`, `listPageBriefs`, `getPage`, `pageByRoute`, `pageByFile`, `PageSource`, `readPageSource`, `NodeRow`, `outline`, `TreeNode`, `outlineTree`, `treeOf`, `sequence`, `trail`, `EdgeRow`, `edgesFrom`, `edgesTo`, `MediaRow`, `getMedia`, `listMedia`, `listFindings`, `staleFindings` |
| `scope.ts` | which bundles the reader at hand sees: the provider and the views of every connection | `BundleScope`, `ScopedBundle`, `configureScope`, `currentScope`, `hiddenIn`, `installScope` |
| `origin.ts` | whether an index of an earlier run can stay in use | `StoredBuild`, `storedBuild` |
| `schema.ts` | the tables and the FTS5 table | `SCHEMA_VERSION`, `SCHEMA`, `SEARCH_SEPARATOR` |
| `profile.ts` | the Structured Concept Profile in the index: the places of a concept id, the best place, the relations of a page | `ConceptPlace`, `conceptPlaces`, `bestPlace`, `RelationTarget`, `PageRelation`, `pageRelations`, `ConceptCopies`, `conceptCopies` |
| `maps.ts` | the maps in the index: the maps of a bundle and the structure of one | `MapRow`, `bundleMaps`, `mapByRoute`, `mapTree` |
| `index-map.ts` | the map an `index.md` makes, with every index below it | `indexTree` |
| `hazards.ts` | the hazards in the index: the hazards of a bundle, of a page, and the concepts of a hazard | `HazardRow`, `HazardConcept`, `bundleHazards`, `pageHazards`, `hazardConcepts` |
| `profile-check.ts` | the rules of the Structured Concept Profile across bundles and readings | `ScpEntry`, `Seen`, `seenKey`, `checkAcrossBundles`, `nextSeen`, `readSeen` |
| `identity.ts` | the lasting identity of a page apart from its address | `PageIdentity`, `PageAddress`, `bundleIdentity`, `pageIdentity`, `pageAt`, `bundleSlugOf`, `pageAddressOf` |
| `search.ts` | the full-text search with facets | `Segment`, `MIN_LENGTH`, `MAX_LENGTH`, `PAGE_SIZE`, `API_LIMIT`, `SUGGESTIONS`, `OPEN`, `CLOSE`, `STATUS_VALUES`, `STALE_VALUES`, `StaleValue`, `ftsQuery`, `ftsAnyQuery`, `segments`, `Markers`, `NO_MARKERS`, `PageFacts`, `pageFacts`, `markersOf`, `replacementOf`, `SearchFilter`, `SearchOptions`, `SearchMode`, `ClosePage`, `Correction`, `rankable`, `hasFacet`, `Hit`, `FacetCount`, `SearchResult`, `search`, `countHits`, `locationsOf`, `pageHits`, `Suggestion`, `suggestions`, `readFilter` |
| `words.ts` | the words of the index a slip away from a word | `MIN_WORD`, `TWO_SLIPS`, `fold`, `slips`, `wordsNear` |
| `tag-model.ts` | the shape of tags, the normal form, the step in a cloud; imports only a type | `TagFilter`, `TagCount`, `TaggedPage`, `normalizeTag`, `cloudStep` |
| `recent.ts` | the pages by their last change, the latest first | `recentPages` |
| `tags.ts` | the tag cloud and the pages of a tag from the index | `tagCloud`, `pagesWithTag`, everything of `tag-model` |
| `findings.ts` | the findings as they are shown now: stored, due for review, and of own rules | `bundleFindings`, `countPageFindings` |
| `rule-pages.ts` | the rules bundles state themselves, the shared ones, and their findings | `RulesChoice`, `configureRules`, `StatedRule`, `statedRules`, `rulesFor`, `ownFindings` |
| `vocabulary.ts` | what a type or a tag means to a reader and which name an alias stands for, the shared vocabulary, and what is not unified | `configureVocabulary`, `VocabularyChoice`, `Definition`, `Vocabulary`, `vocabulary`, `vocabularyReport`, `UsedTerm`, `VocabularyReport` |
| `type-pages.ts` | the concepts of a type and the counts of the types from the index | `conceptsOfType`, `TypeCount`, `typeCounts` |
| `graph-model.ts` | the shape of a graph, colour slots; no import | `GRAPH_LIMIT`, `TYPE_COLOURS`, `ColourSlot`, `GraphNode`, `GraphEdge`, `GraphType`, `GraphData`, `typeSlots`, `degreesOf` |
| `graph.ts` | the graph of a bundle, the local graph of a page, the request | `GraphOptions`, `bundleGraph`, `localGraph`, `GraphRequest`, `readGraphRequest`, `graphFor` |
| `view.ts` | what a reading page needs: files, addresses, start page, table of contents | `TocEntryView`, `TocGroupView`, `TocSectionView`, `MediaView`, `BundleView`, `bundleView`, `pageHref`, `mediaView`, `startHref`, `readAlong`, `tableOfContents`, `PageLink`, `pageLink`, `PageNavigation`, `pageNavigation`, `treeSequence`, `treeTrail` |

## `@okfmono/okf-embeddings`

| Module | Content | Exports |
| --- | --- | --- |
| `profile.ts` | the model profile and its fingerprint | `EmbeddingProfile`, `E5_SMALL`, `ARCTIC_M`, `BGE_M3`, `PROFILES`, `profileByName`, `SPLITTER_VERSION`, `fingerprint` |
| `encoder.ts` | the interface of an encoder, the check of a vector, an encoder for tests | `Encoder`, `BadVector`, `checkVector`, `normalize`, `fakeEncoder` |
| `transformers-encoder.ts` | the encoder on Transformers.js and ONNX Runtime | `TransformersEncoderOptions`, `transformersEncoder` |
| `models.ts` | the files of a model: there, or fetched and checked | `MODEL_HUB`, `ModelUnavailable`, `ModelFileOptions`, `ensureModelFiles` |
| `passages.ts` | a page cut into pieces that fit the model | `PageText`, `Passage`, `passagesOf` |
| `store.ts` | the vectors in SQLite | `StoredPassage`, `Matrix`, `VectorStore`, `openStore` |
| `reconcile.ts` | vectors in line with the pages of an index | `ReconcileOptions`, `ReconcileResult`, `reconcile` |
| `rank.ts` | the exact scan, the pages related to a page, and reciprocal rank fusion | `Ranked`, `rankSemantic`, `rankRelated`, `RRF_K`, `fuse` |
| `engine.ts` | the library that computes the vectors, with its version, for a status | `ENGINE` |
| `service.ts` | model, vectors and ranking as one object | `SemanticState`, `SemanticStatus`, `SemanticOptions`, `Semantic`, `createSemantic` |

In the viewer `src/lib/semantic.ts` reads `OKF_EMBEDDING_MODEL` and holds
the service (`SemanticConfig`, `readSemanticConfig`, `scheduleSemantic`,
`semanticStatus`, `mcpSemantic`, `closePages`, `CLOSE_PAGES`,
`relatedRanking`), and `src/lib/semantic-rows.tsx` makes its rows on
`/status` (`semanticRows`). Tests in
`packages/okf-embeddings/test/embeddings.test.ts`, `engine.test.ts` and `model.test.ts`,
and `apps/bundle-viewer/test/semantic.test.ts`.
