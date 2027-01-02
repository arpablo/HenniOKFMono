# Inventory: the viewer

## `apps/bundle-viewer`

| File | What |
| --- | --- |
| `src/lib/config.ts` | `OKF_LIBRARY`, `OKF_BUNDLE`, `OKF_DATA`, `OKF_REFRESH_SECONDS`: `LIBRARY_FILE`, `Config`, `REFRESH_SECONDS`, `NotConfigured`, `readConfig`, `dataDirectory` |
| `src/lib/instance.ts` | the accounts in the data directory: `ensureInstance`, `FALLBACK_URL` |
| `src/lib/library-file.ts` | the library file, with `unusable` when it cannot be taken as a whole: `LibraryFile`, `parseLibraryFile` |
| `src/lib/folders.ts` | folders: `FOLDER_LIMITS`, `Folder`, `outlineFolders`, `checkFolders`, `FolderTree`, `wayText`, `flat` |
| `src/lib/folder-store.ts` | the folders of `library.json` as the admin changes them, and the uploaded cover images: `FolderRejected`, `FOLDER_IMAGES`, `FOLDER_IMAGE_BYTES`, `storedFolders`, `createFolder`, `renameFolder`, `describeFolder`, `setFolderLayout`, `moveFolder`, `setFolderBundles`, `removeFolderBundle`, `setFolderImage`, `removeFolderImage`, `deleteFolder`, `TITLE_LENGTH`, `setLibraryTitle` |
| `src/lib/library.ts` | the library and its index: `FolderImage`, `ReadRun`, `LibraryState`, `WAIT_MS`, `RETAIN_MS`, `configureReading`, `currentLibrary`, `readNow`, `readSources`, `readChange`, `buildingSince`, `resetLibrary` |
| `src/lib/build-id.ts` | what names the build of the application, for the reuse of the index: `buildId` |
| `src/lib/index-builder.ts` | the build of the index in a worker thread: `IndexBuild`, `IndexBuilder`, `buildInWorker` |
| `src/lib/index-worker.ts` | the code of that thread |
| `src/lib/extensions.ts` | the extensions and the features of the viewer (ratings, related pages, pictures inside SVG files, the reader for maps, maps as e-books and as PDF, the page-turning effects, the checks against the declared and against earlier versions of OKF, which are off at first) the admin left on, in `extensions.json` of the data directory: `FEATURE_IDS`, `FeatureId`, `SWITCH_IDS`, `SwitchId`, `SwitchSet`, `isFeatureId`, `ExtensionRejected`, `initialSwitches` (`OKF_EXTENSIONS`), `readSwitches`, `readExtensions`, `switchExtension`, `readExtensionsNow`, `extensionActive`, `featureActive`, `extensionsKey` |
| `src/lib/display.ts` | how a text is shown, in `display.json` of the data directory: `MAX_ICON_HEIGHT`, `readIconHeight`, `setIconHeight`, `iconHeightNow` |
| `src/lib/store.ts` | `library.json` in the data directory, its seed and its sources: `SourceRejected`, `SEED_NOTE`, `PREVIOUS_LIBRARY`, `seeded`, `writeWhole`, `readStoredText`, `storedSources`, `SourceInput`, `EditableKind`, `saveSource`, `deleteSource` |
| `src/lib/one-bundle.ts` | the library of `OKF_BUNDLE`, with the bundle of `OKF_RULES` as a second source: `oneBundleLibrary`, `RULES_SOURCE` |
| `src/lib/check-bundle.ts` | the findings of the bundles at a path without a viewer, through `@okfmono/okf-producer/check`: `checkBundles`, `checkReport` |
| `src/lib/load.ts` | the state for a page: `Loaded`, `loadLibrary`, `bundleOf`, `onlyBundle` |
| `src/lib/findings.ts` | the findings as the application shows them: `pathHider`, `findingsOfBundle`, `findingRows`, `olderNotesOf`, `coverageOfBundle`, `findingFilter` |
| `src/lib/addresses.ts` | `bundleAddress`, `pageAddress`, `findingsAddress`, `conceptAddress`, `mapParam`, `PageGraph`, `pageGraphParam`, `pageGraphAddress`, `graphAddress`, `tagsAddress`, `tagAddress`, `typesAddress`, `typeAddress`, `mediaAddress`, `localGraphAddress`, `folderAddress`, `folderImageAddress`, `FOLDER_PHOTO`, `LIBRARY_PHOTO`, `SOURCES_PATH`, `FOLDERS_PATH`, `folderSettingsAddress` |
| `src/lib/images.ts` | `imageType` by the first bytes |
| `src/lib/shell.ts` | the texts of the shell without a custom variant: `shellDefaults` |
| `src/lib/welcome.ts` | the fixed parts of the welcome page: `WELCOME_PATH`, `WELCOME_COOKIE`, `WELCOME_COOKIE_VALUE`, `WELCOME_COOKIE_MAX_AGE`, `END_IMAGE`, `TIERS`, `CHAPTERS`, `ROLES`, `FIGURES`, `GROUPS`, `INSTALL_SECTION`, `INTRODUCTION`, `named`, `parts` |
| `src/lib/visits.ts`, `src/lib/visit-page.ts`, `src/app/api/visit/route.ts` | the daily counter in `visits.json`: `countVisit`, `visitSummary`, `isBot`, `VISITS_FILE`, `KEPT_DAYS`; `VISIT_PAGES`, `VISIT_PATH`, `FIRST_COOKIE` |
| `src/components/count-visit.tsx`, `src/components/visit-table.tsx` | `CountVisit` reports an opened page, `VisitTable` shows the days on `/status` |
| `test/visits.test.ts`, `e2e/visits.spec.ts` | the counter, its days and limits; the reports of a guest, an account and a new browser |
| `src/proxy.ts` | hands every page its address, rewrites legacy plugin files and handles the first visit: `proxy` leads `/` to `/welcome` once and sets `okf-welcome` and `okf-first`; `isPageRequest`, `config` |
| `src/lib/connect-guide.ts`, `src/app/connect.md/route.ts` | the instructions with which a language model connects itself to the viewer: `CONNECT_PATH`, `SERVER_NAME`, `connectPrompt`, `connectGuide` |
| `src/lib/install-guide.ts`, `src/app/install.md/route.ts` | the instructions with which a language model installs a viewer: `INSTALL_PATH`, `REPOSITORY`, `IMAGE`, `installPrompt`, `installGuide` |
| `src/lib/dev-origins.ts` | the hosts that may use the development server besides `localhost`: `devOrigins` |
| `src/lib/release-version.ts`, `version.txt`, `test/release-version.test.ts` | the version of an installation from the source code: `sourceVersion` |
| `test/install-guide.test.ts` | the questions of `/install.md` name no variable, its settings exist, its commands write what they say |
| `src/components/copy-prompt.tsx` | `CopyPrompt`, a sentence for a language model with a button that copies it (client) |
| `src/components/welcome-motion.tsx` | `WelcomeMotion`, the motion of the welcome page (client) |
| `src/lib/contract.ts` | the list of routes and the descriptions for agents: `ROUTES`, `contract` |
| `src/lib/concept.ts` | where `/concept/<id>` leads: `conceptChoice` |
| `src/components/plugin-install.tsx` | `SharePlugin` and `PluginInstall` for sharing the current link and choosing an installation guide |
| `src/lib/release-store.ts` | `releaseFiles` for the verified inventory and previews, `sourceBundles` and `versionBundles` for the bundles a version was made from, SQLite release snapshots, selection, retention, audit and catalog |
| `src/lib/release-admin.ts`, `src/app/settings/plugins/{page.tsx,actions.ts}` | review, approval and lifecycle changes with session and origin checks |
| `src/components/plugin-contents.tsx` | `PluginContents`, the links from a release to its plugin, its source and its skills |
| `src/lib/published-plugins.ts`, `src/app/plugins/[file]/[version]/[artifact]/route.ts` | approved listings, `pluginLanding`, catalogs and ZIP downloads |
| `src/app/plugins/[file]/page.tsx`, `install.json/route.ts`, `install.md/route.ts` | approved plugin page and installation documents |
| `test/plugin-recovery.test.ts` | approval as an admin, collisions, source changes, backup, restore, a full database and the loopback origin |
| `test/plugin-approve.ts` | helper: approves every candidate that passed its review |
| `src/components/plugin-access.tsx` | `PluginAccess` shows MCP requirements for a download |
| `src/lib/published-skills.ts` | the skills of the approved plugins for MCP and the address of the instructions for the plugins: `publishedSkills`, `publishedSkillsUrl` |
| `test/published-skills.test.ts` | the skills over MCP with the client of the SDK: approval, digests, visibility, one copy per skill |
| `test/plugin-mcp.test.ts` | offline references, live reads, stale index and revocation |
| `test/mcp-public.test.ts` | MCP without a key sees only the bundles a guest sees |
| `test/plugin-visibility.test.ts` | an approved plugin of a hidden bundle, or with a skill or reference from one, also after it left the library, missing from the list, the marketplace and the files for a guest, there for a user |
| `test/reading.test.tsx` | a page in the reading view: embeds, hazards, also of another bundle, and how often a request reads bundle, outline and files |
| `test/related.test.ts` | which pages may stand below a page as related, and how they are listed |
| `test/plugin-server.test.ts` | opt-in HTTP and browser checks on the standalone build |
| `test/releases.test.ts` | approval, interrupted writes, withdrawal, retention and rollback |
| `src/lib/plugins.ts` | the marketplace of the instance and what the route of the plugins loads: `MARKETPLACE_NAME`, `MARKETPLACE_TITLE`, `marketplaceOf`, `loadPlugins` |
| `src/app/plugins/page.tsx`, `src/app/api/plugin-files/[file]/route.ts` | the page of the plugins with the commands for Claude Code and Codex, and their files |
| `src/lib/paging.ts` | one page of a list of twenty, for the pages of a tag and of a type: `PER_PAGE`, `pageOfList`; tested in `test/paging.test.ts` |
| `src/lib/tag-scope.ts` | the scope of a tag page (bundle, folder or all): `TagScope`, `tagScope` |
| `src/lib/search-scope.ts` | the folders and bundles of a search from an address, and the choices for `ScopePicker`: `Scope`, `readScope`, `scopeOptions` |
| `src/i18n/en.ts`, `de.ts`, `server.ts` | the texts and the language: `en`, `Texts`, `de`, `LOCALE_COOKIE`, `localeOf`, `getLocale`, `getTexts`, `texts` |
| `src/components/tiles.tsx` | `folderExtent`, `contentsText`, `CoverPiece`, `pieceOf`, `Cover` (the image of a bundle, or its initials over the picture `bundle-tile` or a drawn ground), `FolderGrid`, `BundleGrid` (the tiles of the start page and of a folder page) |
| `src/components/tile-size.tsx` | `TileSize`, the slider for the size of the tiles, and `TileArea`, the part of a page whose tiles follow it (client) |
| `src/lib/tile-size.ts` | the steps of that size and their cookie: `TILE_STEP_COOKIE`, `TILE_STEPS`, `readTileStep`; tested in `test/tile-size.test.ts` |
| `src/components/bundle-home.tsx` | `BundleHome`, the start page of a bundle: the path through its folders, the button that features it for the admin, the head beside the cover, the contents as chapters, maps, comments and plugins, and the column with its numbers, search and views |
| `src/components/feature-toggle.tsx` | `FeatureToggle`, the button of the admin on the start page of a bundle that features it, or one of its maps, on the home page (client) |
| `src/components/switch-section.tsx` | a section of settings that folds, and a row with its explanation behind "?", with a toggle or a number: `SwitchSection`, `SwitchRow`, `NumberRow` |
| `src/components/reading-page.tsx` | `ReadingPage` in `ReadingLayout`, with the bar of the bundle (its title leading to its start page, the choice of maps) and its folders above the contents, the type and the tags of a page under its title, one row with every action of the page, and a place for the comments |
| `src/app/bundles/[slug]/reader/[[...route]]/{page,actions}.tsx` | the reader of a map or an index and the action that fetches the texts of its concepts: `readConcepts` |
| `src/app/bundles/[slug]/ebook/[[...route]]/route.ts` | a map or an index as an e-book to download |
| `src/app/bundles/[slug]/print/[[...route]]/route.ts` | a map or an index laid out in pages, to print or to save as a PDF |
| `src/lib/print-document.ts` | the print view as an HTML document of its own: `printDocument`, `PRINT_CSP`, `PAGED` |
| `src/lib/print-layout.ts` | paper, margins, type and parts of the pages, read from and written to an address, and their style sheet: `PrintLayout`, `DEFAULT_PRINT_LAYOUT`, `LIMITS`, `readPrintLayout`, `writePrintLayout`, `sheet`, `paperSize`, `printStyles`, `PRINT_FONTS` |
| `src/lib/print-default.ts` | the layout every PDF starts with, in `print.json`: `readPrintDefault`, `setPrintDefault` |
| `src/app/settings/print/page.tsx`, `actions.ts` | this layout for the admin, `setPrintLayoutAction` |
| `src/components/print-layout-form.tsx` | its form with the sketch of two pages: `PrintLayoutForm` |
| `public/print/` | the script of the print view, Paged.js and the fonts, with their origin in `README.md` |
| `src/components/map-ebook.tsx` | the book of a map from its reader, for the e-book and the print view: `mapBook`, `mapEbook`, `languageOf` |
| `src/lib/ebook-markup.ts` | the elements of server components as plain nodes and as XHTML: `Element`, `Markup`, `element`, `toMarkup`, `elements`, `escapeXml`, `writeMarkup` |
| `src/lib/epub.ts` | a book as an EPUB file and its name: `Book`, `BookEntry`, `writeEpub`, `bookName`, `bookDisposition` |
| `src/lib/media-file.ts` | a file of a bundle the visitor may see, for the media route and the books: `mediaFile` |
| `src/components/map-reader.tsx` | `MapReader`, the outline of a map with concepts to open and close (client) |
| `src/components/map-concept.tsx`, `src/components/concept-text.tsx` | `MapConcept`, one concept read as the visitor may see it, and `ConceptText`, its text below the heading of its entry |
| `src/lib/open-map.ts` | a map, or an index as one, with its bundle, entries and anchors, once per request: `openMap` |
| `src/lib/map-reader.ts`, `src/lib/reader-entries.ts` | the outline of a map with levels and IDs (`readerEntries`), and its type and list for server and browser (`ReaderEntry`, `INSIDE`, `flatEntries`) |
| `src/components/embeds.tsx` | `embedder`, which sets the embeds of a page in for the renderer |
| `src/lib/reading.ts` | what the reading view of a page needs, once per request: the views of its bundles, the sources of its pages, the moment, the concepts it takes in (`Reading`, `prepareReading`, `turnTo`, `embeddedText`) |
| `src/lib/related.ts` | the related pages of a page, up to three of its bundle: as rows for MCP, and as the reading page lists them below the text (`relatedRows`, `relatedPages`, `RELATED_PAGES`) |
| `src/lib/embed-view.ts` | the view of the embeds a reader chose, from the cookie `okf-embeds` |
| `src/lib/shared-bundle.ts` | one bundle that counts for the whole library and the bundles left out, in a file of the data directory | `SharedBundle`, `sharedBundle` |
| `src/lib/rules.ts` | the bundle with the shared rules and the bundles left out, in `rules.json` | `readSharedRules`, `setSharedRules`, `rulesChoice` |
| `src/lib/changes-viewer.ts` | who may change how the viewer works, the admin or the person at the desktop application | `changesTheViewer` |
| `src/lib/desktop-rules.ts` | the bundle the desktop application loads for its rules, also for its MCP server | `isRulesBundle`, `DESKTOP_RULES` |
| `src/components/desktop-history.tsx` | the arrows back and forward in the header of the desktop application | `DesktopHistory` |
| `src/components/desktop-rules.tsx` | the buttons of the desktop application that load or remove it | `DesktopRules` |
| `src/components/shared-bundle-form.tsx` | the form that chooses such a bundle, for the vocabulary and the rules | `SharedBundleForm` |
| `src/app/settings/rules/page.tsx` | the shared rules for the admin, and every rule in force |
| `src/lib/vocabulary.ts` | the shared vocabulary and the bundles left out, in `vocabulary.json` | `readSharedVocabulary`, `setSharedVocabulary`, `vocabularyChoice` |
| `src/components/definitions.tsx` | `Definitions`, what a type or a tag means, above the list of its pages |
| `src/app/settings/vocabulary/page.tsx` | the shared vocabulary for the admin, and what is not unified |
| `src/components/hazards.tsx` | `PageHazards`, the hazards of a concept as boxes above its body |
| `src/app/bundles/[slug]/hazards/page.tsx` | the hazards of a bundle with the concepts each applies to |
| `src/components/comments.tsx` | the stars and the comment mode below a page: `Comments` |
| `src/components/bundle-choice.tsx` | `BundleChoice`, the form that picks a bundle for `/graph` and `/tags` |
| `src/components/graph-options.tsx` | `GraphOptions`, the boxes of the graph of a bundle for index files, the log and pages without links, in effect at once (client) |
| `src/components/page-graph.tsx` | `PageGraphStage`, the graph of a page or of its bundle in place of the text |
| `src/lib/graph-choice.ts` | `graphChoice`, what the graph of a bundle shows, from the address |
| `src/components/header-search.tsx` | `HeaderSearch`, the search of the header, the open bundle or folder chosen at first (client) |
| `src/app/settings/page.tsx` | the settings of the instance as tiles, for the admin |
| `src/components/language-switch.tsx`, `notices.tsx` | `LanguageSwitch`; `NotConfiguredNotice`, `EmptyNotice` |
| `src/app/` | `layout`, `page` (start), `folders/[id]`, `bundles/[slug]` (the start page of a bundle) with `read/[[...route]]`, `graph`, `tags` with `[tag]`, `types` with `[type]`, `search`, `about`, `welcome` with `welcome.css`, `not-found`, `actions`, `media/[slug]/[...path]/route`, `folder-image/[id]/route`, `api/graph/route`, `api/search/route`, `api/comments/route`, `api/comments/[id]/route`, `globals.css`; `account-actions`, `sign-in`, `account`, `users`, `favorites`, `comments`, `api/auth/[...all]/route`, `mcp/route`; `settings/styles` with `customize`, `style.js/route`, `api/style/route`, `api/styles/route`, `api/styles/[id]/route`; `llms.txt/route`, `agents.md/route`, `openapi.json/route`; `status`; `sync/route`; `settings/sources` with `actions`; `settings/folders` with `[id]` and `actions`; `settings/viewer` with `actions` (guests and extensions); `settings/visibility` with `actions`; `layout` (the own style variant), `api/style/personal/route` |
| `src/components/layout-image.tsx`, `layout-picture.tsx` | `LayoutImage`, the picture of the layout for a place; `LayoutPicture`, its part in the browser, which follows `data-style` (client) |
| `src/lib/applied-layout.ts` | the pictures of a place in every layout and the layout that applies: `picturesOf`, `PlacedPicture`, `PlacedPictures`, `appliedLayout`; `placeLayout`, the layout of the bundle or folder a request shows; `placesHaveLayouts` |
| `src/lib/place.ts`, `place-header.ts`, `bundle-layout.ts` | which bundle or folder an address shows and which layout it has: `placeOf`, `layoutOfPlace`, `somePlaceHasLayout`; `ADDRESS_HEADER`; `BUNDLE_LAYOUT_KEY`, `bundleLayout` |
| `src/components/place-layout.tsx` | `PlaceLayout`, which keeps that layout from page to page |
| `src/lib/layout-files.ts` | `LAYOUT_FILES`, the imports of every manifest and picture under `layouts/`, written by `npm run layouts` (`scripts/layout-files.ts`, `layoutFiles`) |
| `scripts/manual-screenshots.mjs` | the screenshots of `manuals/okf-viewer-documentation` and every one of the articles `manuals/introducing-okf-viewer` (`npm run screenshots`) |
| `scripts/component-screenshots.mjs` | the pictures of the components in `manuals/developer-handbook/images/components/`, each in OKF and in Playground (`npm run screenshots:components`) |
| `scripts/load.mjs` | the load test: the production build on a synthetic library, times over HTTP, also during a rebuild and after a restart (`npm run load`) |
| `scripts/viewer.mjs` | the quick start on one path, a bundle, a directory of bundles, a zip file or a library file (`npm run viewer -- <path>` in the root) |
| `scripts/check-bundle.mjs` | the check of bundles from the command line (`npm run check-bundle -- <path>` in the root) |
| `test/app.test.ts`, `test/welcome.test.ts`, `test/ebook.test.tsx` (a map as an e-book and in the print view), `test/print-layout.test.ts` (the layout of a PDF and its default) | Vitest; the examples of the trust demonstration give their tiers |
| `e2e/library.spec.ts`, `e2e/map-reader.spec.ts` (the reader of a map), `e2e/page-head-stays.spec.ts` (the head that stays), `e2e/page-turn.spec.ts` (the leaf that turns, the concept that unfolds), `e2e/phone.spec.ts`, `e2e/accounts.setup.ts`, `e2e/accounts.spec.ts`, `e2e/accounts.ts`, `e2e/ratings.spec.ts`, `e2e/styles.spec.ts`, `e2e/sources.spec.ts`, `e2e/git-source.spec.ts` (a Git source with a token, from its creation to its removal) with `e2e/git-host.ts` (`startGitHost`), `e2e/service-source.spec.ts` (a web service with a token, from its creation over the release of its bundle to its removal), `e2e/folders.spec.ts`, `e2e/extensions.spec.ts`, `e2e/guests.spec.ts`, `e2e/visibility.spec.ts` (the levels of a bundle for a guest, a user, an agent over MCP and the admin), `e2e/welcome.spec.ts`, `e2e/search-results.spec.ts` (the order of a hit, the line of the filters, the way back from a hit), `e2e/library/`, `e2e/welcome-seen.json` (the cookie of the first visit, for every test) | Playwright with axe, and the library they read |

## Reader interface additions (2026-12-13)

- `apps/bundle-viewer/src/lib/short-title.ts` reads an optional publisher title.
- `packages/okf-react/src/copy-id.tsx` copies a concept identifier and reports the result.
- `docs/ui-audit/` documents the interface before these changes.

The captures in `docs/ui-audit-2/after/` show the revised comment, layout and ratings flows.

The viewer keeps no reading history (decision 104). `src/lib/instance.ts`
drops the tables of the former history; `apps/bundle-viewer/e2e/reading-tools.spec.ts`
checks that none is offered.

`layouts/okf/`, `layouts/playful/`, `layouts/hippo/`, `layouts/cortex/`, `layouts/cookbook/` and `layouts/terracotta/` are the layouts
after the contract (decision 139), each with `layout.json` and `images/`,
Playground, Hippo, Cortex, Cookbook and Terracotta also with their rules in `layout.css`; `okf` is the
standard, whose tokens stand in `variants.css` of `@okfmono/okf-styles`.
`src/lib/layouts.ts` holds the places for pictures and the classes a
layout may address (`STANDARD_LAYOUT`, `LAYOUT_PLACES`, `LayoutPlace`,
`ViewerLayout`, `LAYOUT_CLASSES`, `LAYOUT_PICTURE_CLASSES`),
`scripts/layout-check.ts` the check of the folders (`checkLayouts`,
`sheetFaults`, `signalColours`, `CheckedLayouts`, `PICTURE_LIMIT`, `FONT_LIMIT`).
`scripts/layout-files.ts` (`layoutFiles`, `layoutSheet`) gives the two
files that `npm run layouts` writes: `src/lib/layout-files.ts` and
`src/app/layouts.css`, the imports of the rules and the tokens of each
layout. `src/lib/shipped-layouts.ts` (`RESOLVED_LAYOUTS`,
`SHIPPED_LAYOUTS`) registers the layouts as style variants when it is
imported, which `src/lib/instance.ts` does. `layout-template/` is the
template of a new layout, which `scripts/new-layout.mjs` copies
(`npm run new-layout`).

`src/components/auth-stage.tsx` (`AuthStage`) and `src/app/auth.css` hold the
stage of the sign-in, the sign-up and the pages of a password: the picture
of the layout and the form as a card before it.

The viewer stores the featured selection, a bundle or one of its maps, through `src/lib/featured.ts` (`Featured`, `featureKey`, `readFeatured`, `setFeatured`). `src/lib/map-entry.ts` holds `mapEntry()`, the way into a map with its description and number of pages, for its card and for the home banner. `src/app/settings/featured-action.ts` holds `chooseFeatured()` for Settings and `toggleFeatured()` for the buttons on the start page of a bundle.
The settings form and home banner use `src/components/feature-settings.tsx`
and `src/components/panorama.tsx`, the bundle or map in focus as the head of the start page, on the cover of the bundle.

`src/app/home.css` holds the rules of the start page of the library, of a
folder page and of the start page of a bundle: the tiles, the covers, the
dark head, the banner, the chapters and the column beside them.
The tests in `e2e/styles.spec.ts` exercise a custom variant, narrow screens,
search and accessibility.

## `apps/obsidian-okf`

| Module | What | Exports |
| --- | --- | --- |
| `src/main.ts` | the command `npm run obsidian` | |
| `src/converter.ts` | the converter: the pages and the `index.md` of every folder | `obsidian` |
| `src/vault.ts` | the notes and files of a vault, their names in the bundle, what a link leads to | `Note`, `Vault`, `Report`, `readVault` |
| `src/config.ts` | the file `obsidian-okf.json` of a vault: reading and checking it, marks, types, maps, the time of the last change, which `index.md` is a page | `CONFIG_FILE`, `DEFAULT_TYPE`, `ORIGIN_KEY`, `Config`, `parseConfig`, `configOf`, `keyOf`, `isIn`, `missingPlaces`, `property`, `firstOf`, `isPageOfItsOwn`, `isMarked`, `typeOf`, `dateIn`, `withoutFraction`, `modifiedAt` |
| `src/provenance.ts` | provenance and description of a page from the properties the configuration names | `Provenance`, `ProvenanceContext`, `provenanceOf`, `changedAfterReview`, `descriptionOf` |
| `src/body.ts` | the text of a note: links, embeds, callouts, comments, tags | `ConvertedBody`, `BodyContext`, `hrefTo`, `convertBody`, `tagsInText` |
| `src/properties.ts` | the properties of a note as front matter | `ID_PROPERTY`, `tagsIn`, `titleIn`, `convertProperties` |
| `src/ids.ts` | concept ids written into a vault | `IDS_USAGE`, `withId`, `idsCommand` |
| `example-vault/` | a small vault with everything the converter knows | |

## `apps/csv-okf`

| Module | What | Exports |
| --- | --- | --- |
| `src/main.ts` | the command `npm run csv` | |
| `src/table.ts` | reading a CSV file: delimiter, quotes, columns, rows with their line | `Row`, `Table`, `parseTable`, `keyOf` |
| `src/config.ts` | the file `csv-okf.json` beside a table: reading and checking it, also against the columns | `CONFIG_FILE`, `PROVENANCE_LISTS`, `MapRule`, `Config`, `parseConfig`, `configOf`, `withColumns` |
| `src/converter.ts` | the converter: a page per row, the maps and the `index.md` of every folder | `ORIGIN_KEY`, `csv` |
| `example-table/` | a small table with its configuration | |
