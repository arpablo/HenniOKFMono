# Inventory

Every module and test file and what it holds. Read to find a function or
before building something that may exist already. Update after every
change of a module.

State: 2026-12-06.

## `@okfmono/okf`

| Module | What | Exports |
| --- | --- | --- |
| `actor.ts` | the actor convention | `ActorForm`, `Actor`, `parseActor` |
| `addresses.ts` | the default addresses of a reading application | `bundleHref`, `readHref`, `mediaHref`, `decodeSegments` |
| `bundle.ts` | reading a bundle, finding bundles, addresses of pages | `BUNDLE_LIMITS`, `PageKind`, `pageIdOf`, `fingerprintOf`, `routeOf`, `realFile`, `FileList`, `listFiles`, `subBundles`, `Citation`, `BundlePage`, `MediaEntry`, `Edge`, `ReadBundle`, `readBundle`, `findBundles` |
| `findings.ts` | finding codes with severity and rule; conformance | `SEVERITIES`, `Severity`, `FINDING_CODES`, `FindingCode`, `isFindingCode`, `severityOf`, `CONFORMANCE_CODES`, `Finding`, `LocalFinding`, `countBySeverity`, `conformance`, `compareFindings` |
| `front-matter.ts` | strict split, YAML 1.2 core schema, limits | `FRONT_MATTER_LIMITS`, `Split`, `splitFrontMatter`, `FrontMatter`, `parseFrontMatter` |
| `image-size.ts` | width and height from the header of PNG, GIF, JPEG, WebP, SVG | `Size`, `imageSize` |
| `markdown.ts` | parsing a body; the facts of a body; the visible text | `parseBody`, `Located`, `FencedBlock`, `BodyFacts`, `bodyFacts`, `bodyWithoutTitle`, `visibleText` |
| `media.ts` | the types of served files | `MEDIA_TYPES`, `TEXT_NAMES`, `IMAGE_EXTENSIONS`, `extension`, `mediaType`, `isImage`, `isText` |
| `metadata.ts` | the metadata model of concepts and bundles | `STANDARD_KEYS`, `LEGACY_KEY`, `ROOT_KEYS`, `STATUS_VALUES`, `EffectiveStatus`, `ATTESTED_COMPUTATION`, `UsageWindow`, `SourceEntry`, `Generated`, `VerifiedEvent`, `Parameter`, `Contract`, `ConceptMetadata`, `NormalizeContext`, `isAbsent`, `readString`, `normalizeTag`, `normalizeConcept`, `KNOWN_VERSIONS`, `LEGACY_VERSIONS`, `License`, `BundleMetadata`, `isSpdx`, `readVersion`, `normalizeBundle` |
| `outline.ts` | the outline | `OutlineNode`, `buildOutline` |
| `extension-types.ts` | the types `OKF-Map`, `OKF-Skill`, `OKF-Plugin` and `OKF-Hazard` | `EXTENSION_TYPES`, `ExtensionType`, `extensionType` |
| `extensions.ts` | the register of the extensions and the set that is on | `EXTENSION_IDS`, `ExtensionId`, `Extension`, `EXTENSIONS`, `ExtensionSet`, `ALL_EXTENSIONS`, `isExtensionId`, `extensionSet`, `extensionList`, `extensionOfType`, `activeType` |
| `maps.ts` | the maps of a bundle, concepts of the type `OKF-Map` | `MapEntry`, `BundleMap`, `MapPageInput`, `readMaps` |
| `embeds.ts` | the embeds of a bundle, links with the title `embed` alone in their paragraph, the text an embed sets in and the body with its embeds set in | `EMBED_TITLE`, `EMBED_DEPTH`, `isEmbedTitle`, `bodyEmbeds`, `readEmbeds`, `embedText`, `mayEmbed`, `resolvedBody`, `headingDepthAt`, `topHeadingDepth`, `Embed`, `BundleEmbed` |
| `hazards.ts` | the hazards of a bundle, concepts of the type `OKF-Hazard`, and the block `warning` of a body | `HAZARD_KEY`, `HAZARD_LEVELS`, `HazardLevel`, `isHazardLevel`, `hazardLevel`, `hazardRank`, `BundleHazard`, `HazardPageInput`, `readHazards`, `WARNING_BLOCK`, `WarningBlock`, `readWarningBlock` |
| `cycles.ts` | the cycles of a directed graph | `cycles` |
| `resolve.ts` | the one resolver | `BundleFiles`, `INDEX_FILE`, `LOG_FILE`, `LINK_SCHEMES`, `Resolved`, `dirOf`, `isHiddenPath`, `resolve`, `PathField`, `toPathField`, `LinkDecision`, `decideLink` |
| `slug.ts` | the slug rule | `SLUG`, `SLUG_LENGTH`, `slugify`, `isSlug` |
| `timestamp.ts` | RFC 3339 timestamps | `Timestamp`, `rawText`, `parseTimestamp` |
| `trust.ts` | trust, staleness, lifecycle, attestability, replacements; computed at read time | `TRUST_TIERS`, `TrustTier`, `TrustInput`, `HistoryEntry`, `Trust`, `computeTrust`, `showsTierBadge`, `Staleness`, `computeStaleness`, `isFresh`, `Lifecycle`, `computeLifecycle`, `Attestability`, `computeAttestability`, `REPLACEMENT_STEPS`, `followReplacement`, `pageTrust` |
| `yaml-text.ts` | front matter as text: setting keys, appending a verified event | `Segment`, `topLevelSegments`, `AppendedEvent`, `verifiedList`, `sameValue`, `AppendFailed`, `appendVerified`, `KeyValue`, `setKeys` |

## `@okfmono/okf-scp`

| Module | What | Exports |
| --- | --- | --- |
| `scp.ts` | the OKF Structured Concept Profile, draft 0.2 | `SCP_KEY`, `SCP_VERSIONS`, `RELATION_TYPES`, `RelationType`, `ScpRef`, `ScpRelation`, `ScpConcept`, `ScpProfile`, `ScpPageInput`, `isUrn`, `urnKey`, `canonicalLang`, `conceptText`, `readProfile`, `scpReader`, `profileOf` |

## `@okfmono/okf-sources`

| Module | What | Exports |
| --- | --- | --- |
| `git.ts` | fetching a Git repository into the storage | `FETCH_TIMEOUT_MS`, `GitOptions`, `StoredState`, `FetchError`, `storedState`, `writeState`, `stateName`, `gitEnv`, `explainGitError`, `remoteState`, `fetchGit` |
| `load.ts` | reading sources into bundle locations; storage | `SourceOptions`, `SourceBundle`, `SourceResult`, `directoryOf`, `storageOf`, `singleName`, `directoryFingerprint`, `loadSource`, `Loaded`, `loadSources`, `bundleRootOf`, `cleanUpStorage`, `statesOf` |
| `source.ts` | the kinds of sources and the list | `SourceLayout`, `SOURCE_LAYOUTS`, `DirectorySource`, `ZipSource`, `GitSource`, `Source`, `SourceKind`, `SOURCE_KINDS`, `SOURCE_LIMITS`, `GIT_SCHEMES`, `TOKEN_PREFIX`, `CheckOptions`, `urlAllowed`, `repositoryPathAllowed`, `refAllowed`, `tokenVariablePattern`, `Checked`, `checkSource`, `SourceList`, `parseSourceList`, `sourceEntry`, `layoutOf`, `tokenFromEnvironment` |
| `zip.ts` | unpacking a zip file into the storage | `ZipLimits`, `ZIP_LIMITS`, `fileHash`, `bundleDirectoryOf`, `fetchZip` |

## `@okfmono/okf-index`

| Module | What | Exports |
| --- | --- | --- |
| `build.ts` | building the index | `BundleLocation`, `Counts`, `assignSlugs`, `buildIndex` |
| `config.ts` | the configuration of the index and the addresses | `IndexConfig`, `configureIndex`, `indexConfig`, `pageHrefOf`, `mediaHrefOf`, `bundleHrefOf`, `clearIndexConfig` |
| `read.ts` | the connection and every query | `closeIndex`, `openIndex`, `bundleVisible`, `hiddenBundles`, `indexCommit`, `BundleRow`, `PageScp`, `listBundles`, `getBundle`, `bundleRoot`, `PageRow`, `pageRow`, `conceptFields`, `listPages`, `getPage`, `pageByRoute`, `pageByFile`, `PageSource`, `readPageSource`, `NodeRow`, `outline`, `TreeNode`, `outlineTree`, `treeOf`, `sequence`, `trail`, `EdgeRow`, `edgesFrom`, `edgesTo`, `MediaRow`, `getMedia`, `listMedia`, `listFindings`, `countPageFindings`, `staleFindings`, `bundleFindings` |
| `scope.ts` | which bundles the reader at hand sees: the provider and the views of every connection | `BundleScope`, `ScopedBundle`, `configureScope`, `currentScope`, `hiddenIn`, `installScope` |
| `schema.ts` | the tables and the FTS5 table | `SCHEMA_VERSION`, `SCHEMA`, `SEARCH_SEPARATOR` |
| `profile.ts` | the Structured Concept Profile in the index: the places of a concept id, the best place, the relations of a page | `ConceptPlace`, `conceptPlaces`, `bestPlace`, `RelationTarget`, `PageRelation`, `pageRelations`, `ConceptCopies`, `conceptCopies` |
| `maps.ts` | the maps in the index: the maps of a bundle and the structure of one | `MapRow`, `bundleMaps`, `mapByRoute`, `mapTree` |
| `hazards.ts` | the hazards in the index: the hazards of a bundle, of a page, and the concepts of a hazard | `HazardRow`, `HazardConcept`, `bundleHazards`, `pageHazards`, `hazardConcepts` |
| `profile-check.ts` | the rules of the Structured Concept Profile across bundles and readings | `ScpEntry`, `Seen`, `seenKey`, `checkAcrossBundles`, `nextSeen`, `readSeen` |
| `identity.ts` | the lasting identity of a page apart from its address | `PageIdentity`, `PageAddress`, `bundleIdentity`, `pageIdentity`, `pageAt`, `bundleSlugOf`, `pageAddressOf` |
| `search.ts` | the full-text search with facets | `Segment`, `MIN_LENGTH`, `MAX_LENGTH`, `PAGE_SIZE`, `API_LIMIT`, `SUGGESTIONS`, `OPEN`, `CLOSE`, `STATUS_VALUES`, `STALE_VALUES`, `StaleValue`, `ftsQuery`, `ftsAnyQuery`, `segments`, `Markers`, `NO_MARKERS`, `PageFacts`, `pageFacts`, `markersOf`, `replacementOf`, `SearchFilter`, `SearchOptions`, `SearchMode`, `ClosePage`, `Correction`, `rankable`, `hasFacet`, `Hit`, `FacetCount`, `SearchResult`, `search`, `countHits`, `locationOf`, `Suggestion`, `suggestions`, `readFilter` |
| `words.ts` | the words of the index a slip away from a word | `MIN_WORD`, `TWO_SLIPS`, `fold`, `slips`, `wordsNear` |
| `tag-model.ts` | the shape of tags, the normal form, the step in a cloud; imports only a type | `TagFilter`, `TagCount`, `TaggedPage`, `normalizeTag`, `cloudStep` |
| `recent.ts` | the pages by their last change, the latest first | `recentPages` |
| `tags.ts` | the tag cloud and the pages of a tag from the index | `tagCloud`, `pagesWithTag`, everything of `tag-model` |
| `type-pages.ts` | the concepts of a type and the counts of the types from the index | `conceptsOfType`, `TypeCount`, `typeCounts` |
| `graph-model.ts` | the shape of a graph, colour slots; no import | `GRAPH_LIMIT`, `TYPE_COLOURS`, `ColourSlot`, `GraphNode`, `GraphEdge`, `GraphType`, `GraphData`, `typeSlots`, `degreesOf` |
| `graph.ts` | the graph of a bundle, the local graph of a page, the request | `GraphOptions`, `bundleGraph`, `localGraph`, `GraphRequest`, `readGraphRequest`, `graphFor` |
| `view.ts` | what a reading page needs: files, addresses, start page, table of contents | `TocEntryView`, `TocGroupView`, `TocSectionView`, `MediaView`, `BundleView`, `bundleView`, `pageHref`, `mediaView`, `startHref`, `tableOfContents`, `PageLink`, `pageLink`, `PageNavigation`, `pageNavigation`, `treeSequence`, `treeTrail` |

## `@okfmono/okf-accounts`

| Module | What | Exports |
| --- | --- | --- |
| `roles.ts` | roles, permissions, who is signed in, limits; pure | `ROLES`, `Role`, `DEFAULT_ROLE`, `isRole`, `Permission`, `GUEST_OPTIONS`, `GuestOption`, `isGuestOption`, `configureGuests`, `guestPermissions`, `can`, `SignedIn`, `API_KEY_PREFIX`, `API_KEY_ROLE`, `emailFor`, `USERNAME`, `LIMITS`, `isPlaceholderEmail`, `SIGN_UP_MODES`, `SignUpMode`, `isSignUpMode`, `PENDING_REASON`, `PENDING_MESSAGE`, `CAPTCHA_PROVIDERS`, `CaptchaProvider`, `CaptchaWidget`, `CAPTCHA_HEADER`, `EMAIL` |
| `http.ts` | constant-time compare, the bearer token | `secretEquals`, `bearerToken` |
| `limits.ts` | request limits per minute, running MCP requests, the answer 429 | `LIMIT_WINDOW_MS`, `LimitName`, `LIMIT_DEFAULTS`, `MCP_CONCURRENT_DEFAULT`, `LimitsConfig`, `configureLimits`, `limitOf`, `clearLimits`, `LimitResult`, `hit`, `enterMcp`, `tooManyRequests` |
| `users.ts` | Better Auth and the rules of accounts, signing up, e-mail | `SECRET_MIN_LENGTH`, `SIGN_IN_LIMIT_DEFAULT`, `SECRET_FILE`, `USERS_FILE`, `AccountsConfig`, `MailKind`, `MailMessage`, `MailValues`, `AccountMail`, `CaptchaConfig`, `signUpMode`, `selfService`, `accountEmail`, `approveAccount`, `AccountsNotConfigured`, `configureAccounts`, `clearAccountsConfig`, `trustedOrigins`, `isTrustedOrigin`, `passkeyHost`, `mainOrigin`, `auth`, `accountsDb`, `setUpUsers`, `closeUsers`, `identify`, `countAccounts`, `REJECTION_CODES`, `RejectionCode`, `AccountRejected`, `createAccount`, `createFirstAdmin`, `Account`, `listAccounts`, `countAdmins`, `AccountChange`, `protectLastAdmin`, `createApiKey`, `deleteApiKey` |

## `@okfmono/okf-comments`

| Module | What | Exports |
| --- | --- | --- |
| `model.ts` | the shape and the checks of a comment, also in the browser | `STATES`, `CommentState`, `isState`, `UNDONE`, `KINDS`, `CommentKind`, `isKind`, `COMMENT_LIMITS`, `ELEMENT`, `CommentReason`, `CommentRejected`, `HistoryEntry`, `Comment`, `CommentList`, `CommentInput`, `CommentChange`, `cleanText`, `checkInput`, `checkChange` |
| `places.ts` | the lasting identity of the place of a comment or rating, through the resolver of the application | `PlaceIdentity`, `PlaceAddress`, `PlaceResolver`, `configurePlaces`, `addressIdentity`, `isAddressIdentity`, `identityOf`, `identitiesOf`, `bundleIdentitiesOf`, `addressOf`, `placeCondition`, `visibleCondition`, `visibleRef`, `addPlaceColumns`, `adoptable` |
| `adopt.ts` | gives earlier comments and ratings their lasting identity | `adoptPlaces` |
| `comments.ts` | the storage of the comments; exports `model` again | `mayRead`, `mayComment`, `answersAll`, `moderates`, `mayAnswer`, `CommentFilter`, `listComments`, `CommentPage`, `pageOfComments`, `countOpenComments`, `CopyComments`, `commentsOnCopies`, `CommentChoices`, `commentChoices`, `getComment`, `createComment`, `changeComment`, `adoptCommentPlaces` |
| `ratings.ts` | the stars of a page and the own ratings | `STARS`, `Stars`, `FAVORITE_FROM`, `Rating`, `RatingSummary`, `PageRating`, `RatingError`, `mayRate`, `minFromAddress`, `summaryOf`, `ratingSummary`, `pageRating`, `rate`, `ownRatings`, `adoptRatingPlaces` |

## `@okfmono/okf-embeddings`

| Module | Content | Exports |
| --- | --- | --- |
| `profile.ts` | the model profile and its fingerprint | `EmbeddingProfile`, `E5_SMALL`, `PROFILES`, `profileByName`, `SPLITTER_VERSION`, `fingerprint` |
| `encoder.ts` | the interface of an encoder, the check of a vector, an encoder for tests | `Encoder`, `BadVector`, `checkVector`, `normalize`, `fakeEncoder` |
| `transformers-encoder.ts` | the encoder on Transformers.js and ONNX Runtime | `TransformersEncoderOptions`, `transformersEncoder` |
| `models.ts` | the files of a model: there, or fetched and checked | `MODEL_HUB`, `ModelUnavailable`, `ModelFileOptions`, `ensureModelFiles` |
| `passages.ts` | a page cut into pieces that fit the model | `PageText`, `Passage`, `passagesOf` |
| `store.ts` | the vectors in SQLite | `StoredPassage`, `Matrix`, `VectorStore`, `openStore` |
| `reconcile.ts` | vectors in line with the pages of an index | `ReconcileOptions`, `ReconcileResult`, `reconcile` |
| `rank.ts` | the exact scan and reciprocal rank fusion | `Ranked`, `rankSemantic`, `RRF_K`, `fuse` |
| `service.ts` | model, vectors and ranking as one object | `SemanticState`, `SemanticStatus`, `SemanticOptions`, `Semantic`, `createSemantic` |

In the viewer `src/lib/semantic.ts` reads `OKF_EMBEDDING_MODEL` and holds
the service (`SemanticConfig`, `readSemanticConfig`, `scheduleSemantic`,
`semanticStatus`, `mcpSemantic`, `closePages`, `CLOSE_PAGES`). Tests in
`packages/okf-embeddings/test/embeddings.test.ts` and `model.test.ts`,
and `apps/bundle-viewer/test/semantic.test.ts`.

## `@okfmono/okf-styles`

| Module | What | Exports |
| --- | --- | --- |
| `style.ts` | the variants, the values of a custom one, CSS, attributes, script, contrast; pure | `HEADER_PARTS`, `HeaderPart`, `STYLES`, `StyleId`, `DEFAULT_STYLE`, `isStyle`, `shippedStyle`, `COLOUR_GROUPS`, `COLOURS`, `ColourKey`, `HEADER_COLOURS`, `HeaderColourKey`, `BADGE_COLOURS`, `BadgeColourKey`, `BADGE_SHAPES`, `BadgeShape`, `BADGE_FILLS`, `BadgeFill`, `BADGE_CASES`, `BadgeCase`, `BUTTON_SHAPES`, `ButtonShape`, `SHELL_TEXTS`, `ShellTextKey`, `ShellTexts`, `SHELL_ATTRIBUTE`, `FONT_ROLES`, `FontRole`, `WEIGHTS`, `READING_WIDTHS`, `LIMITS`, `COLOUR`, `StyleValues`, `StyleInput`, `CustomStyle`, `isCustomId`, `PROPERTIES`, `styleCss`, `ATTRIBUTES`, `styleAttributes`, `shellTexts`, `applyShellTexts`, `applyStyle`, `PERSONAL_STYLE_COOKIE`, `styleScript`, `contrast` |
| `fonts.ts` | the font catalogue | `FONT_KINDS`, `FontKind`, `Font`, `DIDOT_STACK`, `SYSTEM_STACK`, `FONTS`, `FontKey`, `FONT_KEYS`, `font` |
| `store.ts` | the custom variants and the choice in a directory | `StyleRejected`, `StylesConfig`, `configureStyles`, `clearStylesConfig`, `customStyles`, `saveStyle`, `deleteStyle`, `chosenStyle`, `defaultStyle`, `StyleOrigin`, `AppliedStyle`, `appliedStyle`, `appliedShellTexts`, `knownStyle`, `setChosenStyle` |
| `fonts.css`, `variants.css` | `@font-face` of the three fonts; the token blocks of the variants and the rules of header and headings | |
| `fonts/` | the woff2 files of Inter, Space Grotesk, JetBrains Mono, each with `OFL.txt`; `README.md` | |

## `@okfmono/okf-mcp`

| Module | What | Exports |
| --- | --- | --- |
| `server.ts` | the MCP server with tools, resource and skills; the vocabulary in the description of `search` | `OkfMcpOptions`, `MCP_LIMIT`, `VOCABULARY_LIMITS`, `SIBLINGS_LIMIT`, `FINDINGS_LIMIT`, `PAGE_URI_PREFIX`, `NO_INDEX`, `pageUri`, `skillCatalog`, `createOkfMcpServer` |
| `handler.ts` | the fetch handler: gate, modern and 2025 transport, a server per request for its caller and the address it was reached at | `McpCaller`, `OkfMcpHandlerOptions`, `OkfMcpHandler`, `MCP_MAX_BYTES`, `createOkfMcpHandler` |
| `comments.ts` | the comment tools over a store of the application | `McpCaller`, `MCP_COMMENT_STATES`, `McpComment`, `McpCommentResult`, `McpCommentStore`, `McpComments`, `MCP_COMMENT_LIMIT`, `MCP_COMMENT_TEXT`, `registerCommentTools` |
| `skills.ts` | the skill `okf-reading` | `OKF_SKILLS` |
| `agents.ts` | the text of `/agents.md` | `AgentInstructionsInput`, `keyVariable`, `agentInstructions` |

## `@okfmono/okf-plugins`

| Module | What | Exports |
| --- | --- | --- |
| `releases.ts` | validation of candidates and preparation of both archives | `validVersion`, `reviewReleases`, `ReleaseFinding`, `ReleaseReview` |
| `plugins.ts` | the plugins of the bundles from the index: one per bundle with skills, one per plugin concept | `PluginPage`, `PluginReference`, `PluginSkill`, `PluginKind`, `Plugin`, `NAME_LENGTH`, `nameOfFile`, `pluginCandidates` |
| `export.ts` | the files of a plugin for Claude Code and Codex, both marketplaces, the commands and the instructions for an agent | `ExportContext`, `MarketplaceInfo`, `DESCRIPTION_LENGTH`, `pluginDescription`, `skillDescription`, `rewriteLinks`, `retrievalNotice`, `pluginFiles`, `sha256`, `ArchiveUrl`, `claudeMarketplace`, `singlePluginMarketplace`, `assembleMarketplace`, `PluginAddresses`, `claudeCommands`, `codexCommands`, `installInstructions` |
| `zip.ts` | a zip file from texts, stored, sorted, without a clock | `ZipFiles`, `ZipRejected`, `isZipPath`, `zipFiles` |

## `@okfmono/okf-next`

| Module | What | Exports |
| --- | --- | --- |
| `paths.ts` | addresses of accounts, of the style variants, of the status, of the favorites and of the comments | `ACCOUNT_PATHS`, `STYLE_PATHS`, `STATUS_PATH`, `FAVORITES_PATH`, `COMMENTS_PATH`, `signInPath`, `safeReturn`, `withNotice`, `PLUGINS_PATH`, `PLUGIN_FILES`, `pluginArchivePath` |
| `instance.ts` | setup from the environment, once per process, with the places of comments and ratings | `identityPlaces`, `ENV`, `USERS_DIRECTORY`, `STYLES_DIRECTORY`, `InstanceOptions`, `InstanceSetup`, `mainUrl`, `extraOrigins`, `limitsFromEnv`, `setupToken`, `syncToken`, `signUpFromEnv`, `captchaFromEnv`, `configureInstance`, `setUpInstance`, `resetInstanceSetup` |
| `bundle-visibility.ts` | which bundles guests and signed-in accounts see, in `visibility.json`, and the scope of a request | `VISIBILITY_FILE`, `VISIBILITY_LEVELS`, `VisibilityLevel`, `isVisibilityLevel`, `visibilityKey`, `configureVisibility`, `readVisibility`, `setVisibility`, `VisibilityRejected`, `roleSees`, `scopeOf`, `installAudience`, `establishAudience`, `asVisitor`, `asRequest`, `asLibrary`, `scopedRoute` |
| `guest-access.ts` | what guests may beyond reading, in `access.json` of the data directory | `GUEST_ACCESS_FILE`, `configureGuestAccess`, `readGuestAccess`, `GuestAccessRejected`, `setGuestAccess` |
| `personal-style.ts` | the own style variant of a visitor, from its cookie | `personalCookie`, `mayChooseStyle`, `personalStyleFor`, `personalStyleOf`, `currentPersonalStyle` |
| `mail.ts` | e-mail over SMTP from the environment, the texts from the labels | `MAIL_ENV`, `SMTP_PORT_DEFAULT`, `SmtpSettings`, `smtpFromEnv`, `MailLabels`, `composeMail`, `smtpMail` |
| `session.ts` | who calls, and the gate of a page | `currentVisitor`, `pageRequires` |
| `actions.ts` | the work of the forms | `firstAdminAction`, `createAccountAction`, `setRoleAction`, `setPasswordAction`, `banAction`, `approveAction`, `removeAccountAction`, `createApiKeyAction`, `revokeApiKeyAction`, `readNowAction`, `rateAction` |
| `auth-route.ts` | the routes of Better Auth | `authRoute` |
| `mcp-route.ts` | the route of MCP, and the comments for its tools | `McpRouteOptions`, `mcpComments`, `mcpRoute` |
| `mcp-public.ts` | MCP without a key: the setting `OKF_MCP_PUBLIC` and the address of a request | `MCP_PUBLIC_ENV`, `isMcpPublic`, `configureMcpPublic`, `mcpPublic`, `clientAddress` |
| `contract.ts` | descriptions for agents, pure | `baseAddress`, `LlmsTxtLink`, `LlmsTxtSection`, `renderLlmsTxt`, `RouteParameter`, `RouteResponse`, `RouteDefinition`, `toOpenApi`, `SECURITY_DESCRIPTION`, `pathParameter`, `ANSWERS`, `searchParameters`, `graphParameters`, `sharedRoutes` |
| `sync-route.ts` | `POST /sync`, with the state of each source | `SyncRun`, `SyncSourceResult`, `SyncSourceState`, `SyncRouteOptions`, `syncSourceState`, `syncRoute` |
| `contract-route.ts` | `/llms.txt`, `/agents.md`, `/openapi.json` | `ContractOptions`, `llmsTxt`, `contractRoutes` |
| `comments-route.ts` | the routes of the comments | `COMMENT_BODY_LIMIT`, `commentsRoute`, `commentRoute` |
| `styles-route.ts` | the routes of the style variants | `STYLE_BODY_LIMITS`, `styleScriptRoute`, `styleChoiceRoute`, `customStylesRoute`, `customStyleRoute`, `PERSONAL_STYLE_MAX_AGE`, `personalStyleRoute` |
| `plugin-release.ts` | single-plugin descriptor and Markdown | `PluginDescriptor`, `pluginId`, `parseDescriptor`, `describeRelease`, `releaseInstructions` |
| `plugins-route.ts` | the origin, the addresses and the zip answer of the plugin routes | `pluginOrigin`, `pluginAddresses`, `pluginDownload` |
| `version.ts` | the commit and the time of the build | `BUILD_ENV`, `DIRTY`, `BuildInfo`, `buildInfo` |
| `status.tsx` | the rows of `/status` (server) | `instanceRows`, `buildRows` |
| `pages.tsx` | pages as server components | `param`, `accountsMetadata`, `SignInPage`, `SignUpPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `AccountPage`, `UsersPage`, `StylesPage`, `CustomizeStylePage`, `HeaderAccountMenu`, `PageRating`, `PageCommentMode`, `FavoritesPage`, `COMMENTS_PER_PAGE`, `CommentsPage`, `PersonalStylePage` |

## `@okfmono/okf-react`

| Module | What | Exports |
| --- | --- | --- |
| `accounts.tsx` | signing in, signing up, a new password, first admin, menu, own account with its address, user management with the approval (client) | `AccountState`, `AccountAction`, `FirstAdminState`, `FirstAdminAction`, `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `FirstAdminForm`, `SignOutButton`, `AccountMenu`, `AccountManager`, `UserActions`, `UserManager` |
| `captcha.tsx` | the widget of Turnstile or hCaptcha (client) | `CaptchaField` |
| `auth-client.ts` | the client of Better Auth (client) | `authClient` |
| `comment-place.ts` | finding the place of a comment again by its excerpt | `PlaceCandidate`, `PLACE_LIKENESS`, `PLACE_MARGIN`, `likeness`, `relocate` |
| `comment-mode.tsx` | the comments of a reading page: speech bubbles, the thread in the panel, and the comment mode with places, bar and dialog (client) | `COMMENTS_API`, `COMMENT_PARAM`, `CommentMode`, `PageCommentButton` |
| `comment-list.tsx` | the list of all comments (client) | `CommentEntry`, `placeHref`, `StateLink`, `FilterOption`, `CommentChoice`, `CommentList` |
| `comment-mode-state.ts` | whether the comment mode is on, the counts of the comments on the panel "Concept" and on the page as a whole (client) | `useCommentMode`, `setCommentMode`, `rememberedCommentMode`, `useConceptCommentCount`, `setConceptCommentCount`, `usePageComments`, `setPageComments`, `openPageComments`, `OPEN_PAGE_COMMENTS` |
| `ratings.tsx` | the stars of a page and the favorites (client) | `starWord`, `averageText`, `summaryText`, `Star`, `StarRow`, `RateAction`, `RatingLine`, `FavoriteView`, `FavoriteList` |
| `contract-card.tsx` | the card of an Attested Computation | `ContractCard` |
| `fill.tsx` | placeholders filled with React nodes | `fill` |
| `findings.tsx` | findings by severity and by bundle; of one bundle by file, with filter, counts and the table of bundles | `FindingItem`, `FindingGroups`, `FindingsByBundle`, `FindingsByFile`, `FindingFilter`, `FindingFilterValue`, `filterFindings`, `FindingCounts`, `FindingSummary`, `FindingSummaryRow`, `findingSectionId`, `WHOLE_BUNDLE` |
| `front-matter.tsx` | the raw front matter | `AllFrontMatter` |
| `graph-canvas.tsx` | the drawing with Sigma.js (client) | `GraphCanvasProps`, `LABELS_ALL`, `nodeSize`, `iterations`, `GraphCanvas` |
| `graph-parts.tsx` | legend and list of a graph | `GraphLegend`, `GraphList` |
| `graph-view.tsx` | the graph of a bundle with notices | `GraphView` |
| `head-line.tsx` | the head line of a page | `HeadLinePage`, `HeadLine` |
| `i18n.ts` | languages, Intl tags, format() | `LOCALES`, `Locale`, `DEFAULT_LOCALE`, `INTL_LOCALE`, `isLocale`, `toLocale`, `format` |
| `icons.tsx` | line icons | `PersonIcon`, `GroupIcon`, `GearIcon`, `ToolIcon`, `ReviewedIcon`, `ConfirmedIcon`, `UnverifiedIcon`, `ClockIcon`, `ArchiveIcon`, `DraftIcon`, `SpeechIcon`, `CloseIcon`, `GraphIcon`, `TagIcon`, `TypeIcon`, `FindingIcon`, `PaletteIcon` |
| `image-viewer.tsx` | the dialog for images of a page body (client) | `VIEWER_IMAGES`, `ImageViewer` |
| `labels-de.ts` | the German labels | `okfDe` |
| `labels-en.ts` | the English labels and their type | `okfEn`, `OkfLabels` |
| `concept-panel.tsx` | the panel "Concept" of a page under the Structured Concept Profile, the notice of a newer revision | `ConceptPanel`, `NewerRevisionNotice`, `CopyCommentCount`, `conceptPlaceId` |
| `linked-from.tsx` | the panel "Linked from" | `LinkedFrom` |
| `local-graph.tsx` | the panel of the local graph, or embedded without it (client) | `LocalGraph` |
| `page-panel.tsx` | the panel of a page with "Details" and "Graph", over the page or pinned (client) | `PagePanel`, `PagePanelButton`, `PagePanelLabels`, `PAGE_PANEL_WIDE`, `PAGE_PANEL_THREAD_ID`, `useWide`, `usePagePanelDocked` |
| `page-panel-state.ts` | the state of the panel of a page and `revealElement` (client) | `usePagePanel`, `openPagePanel`, `closePagePanel`, `showPagePanelView`, `pinPagePanel`, `revealElement`, `setPagePanelPlace`, `openThread`, `closeThread`, `threadAt`, `pagePanelPlace` |
| `tags.tsx` | the tag cloud, the cloud of the types and the pages of a tag or a type, the type and the tags of a page as chips | `TagCloud`, `TypeCloud`, `TaggedPages`, `PageTags` |
| `embed-frame.tsx` | the frame of a text set in from another concept, and the choice between the embeds set in and the links | `EmbedFrame`, `EmbedLabels`, `EmbedViewSwitch`, `EmbedView`, `isEmbedView` |
| `collapsible-hazards.tsx` | (client) makes the signal word panel of every safety message a switch while the style variant asks for it | `CollapsibleHazards` |
| `hazard-box.tsx` | the box of a safety message, drawn by the style sheet in the forms subtle, `iso` and `ansi` | `HazardLabels`, `HazardBox` |
| `markdown.tsx` | the renderer of a body, with the alerts of GitHub | `RenderContext`, `RenderLabels`, `ALERT_KINDS`, `AlertKind`, `headingId`, `placeId`, `OkfMarkdown` |
| `markers.tsx` | compact markers and their words | `CompactMarkers`, `outlineSuffix` |
| `media-view.ts` | the shape of a file to embed or link | `MediaView` |
| `navigation.tsx` | breadcrumb, previous and next, table of contents | `Breadcrumbs`, `PageNeighbours`, `TableOfContents` |
| `reading-layout.tsx` | the reading view with the folding contents, the drawer and the panel of the page (client) | `ReadingLayout`, `ReadingLayoutLabels` |
| `path-field.tsx` | a path field as link or text | `Lookup`, `PathFieldView` |
| `search-field.tsx` | the search of a header: magnifier, panel, suggestions, "Search in" (client) | `SearchSuggestion`, `SearchScope`, `Magnifier`, `SearchField` |
| `search-scope.tsx` | "Search in": the choice of folders and bundles as chips and a list (client) | `ScopeFolder`, `ScopeBundle`, `ScopeOptions`, `ScopeChoice`, `NO_SCOPE`, `scopeQuery`, `ScopePicker` |
| `header-menu.tsx` | the menu of a header with groups that open as a small list, behind a button on a phone (client) | `MenuLink`, `MenuGroup`, `MenuItem`, `HeaderMenuLabels`, `HeaderMenu` |
| `search-results.tsx` | the parts of a search page; a hit leads with its title | `Excerpt`, `ResultCount`, `countText`, `scopeWords`, `BundleFilter`, `SearchFacets`, `ActiveFilters`, `activeFilters`, `FILTER_FIELDS`, `WiderSearch`, `SearchHits`, `Paging` |
| `sources.tsx` | the list of sources and their state | `SourceList` |
| `status.tsx` | the rows of `/status` and "Read now" (client) | `StatusRow`, `StatusRows`, `ReadState`, `ReadAction`, `ReadNowButton` |
| `folder-manager.tsx` | the forms of the folders for the admin (client) | `FolderState`, `FolderAction`, `ParentChoice`, `BundleChoice`, `LibraryTitleForm`, `NewFolder`, `NameForm`, `DescriptionForm`, `MoveForm`, `ImageForm`, `BundlesForm`, `Orphaned`, `DeleteForm` |
| `source-manager.tsx` | the sources of a library for the admin (client) | `SourceState`, `SourceAction`, `SourceView`, `SourceManager` |
| `style-state.ts` | the variant on the page (client) | `STYLE_API`, `rememberCustom`, `forgetCustom`, `setShellDefaults`, `useStyle`, `showStyle`, `showDraft`, `chooseStyle`, `choosePersonalStyle` |
| `style-dialog.tsx` | the dialog of choice and editor (client) | `StyleDialog` |
| `style-choice.tsx` | the choice of the variant, for everyone and for oneself (client) | `StyleSample`, `StyleChoice`, `PersonalStyleChoice` |
| `style-editor.tsx` | the editor of a custom variant (client) | `StyleEditor` |
| `style-customize.tsx` | the editor on its page, only in the browser (client) | `StyleCustomize` |
| `styles.css` | the shared style sheet for Tailwind CSS 4 | tokens `--*-okf-*`, classes `okf-*` |
| `tier-badge.tsx` | the badge of a tier (client) | `TierIcon`, `TierBadge` |
| `time.tsx` | an instant in UTC | `formatInstant`, `Instant` |
| `trust.tsx` | badges, banners, notices, sources and provenance panels | `PROVENANCE_ID`, `SOURCES_ID`, `ActorView`, `Badges`, `DeprecatedBanner`, `StaleNotice`, `SourceCredibility`, `SourcesPanel`, `ProvenancePanel` |

## `apps/bundle-viewer`

| File | What |
| --- | --- |
| `src/lib/config.ts` | `OKF_LIBRARY`, `OKF_BUNDLE`, `OKF_DATA`, `OKF_REFRESH_SECONDS`: `LIBRARY_FILE`, `Config`, `REFRESH_SECONDS`, `NotConfigured`, `readConfig`, `dataDirectory` |
| `src/lib/instance.ts` | the accounts in the data directory: `ensureInstance`, `FALLBACK_URL` |
| `src/lib/library-file.ts` | the library file, with `unusable` when it cannot be taken as a whole: `LibraryFile`, `parseLibraryFile` |
| `src/lib/folders.ts` | folders: `FOLDER_LIMITS`, `Folder`, `outlineFolders`, `checkFolders`, `FolderTree`, `wayText`, `flat` |
| `src/lib/folder-store.ts` | the folders of `library.json` as the admin changes them, and the uploaded cover images: `FolderRejected`, `FOLDER_IMAGES`, `FOLDER_IMAGE_BYTES`, `storedFolders`, `createFolder`, `renameFolder`, `describeFolder`, `moveFolder`, `setFolderBundles`, `removeFolderBundle`, `setFolderImage`, `removeFolderImage`, `deleteFolder`, `TITLE_LENGTH`, `setLibraryTitle` |
| `src/lib/library.ts` | the library and its index: `FolderImage`, `ReadRun`, `LibraryState`, `WAIT_MS`, `RETAIN_MS`, `configureReading`, `currentLibrary`, `readNow`, `readChange`, `buildingSince`, `resetLibrary` |
| `src/lib/index-builder.ts` | the build of the index in a worker thread: `IndexBuild`, `IndexBuilder`, `buildInWorker` |
| `src/lib/index-worker.ts` | the code of that thread |
| `src/lib/extensions.ts` | the extensions the admin left on, in `extensions.json` of the data directory: `ExtensionRejected`, `initialExtensions` (`OKF_EXTENSIONS`), `readExtensions`, `switchExtension`, `readExtensionsNow`, `extensionActive`, `extensionsKey` |
| `src/lib/store.ts` | `library.json` in the data directory, its seed and its sources: `SourceRejected`, `oneBundleLibrary`, `SEED_NOTE`, `PREVIOUS_LIBRARY`, `seeded`, `writeWhole`, `readStoredText`, `storedSources`, `GitInput`, `saveGitSource`, `deleteSource` |
| `src/lib/load.ts` | the state for a page: `Loaded`, `loadLibrary`, `bundleOf`, `onlyBundle` |
| `src/lib/findings.ts` | the findings as the application shows them: `pathHider`, `findingsOfBundle`, `findingRows`, `findingFilter` |
| `src/lib/addresses.ts` | `bundleAddress`, `pageAddress`, `findingsAddress`, `conceptAddress`, `mapParam`, `graphAddress`, `tagsAddress`, `tagAddress`, `typesAddress`, `typeAddress`, `mediaAddress`, `localGraphAddress`, `folderAddress`, `folderImageAddress`, `FOLDER_PHOTO`, `LIBRARY_PHOTO`, `SOURCES_PATH`, `FOLDERS_PATH`, `folderSettingsAddress` |
| `src/lib/images.ts` | `imageType` by the first bytes |
| `src/lib/shell.ts` | the texts of the shell without a custom variant: `shellDefaults` |
| `src/lib/welcome.ts` | the fixed parts of the welcome page: `WELCOME_PATH`, `WELCOME_COOKIE`, `WELCOME_COOKIE_VALUE`, `WELCOME_COOKIE_MAX_AGE`, `END_IMAGE`, `TIERS`, `CHAPTERS`, `ROLES`, `FIGURES`, `GROUPS`, `INSTALL_SECTION`, `named`, `parts` |
| `src/proxy.ts` | rewrites legacy plugin files and handles the first visit: `proxy` leads `/` to `/welcome` once and sets `okf-welcome`; `isPageRequest`, `config` |
| `src/lib/install-guide.ts`, `src/app/install.md/route.ts` | the instructions with which a language model installs a viewer: `INSTALL_PATH`, `REPOSITORY`, `IMAGE`, `installPrompt`, `installGuide` |
| `src/components/copy-prompt.tsx` | `CopyPrompt`, a sentence for a language model with a button that copies it (client) |
| `src/components/welcome-motion.tsx` | `WelcomeMotion`, the motion of the welcome page (client) |
| `src/lib/contract.ts` | the list of routes and the descriptions for agents: `ROUTES`, `contract` |
| `src/lib/concept.ts` | where `/concept/<id>` leads: `conceptChoice` |
| `src/components/plugin-install.tsx` | `SharePlugin` and `PluginInstall` for sharing the current link and choosing an installation guide |
| `src/lib/release-store.ts` | `releaseFiles` for the verified inventory and previews, SQLite release snapshots, selection, retention, audit and catalog |
| `src/lib/release-admin.ts`, `src/app/settings/plugins/{page.tsx,actions.ts}` | review, approval and lifecycle changes with session and origin checks |
| `src/lib/published-plugins.ts`, `src/app/plugins/[file]/[version]/[artifact]/route.ts` | approved listings, `pluginLanding`, catalogs and ZIP downloads |
| `src/app/plugins/[file]/page.tsx`, `install.json/route.ts`, `install.md/route.ts` | approved plugin page and installation documents |
| `test/plugin-recovery.test.ts` | approval as an admin, collisions, source changes, backup, restore, a full database and the loopback origin |
| `test/plugin-approve.ts` | helper: approves every candidate that passed its review |
| `src/components/plugin-access.tsx` | `PluginAccess` shows MCP requirements for a download |
| `test/plugin-mcp.test.ts` | offline references, live reads, stale index and revocation |
| `test/mcp-public.test.ts` | MCP without a key sees only the bundles a guest sees |
| `test/plugin-visibility.test.ts` | an approved plugin of a hidden bundle missing from the list, the marketplace and the files for a guest, there for a user |
| `test/reading.test.tsx` | a page in the reading view: embeds, hazards, also of another bundle, and how often a request reads bundle, outline and files |
| `test/plugin-server.test.ts` | opt-in HTTP and browser checks on the standalone build |
| `test/releases.test.ts` | approval, interrupted writes, withdrawal, retention and rollback |
| `src/lib/plugins.ts` | the marketplace of the instance and what the route of the plugins loads: `MARKETPLACE_NAME`, `MARKETPLACE_TITLE`, `marketplaceOf`, `loadPlugins` |
| `src/app/plugins/page.tsx`, `src/app/api/plugin-files/[file]/route.ts` | the page of the plugins with the commands for Claude Code and Codex, and their files |
| `src/lib/paging.ts` | one page of a list of twenty, for the pages of a tag and of a type: `PER_PAGE`, `pageOfList`; tested in `test/paging.test.ts` |
| `src/lib/tag-scope.ts` | the scope of a tag page (bundle, folder or all): `TagScope`, `tagScope` |
| `src/lib/search-scope.ts` | the folders and bundles of a search from an address, and the choices for `ScopePicker`: `Scope`, `readScope`, `scopeOptions` |
| `src/i18n/en.ts`, `de.ts`, `server.ts` | the texts and the language: `en`, `Texts`, `de`, `LOCALE_COOKIE`, `localeOf`, `getLocale`, `getTexts`, `texts` |
| `src/components/tiles.tsx` | `folderExtent`, `contentsText`, `CoverPiece`, `pieceOf`, `Cover` (the image of a bundle or its drawn cover), `FolderGrid`, `BundleGrid` (the tiles of the start page and of a folder page) |
| `src/components/bundle-home.tsx` | `BundleHome`, the start page of a bundle: the path through its folders, the button that features it for the admin, the head beside the cover, the contents as chapters, maps, comments and plugins, and the column with its numbers, search and views |
| `src/components/feature-toggle.tsx` | `FeatureToggle`, the button of the admin on the start page of a bundle that features it on the home page (client) |
| `src/components/reading-page.tsx` | `ReadingPage` in `ReadingLayout`, with the bar of the bundle (its title leading to its start page, the choice of maps) and its folders above the contents, the type and the tags of a page under its title, one row with every action of the page, and a place for the comments |
| `src/components/embeds.tsx` | `embedder`, which sets the embeds of a page in for the renderer |
| `src/lib/reading.ts` | what the reading view of a page needs, once per request: the views of its bundles, the sources of its pages, the moment, the concepts it takes in (`Reading`, `prepareReading`, `embeddedText`) |
| `src/lib/embed-view.ts` | the view of the embeds a reader chose, from the cookie `okf-embeds` |
| `src/components/hazards.tsx` | `PageHazards`, the hazards of a concept as boxes above its body |
| `src/app/bundles/[slug]/hazards/page.tsx` | the hazards of a bundle with the concepts each applies to |
| `src/components/comments.tsx` | the stars and the comment mode below a page: `Comments` |
| `src/components/bundle-choice.tsx` | `BundleChoice`, the form that picks a bundle for `/graph` and `/tags` |
| `src/components/graph-options.tsx` | `GraphOptions`, the boxes of `/graph` for index files, the log and pages without links, in effect at once (client) |
| `src/components/header-search.tsx` | `HeaderSearch`, the search of the header, the open bundle or folder chosen at first (client) |
| `src/app/settings/page.tsx` | the settings of the instance as tiles, for the admin |
| `src/components/language-switch.tsx`, `notices.tsx` | `LanguageSwitch`; `NotConfiguredNotice`, `EmptyNotice` |
| `src/app/` | `layout`, `page` (start), `folders/[id]`, `bundles/[slug]` (the start page of a bundle) with `read/[[...route]]`, `graph`, `tags` with `[tag]`, `types` with `[type]`, `search`, `about`, `welcome` with `welcome.css`, `not-found`, `actions`, `media/[slug]/[...path]/route`, `folder-image/[id]/route`, `api/graph/route`, `api/search/route`, `api/comments/route`, `api/comments/[id]/route`, `globals.css`; `account-actions`, `sign-in`, `account`, `users`, `favorites`, `comments`, `api/auth/[...all]/route`, `mcp/route`; `settings/styles` with `customize`, `style.js/route`, `api/style/route`, `api/styles/route`, `api/styles/[id]/route`; `llms.txt/route`, `agents.md/route`, `openapi.json/route`; `status`; `sync/route`; `settings/sources` with `actions`; `settings/folders` with `[id]` and `actions`; `settings/access` with `actions`; `settings/visibility` with `actions`; `layout` (the own style variant), `api/style/personal/route` |
| `public/illustrations/` | `folder.webp`, `bundle.webp`; `welcome/` with `home.webp`, `trust.webp`, `agents.webp` for the welcome page |
| `scripts/manual-screenshots.mjs` | the screenshots of `manuals/okf-viewer-documentation` and every one of the articles `manuals/introducing-okf-viewer` (`npm run screenshots`) |
| `scripts/component-screenshots.mjs` | the pictures of the components in `manuals/okf-ui-components/images/components/`, each in OKF and in Playground (`npm run screenshots:components`) |
| `scripts/load.mjs` | the load test: the production build on a synthetic library, times over HTTP, also during a rebuild (`npm run load`) |
| `scripts/viewer.mjs` | the quick start on one path, a bundle, a directory of bundles, a zip file or a library file (`npm run viewer -- <path>` in the root) |
| `test/app.test.ts`, `test/welcome.test.ts` | Vitest; the examples of the trust demonstration give their tiers |
| `e2e/library.spec.ts`, `e2e/phone.spec.ts`, `e2e/accounts.setup.ts`, `e2e/accounts.spec.ts`, `e2e/accounts.ts`, `e2e/ratings.spec.ts`, `e2e/styles.spec.ts`, `e2e/sources.spec.ts`, `e2e/git-source.spec.ts` (a Git source with a token, from its creation to its removal) with `e2e/git-host.ts` (`startGitHost`), `e2e/folders.spec.ts`, `e2e/extensions.spec.ts`, `e2e/guests.spec.ts`, `e2e/visibility.spec.ts` (the levels of a bundle for a guest, a user, an agent over MCP and the admin), `e2e/welcome.spec.ts`, `e2e/search-results.spec.ts` (the order of a hit, the line of the filters, the way back from a hit), `e2e/library/`, `e2e/welcome-seen.json` (the cookie of the first visit, for every test) | Playwright with axe, and the library they read |

## `examples/`

| File | What |
| --- | --- |
| `okf-acme-retail/`, `okf-ga4/`, `okf-stackoverflow/`, `okf-crypto-bitcoin/` | the example bundles of the OKF project, Apache 2.0, keys `x-` removed |
| `fina-s1/` | the bundle of a coffee machine, CC BY 4.0, keys `x-` removed |
| `okf-review-skills/` | three skills for reviewing a bundle, a plugin concept, their reference pages and a guide, with the profile, CC BY 4.0 |
| `fina-s2/` | the bundle of a variant of that machine with a steam boiler, made from `fina-s1/`, CC BY 4.0 |
| `fina-s1-scp/`, `fina-s2-scp/` | copies of `fina-s1/` and `fina-s2/` with the map `x-okf-scp` of the Structured Concept Profile; shared pages share their concept id |
| `fina-s1-scp-de/`, `fina-s2-scp-de/` | German translations of `fina-s1-scp/` and `fina-s2-scp/` as parallel bundles, with the same paths, images, concept ids, revisions and relations and the root language `de` |
| `fina-scp-combined/` | the four bundles above in one bundle, a folder for each, a shared page only once in the folder of the Fina S1, with a map for each former bundle in `maps/` |
| `LICENSE-APACHE-2.0`, `THIRD-PARTY.md`, `README.md` | licence, origins and changes, how to show them |
| `library.json` | a library file for `apps/bundle-viewer` with five folders, `../faulty-examples` and `../manuals` (collections) as further sources |
| `library-github.json` | the same library from GitHub, with the token in `OKF_SOURCE_OKFMONO` |

## `faulty-examples/`

| File | What |
| --- | --- |
| `faulty-okf/`, `faulty-okf-no-index/`, `faulty-scp/`, `faulty-scp-copy/`, `faulty-scp-root/` | bundles that break OKF or the profile on purpose; each page names the findings it should raise, CC BY 4.0 |
| `README.md` | what each breaks, how to show them, the licence |

## Tests

| File | What |
| --- | --- |
| `packages/okf-index/test/graph.test.ts` | the graph of a bundle and of a page |
| `packages/okf-index/test/recent.test.ts` | the pages by their last change |
| `packages/okf-index/test/profile.test.ts` | the Structured Concept Profile in the index |
| `packages/okf-index/test/view.test.ts` | the view of a bundle: one read of the outline, position, neighbours and breadcrumb, also with a map |
| `packages/okf-index/test/page-findings.test.ts` | the number of findings of one page against the list of its bundle |
| `packages/okf-index/test/tags.test.ts` | the tag cloud and the pages of a tag |
| `packages/okf-index/test/scope.test.ts` | the scope of a reader: a hidden bundle left out of every read |
| `packages/okf-index/test/type-pages.test.ts` | the concepts of a type |
| `packages/okf-index/test/okf-trust.test.ts` | tiers, staleness, replacements on the index of the fixtures |
| `packages/okf-index/test/search.test.ts` | the search |
| `packages/okf-index/test/words.test.ts` | the slips between two words |
| `tests/search-quality.test.ts`, `tests/search-questions.ts` | 60 searches of readers and how often a right page is among the first five hits |
| `packages/okf-react/test/concept-panel.test.tsx` | the places of the panel "Concept" for the comment mode |
| `packages/okf-react/test/components.test.tsx` | findings, sources, navigation, "Linked from", search parts |
| `packages/okf-react/test/graph.test.tsx` | legend, list, notices, local graph and viewer before opening |
| `packages/okf-react/test/labels.test.ts` | the labels |
| `packages/okf-react/test/search-field.test.tsx` | the search before any click: the closed magnifier |
| `packages/okf-react/test/accounts.test.tsx` | the components of accounts and tokens |
| `packages/okf-accounts/test/accounts.test.ts` | roles, the first admin, accounts, the last admin, API keys, who sends a request, trusted origins, the sign-in limit per user name |
| `packages/okf-accounts/test/limits.test.ts` | the request limits and running MCP requests |
| `packages/okf-accounts/test/origins.test.ts` | the check of the origin outside the test mode of Better Auth |
| `packages/okf-accounts/test/self-service.test.ts` | signing up, the approval, a forgotten password, a new address, the captcha |
| `packages/okf-comments/test/comments.test.ts` | the checks, the roles, replies, states and the earlier table of the comments, and the comments of a hidden bundle |
| `packages/okf-mcp/test/browse.test.ts` | `search` without a query: order, total, limit, hidden bundles, and a location lookup only for the pages it answers |
| `packages/okf-mcp/test/mcp.test.ts` | the MCP server with modern and older clients, its comment tools, and reading without a key |
| `packages/okf-plugins/test/plugins.test.ts` | the zip file, the links of a body, the plugins, their files, the marketplaces, the instructions |
| `packages/okf-styles/test/styles.test.ts` | the variants, fonts, schema, CSS, script and storage |
| `packages/okf-next/test/paths.test.ts` | the addresses of accounts |
| `packages/okf-next/test/contract.test.ts` | the own address, llms.txt, OpenAPI, the instructions for agents |
| `packages/okf-next/test/mcp-comments.test.ts` | the comments of the MCP tools with real accounts |
| `packages/okf-next/test/version.test.ts` | the commit and the time of the build |
| `packages/okf-next/test/sync-route.test.ts` | `POST /sync`, its trusted origins and its limit |
| `packages/okf-next/test/mcp-route.test.ts` | the limit of MCP per agent account, and per address without a key |
| `packages/okf-next/test/mcp-public.test.ts` | the value of `OKF_MCP_PUBLIC` and the address of a request |
| `packages/okf-next/test/instance-env.test.ts` | trusted origins, limits, signing up, the mail server and the captcha from the environment, the texts of a message |
| `packages/okf-react/test/comment-list.test.tsx` | the address of the place of a comment |
| `packages/okf-react/test/comment-place.test.ts` | finding a place again by its excerpt |
| `packages/okf-next/test/comments-route.test.ts` | the routes of the comments, guests, their limit |
| `packages/okf-next/test/bundle-visibility.test.ts` | the levels of the bundles and what each role sees |
| `packages/okf-next/test/guest-access.test.ts` | the access of guests, the own style variant and its route |
| `apps/bundle-viewer/test/contract.test.ts` | the list of routes against the route files, the three descriptions |
| `packages/okf-react/test/tags.test.tsx` | the tag cloud and the pages of a tag |
| `packages/okf-react/test/reading.test.tsx` | the components |
| `packages/okf/test/findings.test.ts` | codes, severities, conformance |
| `packages/okf/test/okf-bundle.test.ts` | reading a bundle, the outline |
| `packages/okf-scp/test/scp.test.ts` | the Structured Concept Profile |
| `packages/okf-scp/test/hazard-relation.test.ts` | the relation `has-hazard` |
| `packages/okf/test/okf-maps.test.ts` | the extension types and maps |
| `packages/okf/test/okf-embeds.test.ts` | embeds, their findings, the text of an embed, the resolved body |
| `packages/okf-scp/test/embed-language.test.ts` | an embed in another language than its page |
| `packages/okf/test/okf-hazards.test.ts` | hazards, their findings, the block `warning` |
| `packages/okf-index/test/hazards.test.ts` | hazards in the index, by relation and by link |
| `packages/okf/test/okf-examples.test.ts` | the fixtures and, with `OKF_TEST_BUNDLES`, the upstream bundles |
| `packages/okf/test/okf-metadata.test.ts` | the metadata model |
| `packages/okf/test/okf-resolve.test.ts` | the resolver |
| `packages/okf/test/okf-syntax.test.ts` | front matter, timestamps, actors |
| `packages/okf-sources/test/source.test.ts` | the list of sources |
| `packages/okf-sources/test/load.test.ts` | directory, zip and Git sources |
| `apps/bundle-viewer/test/app.test.ts` | the bundle viewer: configuration, library file, folders, addresses, reading and rebuilding, the library file of `examples/`, the scope of a search |
| `apps/bundle-viewer/test/concept.test.ts` | where `/concept/<id>` leads |
| `apps/bundle-viewer/test/settings-recovery.test.ts` | the library started on a restored backup: what each role sees, what guests may, the featured bundle; an older archive without `visibility.json` |
| `apps/bundle-viewer/test/background-index.test.ts` | the last version during a build, the change to the new one, a failed build, changes of the admin meanwhile |
| `apps/bundle-viewer/test/places.test.ts` | comments and ratings on the lasting identity of a page |
| `tests/examples.test.ts` | the bundles of `examples/`, without keys `x-`; the German translations against their English bundles and in one index with them; the faulty bundles with the codes each raises, alone and in the index |
| `tests/extensions.test.ts` | the extensions switched on and off, from the reader to the tools of MCP |
| `tests/sources.test.ts` | from a list of sources to the index |
| `apps/bundle-viewer/test/attention.test.ts` | what the overview of the settings reports, the note of the backup and when it is overdue (`src/lib/attention.ts`, `src/lib/backup.ts`) |
| `tests/backup.test.ts` | the note of each run for the viewer; the backup service once, its restore, the archives kept while backups fail; the service and `docker/backup.sh` with the same parts and every settings file |
| `tests/styles.test.ts` | the style sheet compiled with the Tailwind CLI, also with fonts and variants |
| `tests/load.test.ts` | the statements of an operation in a small and in a large bundle, and the synthetic library |
| `tests/package-graph.test.ts` | `context/package-graph.md` against the imports and every `package.json` |
| `tests/manuals.test.ts` | every bundle of `manuals/`: OKF 0.3, no finding, complete front matter, every page in its `index.md` |
| `tests/pipeline.test.tsx` | from a directory of bundles to a rendered page |

`test-support/plugins/measure.ts` measures standalone delivery under concurrent load.
`test-support/plugins/unzip.ts` reads ZIP entries for exporter and HTTP tests.
`test-support/synthetic-library.mjs`: `writeSyntheticBundle`, `writeSyntheticLibrary`, `MOST`, `COMMON`, `RARE`, `TYPE`.
`test-support/routes.ts`: `routeFiles`. `test-support/build-in-process.ts`: loaded before every test file, builds the index of the viewer without a thread. `test-support/helpers.ts`: `tempDir`, `cleanUp`, `CASE_SENSITIVE`, `writeFiles`, `makeBundle`, `FIXTURES`, `upstreamBundles`, `setIndex`, `PASSWORD`, `setAccounts`, `signInAs`, `idOf`.

## `docker/`

| File | What |
| --- | --- |
| `Dockerfile`, `Dockerfile.dockerignore` | the image of the bundle viewer from the standalone output |
| `build.sh` | builds the image with `COMMIT` and `BUILT_AT` |
| `compose.vps.yml` | the bundle viewer behind Traefik on a VPS, after the service `data-owner` |
| `compose.traefik.yml` | Traefik for a VPS without one |
| `vps.env.example`, `sources.env.example` | the templates of `docker/.env` and `docker/sources.env` |
| `compose.local.yml`, `local.env.example` | the viewer on one's own computer with Docker Desktop, and the template of its `.env` |
| `check-image.sh` | starts a built image, asks it for pages, backs up and restores; for the workflows `image.yml` and `release.yml` |
| `release-files.sh` | the zip file of a release with the Compose files, and the head of its notes |
| `backup.sh` | the backup of the data directory, through cron |
| `backup-loop.mjs` | the same as the service `backup` of `compose.vps.yml`, once at its start and then daily, or once with `--once`; old archives go only after a backup that succeeded |
| `library.json` | the empty seed of a library |

## Frame

`package.json` (workspaces, scripts), `package-lock.json`, `tsconfig.json`, `vitest.config.mts`, `eslint.config.mjs`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.nvmrc`, `.gitignore`, `.github/workflows/check.yml`, `.github/workflows/image.yml`, `.github/workflows/sync.yml`, `.github/workflows/windows.yml`, `.github/workflows/long.yml`, `.github/workflows/release.yml`, `.npmrc`, `.gitattributes`, `INSTALL.md`, `LICENSE`, `NOTICE`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `apps/README.md`, `knowledge/` (34 files), `manuals/` (two bundles: `henniokf-quickstart`, 12 pages and `images/`; `henniokf-manual`, 33 pages and `images/`, the screenshots of `scripts/manual-screenshots.mjs`).

## Reader interface additions (2026-12-13)

- `apps/bundle-viewer/src/lib/short-title.ts` reads an optional publisher title.
- `packages/okf-react/src/copy-id.tsx` copies a concept identifier and reports the result.
- `docs/ui-audit/` documents the interface before these changes.

The captures in `docs/ui-audit-2/after/` show the revised comment, layout and ratings flows.

The viewer keeps no reading history (decision 104). `src/lib/instance.ts`
drops the tables of the former history; `apps/bundle-viewer/e2e/reading-tools.spec.ts`
checks that none is offered.

The token blocks of the variants OKF and Playground and the rules for the attributes of a custom variant live in `packages/okf-styles/src/variants.css`.

`src/app/playful.css` holds the rules of the variant Playground, all under
`[data-style="playful"]`, and `src/components/play-art.tsx` the component
`PlayArt` for its illustrations in `public/play/`, hidden in every other
variant.

The viewer stores the featured selection through `src/lib/featured.ts`. `src/app/settings/featured-action.ts` holds `chooseFeatured()` for Settings and `toggleFeatured()` for the button on the start page of a bundle.
The settings form and home banner use `src/components/feature-settings.tsx`
and `src/components/panorama.tsx`, the bundle in focus as the head of the start page, on its cover.

`src/app/home.css` holds the rules of the start page of the library, of a
folder page and of the start page of a bundle: the tiles, the covers, the
dark head, the banner, the chapters and the column beside them.
The tests in `e2e/styles.spec.ts` exercise a custom variant, narrow screens,
search and accessibility.
