---
type: Package
title: "@okfmono/okf-react"
description: React components for a page of an OKF bundle and for the pages around it (findings, sources, navigation, the reading view with its folding contents, "Linked from", search results, the tag cloud, the graph, the image viewer, accounts with the user management, comments, and star ratings with the favorites), the shared style sheet for Tailwind CSS 4, the labels in English and German, and the rules the components keep.
tags: [package, react, rendering, i18n, trust, tailwind, graph, tags]
generated: { by: claude-code/2.1.347, at: "2026-12-16T15:30:00Z" }
---

# What it is for

`@okfmono/okf-react` renders what the other packages read: the body of a
page, the trust display, the contract card of an Attested
Computation, the head line and the front matter, and the parts that
several applications share around a page: the findings, the list of
sources, the breadcrumb with previous and next page and the table of
contents, the panel "Linked from", the parts of a search page, the tag
cloud and the list of the pages of a tag, the graph
of a bundle and the local graph of a page, and the image viewer, the forms of accounts and comments, and the choice and the editor of the style variants. The
components are server components of React 19 except `tier-badge`,
`graph-canvas`, `local-graph`, `copy-id`, `image-viewer`, `search-field`, `search-scope`, `header-menu`, `reading-layout`, `page-panel`, `page-panel-state`, `accounts`, `auth-client` and the modules `style-*`, which are client
components; they set class names `okf-*`, take every word from a set of
labels `t`, and get their look from the shared style sheet `styles.css`,
which needs Tailwind CSS 4.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `markdown` | the body as React elements: CommonMark with GFM, every link and image through the one resolver, footnotes kept and joined to sources, alerts of GitHub in the colour of their kind, a fenced block of the language `warning` as a `HazardBox` while `RenderContext.warningBlocks` is set, headings one level down with ids, element ids on the places of the body A paragraph that holds one link with the title `embed` and no more is handed to `RenderContext.embed`, which returns what stands in its place or null for the link, and `headingShift` moves the headings of a text set in further down | `OkfMarkdown`, `RenderContext`, `EmbedPlace`, `RenderLabels`, `ALERT_KINDS`, `AlertKind`, `headingId()`, `placeId()` |
| `trust` | badges, the deprecated banner, the notice "due for review", the sources panel and the provenance panel | `Badges`, `DeprecatedBanner`, `StaleNotice`, `SourcesPanel`, `ProvenancePanel`, `ActorView`, `SourceCredibility`, `PROVENANCE_ID`, `SOURCES_ID` |
| `tier-badge` | the badge of a trust tier that opens the provenance panel, through `revealElement` also where it stands in the panel of the page (client) | `TierBadge`, `TierIcon` |
| `concept-panel` | the panel "Concept" of a page under the OKF Structured Concept Profile. It shows the translations first, each named in the language of the interface (`locale`, through `Intl.DisplayNames`), then the concept id with a link to its places and a button that copies it (`copy-id`), revision and language, the relations by their name as seen from the page, "Also in" with the copies in other bundles and the number of their comments, and the translations by language (`pageRelations()`, `conceptCopies()`). For the comment mode the panel is an area of places (`data-comment-concept`): the translations, the copies, each relation and the technical details carry `data-comment-place` with an element ID from what they name (`conceptPlaceId()`, so that a relation keeps its ID when others come) and an excerpt in `data-comment-excerpt`. `NewerRevisionNotice` stands above the body when the concept has a higher revision elsewhere | `ConceptPanel`, `NewerRevisionNotice`, `CopyCommentCount`, `conceptPlaceId()` |
| `contract-card` | the card of an Attested Computation: runtime, parameters, computation, executor, attester, attestability | `ContractCard` |
| `head-line` | type, path, resource, tags and the last change of a page; the tags are links when the application gives `tagHref`, the type when it gives `typeHref` | `HeadLine`, `HeadLinePage` |
| `path-field` | a path field as a link to a page or a file, or as text | `PathFieldView`, `Lookup` |
| `front-matter` | the disclosure with the raw front matter | `AllFrontMatter` |
| `findings` | findings by severity, errors first and info folded, and grouped by bundle. For one bundle its findings by file, each section with the id of `findingSectionId()` and a link to the page of the file, a filter by severity and code as links, the counts per severity in a line, and the table that leads from a list of bundles to the findings of each. The text of a finding stays English | `FindingItem`, `FindingGroups`, `FindingsByBundle`, `FindingsByFile`, `FindingFilter`, `FindingFilterValue`, `filterFindings()`, `FindingCounts`, `FindingSummary`, `FindingSummaryRow`, `findingSectionId()`, `WHOLE_BUNDLE` |
| `sources` | the sources of an application with kind, place, layout, ref, path, the token variable (name and whether it is set, never the value), the fetched state, the bundles and the last error, from `loadSources()` of `@okfmono/okf-sources` | `SourceList` |
| `navigation` | the breadcrumb, led by an optional `place` (the library and the folders of the bundle, a folder with its icon), previous and next page with the number of the page, and the table of contents, from `pageNavigation()` and `tableOfContents()` of `@okfmono/okf-index/view` | `Breadcrumbs`, `PageNeighbours`, `TableOfContents` |
| `copy-id` | (client) a button that copies a value to the clipboard and says in a status line whether that worked; used by `concept-panel` only, so it has no line in `exports` | `CopyId` |
| `reading-layout` | (client) the reading view: on wide screens the contents in a fixed column on the left that folds to a strip ("Contents · show"), the state kept in the browser under a key of the application; on narrow ones a reading bar below the header with the bundle (a house and its `shortTitle` where one is given, else the full title, which wraps, leading to `bundleHref`), "Page n of m" (from 640px on) and "Contents" (`tocButton`), which opens the contents as a drawer and gives the focus back to its button when it closes; sections and groups fold, open only where the current page is. With `panel` it adds the panel of the page: its button in the reading bar, and the panel as the last column, which widens the view while it is pinned; the reading bar names the bundle and, with `chapter`, the chapter of the page as a navigation named by `labels.location`; below 1024px the bar leaves upwards while the reader scrolls down and returns on the way up, on keyboard focus in it or in the header and while the drawer or a menu of the header is open, and the root element carries `data-okf-bars-away` for the header of the application; the token `--spacing-okf-anchor` is set to the height of header and bar, so that a section link lands below them | `ReadingLayout`, `ReadingLayoutLabels` |
| `page-panel` | (client) the panel of a page on the right with the views "Details" and "Graph" (tabs): over the page from the right, nearly the full width on a phone, with focus inside, Escape and the focus given back; from `PAGE_PANEL_WIDE` (90rem) on pinned as a sticky column. The details stay in the document while it is closed; a link within the page into them opens it first, a link from it over the page to the text closes it first. The graph is mounted only while chosen. `PagePanelButton` takes `counts` (the labels `conceptCommentsOne` and `conceptComments`) and then shows the number of the open comments on the panel "Concept" with a speech bubble, so that a reader sees them while the panel is closed | `PagePanel`, `PagePanelButton`, `PagePanelLabels`, `PAGE_PANEL_WIDE`, `PAGE_PANEL_THREAD_ID`, `useWide`, `usePagePanelDocked` |
| `page-panel-state` | (client) the state of the panel: open for the address it was set at, so that another page closes it over the page; the view kept from page to page; pinned in `localStorage` (`okf:page-panel-pinned`); `revealElement` opens the panel and the `details` around a target before it scrolls there; a thread of comments stands in the panel for a while in place of the views (`openThread`, `closeThread`, `threadAt`), and closing it brings back the view, or closes the panel where it was closed before | `usePagePanel`, `openPagePanel`, `closePagePanel`, `showPagePanelView`, `pinPagePanel`, `revealElement`, `setPagePanelPlace`, `openThread`, `closeThread`, `threadAt`, `pagePanelPlace` |
| `linked-from` | the panel "Linked from" (on a deprecated page "Still linked from"), grouped by the kind of edge, from `edgesTo()` and `pageLink()`. A page that embeds this one stands in the group "Embed it" and not again among the links | `LinkedFrom` |
| `search-results` | the parts of a search page: the count, with `where` the words of where the search looked (`scopeWords()`, "all bundles" or the names as a list of the language); the filter by one bundle (unused by the bundle viewer since "Search in"); the facets as fields of the application's form behind the button "Filter" (a `details`, which names how many are set) with "Apply", the content language among them, and `applyAction` as the address "Apply" sends the form to; the filters set as chips that link to the search without them (`ActiveFilters`, `activeFilters()`, `FILTER_FIELDS`); after no hit the ways to look more widely, only those that find something (`WiderSearch`); the hits, each led by its title, then one line with its content language, the bundle (with the short name of the bundle before it where `shortTitles` has one) and the markers, the excerpt, and behind the summary "Place and type" the place in the outline, the type and the path of the page, which stands open where two hits of the list share title, bundle and language; `ResultCount` adds with `filtered` after no hit that the filters set narrow the search; the paging | `ResultCount`, `countText`, `scopeWords`, `BundleFilter`, `SearchFacets`, `ActiveFilters`, `activeFilters`, `FILTER_FIELDS`, `WiderSearch`, `SearchHits`, `Excerpt`, `Paging` |
| `tags` | the tag cloud, every tag a link sized in five steps with its count in words, and the list of the pages of a tag with place, markers and description, from `tagCloud()` and `pagesWithTag()`, or of the concepts of a type from `conceptsOfType()` with its own `label`; and the types of the concepts as a cloud of the same form, from `typeCounts()`; and the tags of one page as chips with an icon, for under its title; and the row of chips under the title of a page, first its type (a link to the concepts of the type, or the kind of a page that is no concept without a link), then its tags | `TagCloud`, `TypeCloud`, `TaggedPages`, `PageTags` |
| `graph-canvas` | the drawing of a graph with Sigma.js, search, zoom, full screen for the local graph; a node and its label are links to its page, and hovering names its title and type; the graph of a bundle can switch to the list of its pages, which keeps the words of the search (client) | `GraphCanvas`, `nodeSize()`, `iterations()`, `LABELS_ALL` |
| `graph-parts` | the legend of the colours and the list of the pages with their links out and in, which `query` narrows to the titles that contain it and `onOpenChange` reports opening and closing | `GraphLegend`, `GraphList` |
| `graph-view` | the graph of a bundle: count, drawing, legend, list, or a notice | `GraphView` |
| `local-graph` | the panel of the local graph of a page, loaded from a route of the application, one or two steps; with `embedded` without the panel around it, loaded at once and smaller (client) | `LocalGraph` |
| `search-field` | the search of a header: a magnifier that opens a panel below the header with a large field, a combobox that suggests up to eight titles from an address of the application while typing, optionally "Search in" (`ScopePicker`, from `SearchScope.initial`), whose choice goes with the suggestions and the search page as `folder` and `bundle`, and a hint; Enter opens the chosen suggestion or the search page, Escape closes and gives the focus back to the magnifier (client) | `SearchField`, `SearchSuggestion`, `SearchScope`, `Magnifier` |
| `search-scope` | "Search in": the chosen folders and bundles as chips with a cross, "All bundles" when none is chosen, and "Choose", a list of the folders (indented by level) and bundles with boxes, the bundles with their hits when `counts` names them; with `inputs` the choice stands as hidden fields `folder` and `bundle` and sends the form on a change (client) | `ScopePicker`, `ScopeOptions`, `ScopeChoice`, `ScopeFolder`, `ScopeBundle`, `NO_SCOPE`, `scopeQuery()` |
| `header-menu` | the menu of a header: wide its entries stand in the row of the header itself, so that the header can place a sibling such as the search before the gear, as muted links and groups (a group is a button that opens its links with their icons as a small list, closed by a choice, Escape or a click elsewhere; narrow its links stand under its name), the info sign, the speech bubble of the comment mode for whoever may read comments, the gear of the settings and the account; narrow the same behind a button as a list below the header, closed after navigating; the current page from the address (client) | `HeaderMenu`, `MenuLink`, `MenuGroup`, `MenuItem`, `HeaderMenuLabels`, `CommentSwitchLabels` |
| `image-viewer` | the dialog that shows an image of a page body large; once per layout (client) | `ImageViewer`, `VIEWER_IMAGES` |
| `accounts` | (client) signing in with username and password or a passkey, the first admin, the menu of the account, signing out, the own account with password and passkeys, a new password always entered twice, a passkey that was not added with its reason, and "Sign in again" when the sign-in is older than a day (`SESSION_NOT_FRESH` of Better Auth), the user management with role, password, ban, delete and the API keys of agents, a key shown once; the first admin and the user management take server actions in the shape of `useActionState` | `SignInForm`, `FirstAdminForm`, `AccountMenu`, `SignOutButton` (`AccountMenu` with further links of the admin as `adminLinks` and the favorites as `favorites`), `AccountManager`, `UserManager`, `UserActions`, `AccountState`, `AccountAction`, `FirstAdminState`, `FirstAdminAction` |
| `auth-client` | (client) the client of the accounts library in the browser, with the plugins for username, admin and passkeys | `authClient` |
| `comment-place` | finding the place of a comment again whose element ID is gone, because its text changed: among the places of the same kind, the one whose text is most like the excerpt by trigrams (Dice), when it reaches `PLACE_LIKENESS` (0.6) and leads the second by `PLACE_MARGIN` (0.1); an image only by the same file name | `relocate()`, `likeness()`, `PlaceCandidate`, `PLACE_LIKENESS`, `PLACE_MARGIN` |
| `comment-mode` | (client) the comments of a reading page and the comment mode: in the mode and outside it a speech bubble (`okf-comment-bubble`, in a layer `okf-comment-bubbles` that it appends to each area: the body and the panel "Concept") with the number of the open comments of a place, beside its first line where there is room right of the text, else at its upper right corner, measured in its area anew when an area changes its size; a click shows the thread of the place in the panel of the page (`openThread` of `page-panel-state`, drawn into `PAGE_PANEL_THREAD_ID` through a portal), or in the dialog where the page has no panel, and closing it gives the focus back to the bubble. In the mode every paragraph, list item, table, heading and image in the element `data-comment-body` becomes a place, and in the panel "Concept" (`data-comment-concept`) every element with `data-comment-place`, of the kind `concept`, with the bar naming the panel when the page has one, reached by click, Enter or, on an image, Space before links and the image viewer see it, tinted where it has open comments; a bar at the bottom with "Comments on this page" and "End"; a modal dialog, closed by a cross at its head, with the excerpt of the place, its comments with their replies, replying (to the own comments, or to every one with `canAnswerAll`), archiving and reopening for whoever may, "Show archived", and a new comment for whoever may write, else for a guest the line "Sign in to write a comment"; a comment whose element ID is gone is found again by its excerpt (`comment-place`), else it stands with the page with the excerpt it was written on; a comment named with `COMMENT_PARAM` in the address switches the mode on and opens its place; it talks to `COMMENTS_API`. It publishes the number of the open comments on the panel "Concept" and on the page as a whole (`comment-mode-state`), and opens the dialog of the page as a whole on `openPageComments()`. `PageCommentButton`, for the head of a page, shows "Comment on the whole concept" on a concept, else "Comment on the whole page", with the number of the open ones, only where `CommentMode` runs, and opens that dialog without the mode, which then names "The concept as a whole" | `CommentMode`, `PageCommentButton`, `COMMENTS_API`, `COMMENT_PARAM` |
| `comment-list` | (client) the list of every comment an account may see: the filter by state as links, a form sent by GET with the choice of the bundle and, where the account sees others, of the author, a way to reset it, and the count of every comment after the filters (`total`), while the application pages the list with `Paging`, per comment the page with its bundle, the place, the state, the author, the text and the replies, "Open at its place" with the comment named in the address, and archiving and reopening for whoever may | `CommentList`, `CommentEntry`, `StateLink`, `FilterOption`, `CommentChoice`, `placeHref()` |
| `comment-mode-state` | (client) whether the mode is on: `data-comment-mode` on `html`, remembered in `localStorage`; the number of the open comments on the panel "Concept" and the state of the comments on the page as a whole, which `comment-mode` sets, and the event that opens the dialog of the page as a whole | `useCommentMode()`, `setCommentMode()`, `rememberedCommentMode()`, `useConceptCommentCount()`, `setConceptCommentCount()`, `usePageComments()`, `setPageComments()`, `openPageComments()`, `OPEN_PAGE_COMMENTS`, `PageComments` |
| `style-state` | (client) the variant shown on the page: which one applies, showing a variant or a draft on `html`, choosing one for everyone through `STYLE_API` (`/api/style`, `/api/styles`) or for oneself (`/api/style/personal`), the texts of the shell | `STYLE_API`, `useStyle()`, `showStyle()`, `showDraft()`, `chooseStyle()`, `choosePersonalStyle()`, `rememberCustom()`, `forgetCustom()`, `setShellDefaults()` |
| `style-dialog` | (client) the modal dialog of the choice and the editor, closed by a cross at its head | `StyleDialog` |
| `style-choice` | (client) the choice of the style variant: one card per shipped and custom variant with a sample in its colours, a group of radio buttons, deleting a custom one, the way to the editor. `PersonalStyleChoice` shows the same cards for a choice for oneself, with the variant for everyone and the own choice marked, "Use for me" and "As for everyone". With `own`, the choice for everyone and the editor show the admin's own choice again on leaving | `StyleChoice`, `PersonalStyleChoice`, `StyleSample` |
| `style-editor` | (client) the editor of a custom variant in three tabs (colours, header and footer, font), with the contrast of each colour, a preview, every change shown at once on the page, "Save" over the custom variant that applies and "Save as new layout" under a new name, the only one for a shipped variant | `StyleEditor` |
| `style-customize` | (client) the editor on a page of its own, loaded only in the browser, back to the choice after saving or closing | `StyleCustomize` |
| `styles.css` | the shared style sheet for Tailwind CSS 4: `@source`, the tokens `okf`, the rules of the classes `okf-*` | (a CSS file) |
| `markers` | the compact markers of a list entry (tier, deprecated, stale, malformed) and the same as words | `CompactMarkers`, `outlineSuffix()` |
| `time` | an instant in UTC in the language of the UI, the raw value as tooltip | `Instant`, `formatInstant()` |
| `embed-frame` | the frame of a text set in from another concept, whose first line names that concept as a link with what the caller hands over (badges, revision, comments), and the form with the buttons "Resolved" and "Source" that keeps the view a reader chose through an action of the application | `EmbedFrame`, `EmbedLabels`, `EmbedViewSwitch`, `EmbedView`, `EMBED_VIEWS`, `isEmbedView()` |
| `collapsible-hazards` | (client) while `data-hazards-collapsible` stands on `html`, the signal word panel of every safety message is a switch for the mouse, Enter and the space bar, and a jump to a target in a folded box opens it. Without JavaScript every box stays open | `CollapsibleHazards` |
| `hazard-box` | the box of a safety message, with the signal word panel, the symbol of the hazard and the message. The safety alert sign stands only where no symbol is given. The style sheet draws it in three forms, the subtle one with the level as the left edge, and `iso` and `ansi` with the signal word in a panel, chosen by `data-hazard-form` on `html`. The safety colours `--okf-safety-*` are fixed and belong to no style variant | `HazardBox`, `HazardLabels` |
| `icons` | the line icons of actors, tiers and lifecycle, of the tools of a bundle (graph, tags, types, findings, plugins, hazards), the palette of the own layout, the house of the start page, the folder of a path, and the cross that closes a dialog | `PersonIcon`, `GroupIcon`, `GearIcon`, `ToolIcon`, `ReviewedIcon`, `ConfirmedIcon`, `UnverifiedIcon`, `ClockIcon`, `ArchiveIcon`, `DraftIcon`, `SpeechIcon`, `CloseIcon`, `GraphIcon`, `TagIcon`, `TypeIcon`, `PluginIcon`, `HazardIcon`, `PaletteIcon`, `HomeIcon`, `FolderIcon` |
| `fill` | placeholders of a label filled with React nodes | `fill()` |
| `status` | (client) the rows of the page `/status` and the button "Read now" with its message, a server action in the shape of `useActionState` | `StatusRows`, `StatusRow`, `ReadNowButton`, `ReadState`, `ReadAction` |
| `ratings` | (client) the stars at the end of a page: the average for everyone, a group of radio buttons with arrow keys for whoever rates, saved through a server action without losing a choice made while saving, or the way to sign in; the list of favorites with a slider that keeps `min` in the address and marks a page no longer there | `RatingLine`, `RateAction`, `FavoriteList`, `FavoriteView`, `StarRow`, `Star`, `starWord()`, `averageText()`, `summaryText()` |
| `source-manager` | (client) the sources of a library for the admin: a Git source to change, every source to delete, a new Git source; server actions in the shape of `useActionState` | `SourceManager`, `SourceView`, `SourceState`, `SourceAction` |
| `folder-manager` | (client) the forms with which the admin keeps the folders of a library: the title of the library, a new folder, name, place, cover image with its preview, bundles with a filter, a bundle that left the library, deleting; server actions in the shape of `useActionState` that take the id in the field `id` | `LibraryTitleForm`, `NewFolder`, `NameForm`, `MoveForm`, `ImageForm`, `BundlesForm`, `Orphaned`, `DeleteForm`, `FolderState`, `FolderAction`, `ParentChoice`, `BundleChoice` |
| `labels-en`, `labels-de` | the labels: sections `reading`, `trust`, `markers`, `contract`, `findings`, `sources`, `search`, `graph`, `tags`, `types`, `accounts`, `status`, `sourceSettings`, `folderSettings`, `ratings`, `comments`, `styles` | `okfEn`, `okfDe`, `OkfLabels` |
| `i18n` | the languages the labels know, the tags for `Intl`, `format()` | `LOCALES`, `Locale`, `INTL_LOCALE`, `toLocale()`, `format()` |
| `media-view` | the shape of a file the renderer embeds or links | `MediaView` |

# Labels and languages

Every component takes `t: OkfLabels`. An application with a dictionary of
its own spreads the sections of `okfEn` and `okfDe` into it; its
dictionary then satisfies `OkfLabels` and goes to the components as it
is. `OkfMarkdown` takes the subset `RenderLabels` in its context, which
`okfEn.reading` satisfies. Placeholders are `{name}` and are filled with
`format()`. A test checks that both label sets have the same keys and
placeholders and name every finding code.

# The style sheet

The components need Tailwind CSS 4 (a peer dependency). An application
imports the style sheet after Tailwind, in its own style sheet:

```css
@import "tailwindcss";
@import "@okfmono/okf-react/styles.css";
```

The style sheet brings three things:

- **`@source "./"`**, so that Tailwind scans the components of the package
  and generates the few utilities they use, such as `sr-only`.
- **Tokens in `@theme`**, every one named `okf`: the colours
  `--color-okf-canvas`, `-surface`, `-line`, `-ink`, `-text`, `-muted`,
  `-faint`, `-accent`, `-accent-hover`, `-accent-soft`, `-code`,
  `-code-ink`, `-human`, `-machine`, `-unverified`, `-lifecycle`, `-error`,
  `-warning`, `-info`, and the colours of the types in a graph
  `--color-okf-graph-1` to `-10` and `-none`; the fonts `--font-okf-display`, `-body`, `-mono`
  (Space Grotesk, Inter and JetBrains Mono, whose files
  [@okfmono/okf-styles](okf-styles.md) brings, then system stacks); the line
  height of the body `--leading-okf-body` and the reading width
  `--container-okf-prose` (46rem, the utility `max-w-okf-prose`), the
  width of the frame `--container-okf-page` (75rem, `max-w-okf-page`);
  the corners `--radius-okf-sm`, `-okf`,
  `-okf-lg`; and `--spacing-okf-anchor`, the room above an anchor under a
  sticky header. Tailwind makes utilities of them as well
  (`text-okf-muted`, `bg-okf-surface`). An application sets its own values
  in a later `@theme` block or under a selector of its own, such as a dark
  variant.
- **The rules of the classes `okf-*`** in the layer `components`, so that a
  utility on an element still wins. They read only the tokens above.
- **The body of a page outside every layer:** the rules of `.okf-content`
  set the `--tw-prose-*` variables for `@tailwindcss/typography`, which
  the application may add for `prose`, and the type of headings, links,
  code, code blocks, quotations, tables, images and footnotes. They stand
  unlayered, because `prose` lies in the layer `utilities` and would
  otherwise win: it would put backticks around inline code and its own
  colour on links. Headings of the first two levels have the weight 500,
  a quotation is not italic and has no quotation marks.
- **`okf-toc-appear`:** the contents of `ReadingLayout` fade in when they
  fold or open, without motion when the reader asks for less.

A test compiles the style sheet with the Tailwind CLI and checks the
tokens, the rules and the utilities found through `@source`.

# Rules the components keep

- **The resolver decides.** `OkfMarkdown` overrides every `a` and `img`
  and outputs only addresses that `RenderContext.page` or `media`
  returned. A link the resolver refuses stays text, marked,
  with the reason as tooltip. Raw HTML is not output.
- **Footnotes stay intact.** The ids, `data-footnote-ref`,
  `data-footnote-backref` and the hidden heading of `remark-gfm` are
  passed on; a footnote whose label is the `id` of a source becomes a
  citation.
- **Alerts as on GitHub.** A blockquote whose first line is only
  `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`
  (any case) becomes `.okf-alert okf-alert--<kind>` with
  `data-okf-alert`, under its title from `RenderLabels.alerts`; the
  marker leaves the text. Note is blue (accent), tip green (human),
  important purple, warning amber, caution red. Any other blockquote stays
  one.
- **Words of the standard only.** The trust display never says "true",
  "correct", "approved" or "attested"; stale means "due for review". The
  contract card offers nothing to run.
- **One style sheet, by class names.** The markup carries class names
  `okf-*` and data attributes (`data-severity`, `data-kind`, `data-row`),
  not utilities; the look stands in `styles.css`. Every signal also
  stands in words or an icon, never in colour alone.
- **The state of a search stands in the address.** The facets are fields
  for the application's form (method GET, the names `readFilter()` reads);
  the bundle filter and the paging are links the application builds with
  `href`.
- **Client components take labels as a plain object.** They get
  `t: Pick<OkfLabels, "graph">` or `"reading"`, which a server component
  passes on; no function crosses into the browser. `LocalGraph` therefore
  takes the address of a route (`src`), not a function that loads.
- **The drawing libraries load late.** `GraphCanvas` imports Sigma.js,
  Graphology and ForceAtlas2 only in the browser and only when it draws.
  `next/navigation` opens a page on a click; `next` is a peer dependency.
- **A token is named, never shown.** `SourceList` shows the name of a token
  variable and whether it is set, which the application tells it.
- **`markdown` needs Node** (`node:crypto` for `placeId()`), so it renders
  on the server. `next/link` is imported for links between pages.

# Tests

`packages/okf-react/test/`: `reading` (the renderer with links,
footnotes, images and ids; the contract card; badges,
banners and panels with a fixed clock on the index of the fixtures; the
table of contents), `components` (findings, sources, navigation, "Linked
from" and the parts of a search page), `graph` (the sizes of the
drawing, legend, list, the notices, the closed panel of the local graph,
the empty image viewer), `tags` (the tag cloud with its steps and counts,
the pages of a tag), `accounts` (signing in, the first admin, the menu by role,
the user management with API keys only for an agent) and
`labels`. `tests/styles.test.ts` compiles the
style sheet. The drawing, the full screen, a click on a node and the image
viewer need a browser; the browser tests of the
[OKF Viewer](../apps/bundle-viewer.md) cover them.
