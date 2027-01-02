# Inventory: the components and style variants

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
| `findings.tsx` | findings by severity and by bundle; of one bundle by file, with filter, counts and the table of bundles | `FindingItem`, `FindingGroups`, `FindingsByBundle`, `FindingsByFile`, `CoverageBars`, `OlderVersions`, `FindingFilter`, `FindingFilterValue`, `filterFindings`, `FindingCounts`, `FindingSummary`, `FindingSummaryRow`, `findingSectionId`, `WHOLE_BUNDLE` |
| `front-matter.tsx` | the raw front matter | `AllFrontMatter` |
| `graph-canvas.tsx` | the drawing with Sigma.js (client) | `GraphCanvasProps`, `LABELS_ALL`, `nodeSize`, `iterations`, `GraphCanvas` |
| `graph-parts.tsx` | legend and list of a graph | `GraphLegend`, `GraphList` |
| `graph-view.tsx` | the graph of a bundle with notices | `GraphView` |
| `head-line.tsx` | the head line of a page | `HeadLinePage`, `HeadLine` |
| `i18n.ts` | languages, Intl tags, format() | `LOCALES`, `Locale`, `DEFAULT_LOCALE`, `INTL_LOCALE`, `isLocale`, `toLocale`, `format`, `languageName` |
| `icons.tsx` | line icons | `PersonIcon`, `GroupIcon`, `GearIcon`, `ToolIcon`, `ReviewedIcon`, `ConfirmedIcon`, `UnverifiedIcon`, `ClockIcon`, `ArchiveIcon`, `DraftIcon`, `SpeechIcon`, `CloseIcon`, `PinIcon`, `BookIcon`, `LanguagesIcon`, `GraphIcon`, `TagIcon`, `TypeIcon`, `FindingIcon`, `PaletteIcon` |
| `icon-height.ts` | up to which height an image in a sentence is an icon by default | `ICON_HEIGHT` |
| `image-viewer.tsx` | the dialog for images of a page body and links to images (client) | `VIEWER_IMAGES`, `VIEWER_LINKS`, `ImageViewer` |
| `labels-de.ts` | the German labels | `okfDe` |
| `labels-en.ts` | the English labels and their type | `okfEn`, `OkfLabels` |
| `concept-panel.tsx` | the panel "Concept" of a page under the Structured Concept Profile, the notice of a newer revision | `ConceptPanel`, `NewerRevisionNotice`, `CopyCommentCount`, `conceptPlaceId` |
| `linked-from.tsx` | the panel "Linked from" | `LinkedFrom` |
| `local-graph.tsx` | the panel of the local graph, or without it filling its parent (client) | `LocalGraph` |
| `page-panel.tsx` | the panel of a page with Overview, Connections and Technical, over the page or pinned (client) | `PagePanel`, `PagePanelButton`, `PagePanelLink`, `PagePanelLabels`, `PAGE_PANEL_WIDE`, `PAGE_PANEL_STAYS`, `PAGE_PANEL_THREAD_ID`, `useWide`, `usePagePanelDocked` |
| `page-panel-state.ts` | the state of the panel of a page and `revealElement` (client) | `usePagePanel`, `openPagePanel`, `closePagePanel`, `showPagePanelView`, `pinPagePanel`, `revealElement`, `enterPagePanel`, `openThread`, `closeThread`, `threadAt`, `pagePanelPlace`, `usePagePanelFold`, `setPagePanelFold`, `keepPagePanelScroll`, `restorePagePanelScroll` |
| `kept-details.tsx` | a `<details>` of the panel that stays as the reader left it from page to page (client) | `KeptDetails` |
| `tags.tsx` | the tag cloud, the cloud of the types and the pages of a tag or a type, the type and the tags of a page as chips | `TagCloud`, `TypeCloud`, `TaggedPages`, `PageTags` |
| `embed-frame.tsx` | the frame of a text set in from another concept, and the choice between the embeds set in and the links | `EmbedFrame`, `EmbedLabels`, `EmbedViewSwitch`, `EmbedView`, `isEmbedView` |
| `collapsible-hazards.tsx` | (client) makes the signal word panel of every safety message a switch while the style variant asks for it | `CollapsibleHazards` |
| `hazard-box.tsx` | the box of a safety message, drawn by the style sheet in the forms subtle, `iso` and `ansi` | `HazardLabels`, `HazardBox` |
| `heading.tsx` | a heading of any level, below the sixth with `aria-level` | `Heading` |
| `markdown.tsx` | the renderer of a body, with the alerts of GitHub and small images in their line | `RenderContext`, `RenderLabels`, `ALERT_KINDS`, `AlertKind`, `headingId`, `placeId`, `OkfMarkdown` |
| `markers.tsx` | compact markers and their words | `CompactMarkers`, `outlineSuffix` |
| `media-view.ts` | the shape of a file to embed or link | `MediaView` |
| `page-curl.ts` | the paper that rolls away on the pictures of a view transition: the crease at a moment, the keyframes (client) | `curlAt`, `prepareCurl`, `playCurl` |
| `page-turn.tsx` | the leaf that turns with previous and next: the view transition around the view of a page and the link that starts it (client) | `PageTurn`, `TurnLink` |
| `unfold.tsx` | a part of a page that unfolds when it opens and folds when it closes (client) | `Unfold` |
| `navigation.tsx` | breadcrumb, previous and next, related pages, table of contents | `Breadcrumbs`, `PageNeighbours`, `RelatedPage`, `RelatedPages`, `TableOfContents` |
| `reading-layout.tsx` | the reading view with the folding contents, the drawer and the panel of the page (client) | `ReadingLayout`, `ReadingLayoutLabels` |
| `page-head.tsx` | the head of a page that stays while the text scrolls and folds to a line (client) | `PageHead`, `PageHeadLabels` |
| `path-field.tsx` | a path field as link or text | `Lookup`, `PathFieldView` |
| `search-field.tsx` | the search of a header: magnifier, panel, suggestions, "Search in" (client) | `SearchSuggestion`, `SearchScope`, `Magnifier`, `SearchField` |
| `search-scope.tsx` | "Search in": the choice of folders and bundles as chips and a list (client) | `ScopeFolder`, `ScopeBundle`, `ScopeOptions`, `ScopeChoice`, `NO_SCOPE`, `scopeQuery`, `ScopePicker` |
| `header-menu.tsx` | the menu of a header with groups that open as a small list, behind a button on a phone (client) | `MenuLink`, `MenuGroup`, `MenuItem`, `HeaderMenuLabels`, `HeaderMenu` |
| `search-results.tsx` | the parts of a search page; a hit leads with its title | `Excerpt`, `ResultCount`, `countText`, `scopeWords`, `BundleFilter`, `SearchFacets`, `ActiveFilters`, `activeFilters`, `FILTER_FIELDS`, `WiderSearch`, `SearchHits`, `Paging` |
| `sources.tsx` | the list of sources and their state | `SourceList` |
| `status.tsx` | the rows of `/status` and "Read now" (client) | `StatusRow`, `StatusRows`, `ReadState`, `ReadAction`, `ReadNowButton` |
| `folder-manager.tsx` | the forms of the folders for the admin (client) | `FolderState`, `FolderAction`, `ParentChoice`, `BundleChoice`, `LibraryTitleForm`, `NewFolder`, `NameForm`, `DescriptionForm`, `MoveForm`, `ImageForm`, `LayoutForm`, `BundlesForm`, `Orphaned`, `DeleteForm` |
| `source-manager.tsx` | the sources of a library for the admin (client) | `SourceState`, `SourceAction`, `SourceView`, `SourceManager` |
| `place-style.tsx` | the variant of a place while one of its pages shows (client) | `PlaceStyle` |
| `style-state.ts` | the variant on the page (client) | `STYLE_API`, `rememberCustom`, `forgetCustom`, `setShellDefaults`, `rememberGeneral`, `leavePlace`, `useStyle`, `showStyle`, `showDraft`, `chooseStyle`, `choosePersonalStyle` |
| `style-dialog.tsx` | the dialog of choice and editor (client) | `StyleDialog` |
| `style-choice.tsx` | the choice of the variant, for everyone and for oneself (client) | `StyleSample`, `StyleChoice`, `PersonalStyleChoice` |
| `style-editor.tsx` | the editor of a custom variant (client) | `StyleEditor` |
| `style-customize.tsx` | the editor on its page, only in the browser (client) | `StyleCustomize` |
| `styles.css` | the shared style sheet for Tailwind CSS 4 | tokens `--*-okf-*`, classes `okf-*` |
| `tier-badge.tsx` | the badge of a tier (client) | `TierIcon`, `TierBadge` |
| `time.tsx` | an instant in UTC | `formatInstant`, `Instant` |
| `trust.tsx` | badges, banners, notices, sources and provenance panels | `PROVENANCE_ID`, `SOURCES_ID`, `ActorView`, `Badges`, `DeprecatedBanner`, `StaleNotice`, `ChangedSource`, `SourceChangedNotice`, `SourceCredibility`, `SourcesPanel`, `ProvenancePanel` |

## `@okfmono/okf-styles`

| Module | What | Exports |
| --- | --- | --- |
| `style.ts` | the variants, the values of a custom one, CSS, attributes, script, contrast; pure | `HEADER_PARTS`, `HeaderPart`, `TILE_FRAMES`, `TileFrame`, `ShippedStyle`, `StyleId`, `DEFAULT_STYLE`, `OKF_STYLE`, `registerStyles`, `shippedStyles`, `isStyle`, `shippedStyle`, `COLOUR_GROUPS`, `COLOURS`, `ColourKey`, `HEADER_COLOURS`, `HeaderColourKey`, `BADGE_COLOURS`, `BadgeColourKey`, `BADGE_SHAPES`, `BadgeShape`, `BADGE_FILLS`, `BadgeFill`, `BADGE_CASES`, `BadgeCase`, `BUTTON_SHAPES`, `ButtonShape`, `SHELL_TEXTS`, `ShellTextKey`, `ShellTexts`, `SHELL_ATTRIBUTE`, `FONT_ROLES`, `FontRole`, `WEIGHTS`, `READING_WIDTHS`, `LIMITS`, `COLOUR`, `StyleValues`, `StyleInput`, `CustomStyle`, `isCustomId`, `PROPERTIES`, `styleCss`, `ATTRIBUTES`, `styleAttributes`, `shellTexts`, `applyShellTexts`, `applyStyle`, `PERSONAL_STYLE_COOKIE`, `styleScript`, `contrast` |
| `layout.ts` | the contract of a layout: the schema of `layout.json`, the inheritance from the standard, its tokens, its contrast; pure | `LAYOUT_INTERFACE`, `LAYOUT_COLOURS`, `LayoutColour`, `LAYOUT_HEADER_COLOURS`, `LayoutHeaderColour`, `LayoutPicture`, `LayoutFont`, `LayoutFrame`, `FONT_SUBSETS`, `layoutFontFamily`, `LayoutPlaces`, `layoutManifest`, `LayoutManifest`, `missingInStandard`, `ResolvedLayout`, `resolveLayout`, `layoutTokens`, `layoutStyle`, `LEAST_CONTRAST`, `layoutContrast`, `weakContrasts` |
| `fonts.ts` | the font catalogue | `FONT_KINDS`, `FontKind`, `Font`, `DIDOT_STACK`, `SYSTEM_STACK`, `FONTS`, `FontKey`, `FONT_KEYS`, `font` |
| `store.ts` | the custom variants and the choice in a directory | `StyleRejected`, `StylesConfig`, `configureStyles`, `clearStylesConfig`, `customStyles`, `saveStyle`, `deleteStyle`, `chosenStyle`, `defaultStyle`, `StyleOrigin`, `AppliedStyle`, `appliedStyle`, `appliedShellTexts`, `knownStyle`, `setChosenStyle` |
| `fonts.css`, `variants.css` | `@font-face` of the three fonts; the token block of OKF and the rules of header and headings | |
| `fonts/` | the woff2 files of Inter, Space Grotesk, JetBrains Mono, each with `OFL.txt`; `README.md` | |
