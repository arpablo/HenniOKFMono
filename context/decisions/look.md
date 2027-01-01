# Decisions: Look

Decisions and determinations on style variants, layouts, the start page of a bundle, tiles, the shared components and their style sheet.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

On 2026-12-06:

6. **Shared UI components with one style sheet; Tailwind may be assumed**
   (2026-12-06). `@okfmono/okf-react` takes over five parts several
   applications need: the findings, the list of sources, the navigation of
   a page (breadcrumb, previous and next, table of contents), "Linked
   from", and the search results (excerpt, count, bundle filter, facets,
   hits, paging), with a style sheet they share. The style sheet may
   require Tailwind CSS 4.
19. **Style variants with the choice and the editor** (2026-12-07), as the
    application they are ported from has them. The shipped variants are
    named OKF, Standard and Elegant (identifiers `okf`, `standard`,
    `elegant`), and the fonts Inter, Space Grotesk and JetBrains Mono are
    taken along as files.
37. **The boxes of the handbooks in different colours** (2026-12-08):
    a box of one colour for every kind is not logical. Determination EE.
38. **Determination EE confirmed** (2026-12-08), as it stands below under
    "Determined by Claude, confirmed".
89. **A start page for each bundle** (2026-12-16): the user asked for a
    start page of a bundle that leads into the content through the
    contents and the maps and groups every action that concerns the bundle
    as a whole, the featured bundle included. Graph, tags, types and
    findings belong there and leave the column beside the contents ("Yes,
    away from there"). Every page links to the start page, in the
    breadcrumb or with a small button. The user accepted the four
    recommendations of the concept: the root `index.md` is read under
    `/bundles/<slug>/read` as the first page of the contents, a library of
    one bundle opens on its start page too, the bundle is featured only on
    its start page, and the comments of a bundle are reached through
    `/comments?bundle=<slug>`. This replaces the part of decision 85 and
    determination GR that keeps the button to feature a bundle in the head
    of a reading page. Determination HP.
90. **Layouts for mixed libraries** (2026-12-16). The user wants modern
    designs that suit different bundles. Retire the warm cream palette
    and avoid tying the layouts to the espresso machine manuals.
91. **Tide is removed** (2026-12-16). The user asked to delete the layout
    Tide. Its token block, its start page, its illustration and its texts
    go. The labels the other start pages shared with it stay under
    `libraryHome`. A saved choice of Tide falls back to the default, and
    a custom variant on the base Tide no longer passes the schema and is
    skipped. Determination GO is void.
93. **A slimmer start page of a bundle** (2026-12-16): the user found the
    section "Manage" too complex, only featuring the bundle matters, and
    a folder chip did not say that the bundle lies in that folder. The
    user asked for a thought through concept, then agreed: the path from
    the library through the folders replaces the chips on the start page
    of a bundle and on its reading pages. The picture of a banner always
    goes, in every layout, since it only takes room: the photo or cover
    in the head of the start page of a bundle and the picture of the
    bundle in focus on the home page. The search and the summary line
    of the library start page are good and serve as the model. The
    visibility, the folders, the sources and the approval of plugins stay
    in the settings. This replaces the photo of determination HU.
    Determination HV.
94. **No banner in the heads** (2026-12-16): the user meant the banner of
    the head with decision 93, not only the picture of the bundle in
    focus. The head of the library start page loses its artwork in every
    layout, and the head of a bundle start page its coloured panel and
    artwork. Both heads stand on the page with a label, the title and the
    search, followed by the summary line. The bundle in focus stays a
    dark strip without a picture. The artwork stays only in the previews
    of the layouts under Settings.
95. **Folder photo on the cards of the start page** (2026-12-16): the
    user: folders on the start page get the folder picture, as in the
    administration, in place of the icon. A folder card shows the cover
    image of the folder, else the photo `/illustrations/folder.webp`, in
    every layout. Bundles without a cover keep their symbol.
96. **A new look, one layout** (2026-12-17): the user found the viewer
    ugly and the start page of a bundle dull, and asked for a really
    good interface. The colours of the viewer stay. The tiles of the
    start page are tidy tiles without a frame, with a large image, a
    small label, the name, a short accent rule and the description. The
    start page of a bundle gets a head with a picture and a column
    beside the contents. Every other layout is thrown away. This
    replaces decision 95 and the pages of decisions 90, 93 and 94.
97. **Folder tiles show the folder picture, for good** (2026-12-17). The
    user, after seeing collages of covers on the folder tiles: "once and
    for all", a folder on the start page shows the image set for the
    folder, else the folder picture `/illustrations/folder.webp`. No
    collage, no drawn cover, no symbol and no other placeholder, on any
    page and in any later redesign. In the same message: a bundle in
    focus must not take half the screen. It is a compact card in the
    head of the start page, beside the search. It shows the title and
    the description, and the example of a search is left out while a
    bundle is in focus.
98. **No search field on the start page, the bundle in focus as the
    head** (2026-12-17). The user, after three proposals for the head:
    the search field of the start page goes away entirely, the magnifier
    in the bar is the search, and it stands before the gear. A bundle in
    focus is shown at the top in place of the head, otherwise the normal
    head with the title of the library stands there, with a picture in
    the style of the cover of `introducing-henniokf` (generated on
    request, `public/illustrations/library.webp`), and the icon of the
    application follows that style: a steel folder with a walnut tab on
    a dark ground (`public/icons/`, `public/favicon.ico`). This replaces the
    card of decision 97. Determined by Claude and unconfirmed: the cover
    fills the head under a dark veil, and a folder page and the start
    page of a bundle keep their own search fields, which search only
    that folder or bundle.
105. **A second layout, modern and playful** (2026-12-19). The user:
    "mach ein zweites Layout mit eigenen Images. Es soll modern und etwas
    spielerischer sein". A second layout with images of its own stands
    beside the current one, which stays the default and unchanged. This
    relaxes the "one layout" of decision 96 for exactly this variant.
    Determination ID.
131. **A third layout, Rhino** (2026-12-23). The user asked for a new
    layout named Rhino with the look and the pictures of an animal in a
    top hat from another application of his, and for more such pictures
    where needed. He allowed the existing pictures in this public
    repository. Determination JU.
133. **A picture behind the sign-in in every layout** (2026-12-23). The
    user asked for a sign-in page as in another application of his, with
    the hippo filling the page under Rhino and other pictures under the
    other layouts. Determination JX.
139. **Layouts by a contract** (2026-12-24). The user wants every layout to
    have a clearly defined structure, a standardized interface that a
    layout implements, with OKF as the standard from which it takes over
    pictures and everything else it does not bring. He approved the
    specification ("Die Spec ist ok. Leg los"). Layouts come only from the
    repository, not by upload. Determination KE.
140. **The standard picture of folders belongs to the layout**
    (2026-12-24). A layout may bring its own picture for folders without an
    image. The image of a folder still goes first, and the tile always
    shows a picture. This relaxes decision 97 in this one point.
142. **Fonts, a picture for bundles and frames in a layout** (2026-12-25).
    The user wants a layout to bring new fonts, described in the
    documentation, a standard picture for bundles as for folders, in OKF
    too, with the two letters over it as before, and a frame around the
    tiles that a layout can change, such as a modern picture frame instead
    of the lines. Determination KJ.
156. **A fourth layout, Cortex** (2026-12-27). The user asked for a complete
    layout from a picture he gave, a brain on a pedestal between panels and
    books, with its colours and all further pictures made with Magnific. He
    allowed the picture in the public repository and chose the name.
    Determination LD.
157. **A map in focus on the start page** (2026-12-27). The user wants to show
     an `OKF-Map` in the featured area of the start page like a bundle.
175. **A fifth layout, for cookbooks** (2026-12-28). The user asked for a
     layout for cookbooks and chose photos on white linen over a linocut on
     butter yellow. All pictures are made with Magnific, in the style of the
     photos of the bundle with recipes. Determination LS.

177. **A layout per folder** (2026-12-28). The admin gives a folder a layout
     for its page and everything in its bundles. It comes before the layout a
     visitor chose, which applies only where a folder has none. Subfolders
     take it over. Determination LU.
178. **A layout per bundle** (2026-12-28). A bundle names its layout with an
     extension key, before that of its folder. The admin can switch that off;
     it is on by default. Determination LU.
189. **Rhino is called Hippo** (2026-12-30). The user had the third layout
     renamed, since its animal is a hippo and a rhino is another one.
     Entries before this date keep the old name. Determination MG.
191. **A sixth layout after a picture of an interior magazine** (2026-12-30).
     The user gave a picture of a web page with vases in slate blue and
     orange, and asked for a layout after it with all the pictures it needs.
     They are made with Magnific. On the same day the user wanted fewer
     plants, a real document folder on the tile of a folder, and whatever
     things suit a place, since the colours matter. Determination MJ.

200. **A slider for the size of the tiles** (2027-01-01). The start page has
     a slider that makes the tiles smaller. The size they had until now is the
     largest one. Determination MS.

## Determined by Claude, confirmed

On 2026-12-06:

- **E. Labels as sections.** The OKF components take `t: OkfLabels`, the
  sections `reading`, `trust`, `markers`, `contract` and `findings` in
  English (`okfEn`) and German (`okfDe`). An application spreads them into
  its own dictionary.
- **O. The style sheet is `@okfmono/okf-react/styles.css`** for Tailwind
  CSS 4, a peer dependency. It holds `@source "./"`, the tokens in `@theme`
  and the rules of the classes `okf-*` in `@layer components`. The markup
  keeps semantic class names, not utilities; only `sr-only` stays a
  utility.
- **P. The tokens are named `okf`** (`--color-okf-*`, `--font-okf-*`,
  `--radius-okf*`, `--spacing-okf-anchor`), so they meet no token of an
  application. Their defaults are a calm light palette in `oklch`; the
  fonts are system stacks, no font files ship.
- **Q. The components take data, not queries.** `LinkedFrom` takes the
  edges and a function `page`; the navigation takes `pageNavigation()`;
  the search parts take the `SearchResult` and functions `href` for the
  addresses. The state of a search stays in the address: the facets are
  fields of the application's form (method GET), the bundle filter and the
  paging are links.
- **BU. A package of its own, `@okfmono/okf-styles`,** holds the model of
  the variants, the font catalogue, the font files, the two style sheets
  and the storage, without React and without Next.js; the choice and the
  editor are components of `@okfmono/okf-react`, the routes and pages are
  in `@okfmono/okf-next`, so that every application gets them.
- **BV. The tokens of a variant are the tokens `okf`** of the shared style
  sheet: a colour group sets several tokens (`ink` also the text, `accent`
  also the colour of machines and the soft accent), the radius gives the
  three corners (a third, two thirds, all), and two tokens are new:
  `--leading-okf-body` and `--container-okf-prose`. The OKF variant equals
  the tokens of the components, so nothing changes without a choice.
  Left out of what is ported: the colours of warnings (there are no
  warning blocks here), the colour of labels, the font of controls and a
  subtitle in the header.
- **BW. A permission of its own, `styles`, for the admin alone;** the
  routes that write take a session, not an API key, and answer 401 and
  403.
- **BX. Where it lies:** the custom variants as `<id>.json` and the choice
  as `.chosen` in `styles/` of `OKF_DATA`; `OKF_STYLE` names the variant
  that applies while the admin has chosen none; without it OKF. At most
  50 custom variants; JSON bodies of at most 1 KiB and 8 KiB.
- **BY. Fixed addresses:** `/style.js`, `/api/style`, `/api/styles`,
  `/api/styles/<id>`, `/settings/styles` and `/settings/styles/customize`,
  the same in every application (`STYLE_PATHS`, `STYLE_API`); the way to
  the choice is "Layout" in the menu of the account.
- **BZ. Texts of the shell:** only the name in the header (at most 40
  characters, not empty) and the text of the footer (at most 160, may be
  empty). They are one line, never part of the script, and are rendered by
  the server as text into places marked `data-shell`.
- **CA. Reading widths** narrow, normal and wide are 40, 48 and 56 rem;
  the reading page uses `max-w-okf-prose` in place of `max-w-3xl`.
- **CB. The font files lie in the package** (`packages/okf-styles/fonts/`,
  from the Fontsource packages 5.3.0, with their SIL OFL 1.1), and
  Tailwind rewrites their addresses at the build; no package of fonts is
  a dependency.
- **CC. The browser tests of the style variants** run in a Playwright
  project of their own after all others, one after another, because a
  choice changes every page; they leave OKF chosen.

Confirmed with decision 38 (2026-12-08):

- **EE. Alerts in the colour of their kind** (decision 37): the bundles
  write a box as an alert of GitHub, a blockquote whose first line is
  only `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`,
  so that GitHub shows it in colour too and any other reader a plain
  blockquote. `OkfMarkdown` shows it under the title of its kind in the
  language of the UI (Note/Hinweis, Tip/Tipp, Important/Wichtig,
  Warning/Warnung, Caution/Vorsicht): note blue (the accent), tip green
  (the colour of human-reviewed), important purple, warning amber,
  caution red, from the existing tokens. A marker with text after it on
  the same line is no alert, as on GitHub. The handbooks rename their
  boxes to the kinds: Tip stays, Remember becomes Important, Warning
  stays, Technical stuff becomes Note.

## Determined by Claude, unconfirmed

- **GM. Reader drafts and layout publication** (2026-12-13, unconfirmed).
  Drafts belong to the mounted account and page. A string identifies a
  paragraph or the whole page and a numeric comment ID identifies a reply.
  Drafts do not enter persistent browser storage. A layout card previews
  the choice in the admin tab. Only an explicit apply action publishes it.
  The editor labels its existing save-and-apply behavior accordingly.
- **GQ. One featured bundle** (2026-12-13, unconfirmed).
  An admin chooses one bundle for all layouts in Settings. A link from
  a reading page preselects the bundle. Applying the choice shows the
  home page. The viewer stores a hash of the source-qualified directory
  in featured.json. If the bundle disappears or is empty the standard
  home page returns. A knowledge graph illustration stands in for a
  missing cover. The bookmark saves the bundle's opening page.
- **GR. Featuring from the reading page is a toggle** (2026-12-14,
  unconfirmed). The link to Settings became an `okf-button` with
  `aria-pressed` next to the bookmark, labelled "Feature on home page" or
  "Remove from home page". It saves at once without leaving the page.
  Taking off a bundle that is no longer featured leaves the current one
  alone. Settings keeps the selection list for choosing and clearing.
- **HP. The start page of a bundle** (decision 89, 2026-12-16). The start
  page, `src/components/bundle-home.tsx`, has these parts in this order:
  the head with title, description, number of pages, OKF version, folders
  as chips and the cover; a card "Contents" with the button to the root
  page and up to eight top sections of the outline, and a card for each
  map that opens the first page of the map with `?map=`; "Continue reading"
  from the reading history; "Explore" with the tools of the former bar
  (graph, tags, types, findings, hazards and plugins where they exist) and
  a search field for this bundle; "Quality" with the counts of the
  findings; "Plugins" with the approved plugins; "Mine" with the own
  bookmarks in the bundle; the three latest open comments with a link to
  `/comments?bundle=<slug>`; and for the admin "Manage". "Manage" holds
  the featured toggle and a select for the visibility, saved with the
  action of `/settings/visibility`, which returns to the start page when
  the form names the bundle in the field `from`. Folders, sources, the
  status and the approval of plugins stay on their pages and are linked,
  since they concern more than one bundle. The bar beside the contents
  keeps the title of the bundle with a house as a link to the start page,
  the choice of maps and the folders. The reading bar below 1024 pixels
  carries the same house before the name of the bundle, so no separate
  button is needed. A bundle without a root `index.md` shows its first
  page at `/bundles/<slug>/read`.
- **HQ. Three Fina layouts** (2026-12-16, unconfirmed). The user requested
  three additional layouts to suit the espresso machine manuals. Use
  existing Fina S1 photos and a different catalog for each. Show the
  overview even with one bundle for these layouts. Keep OKF as default.
- **HR. Library illustrations** (2026-12-16, unconfirmed). Replace HQ.
  Prism replaces Crema. Use abstract graphics for Prism, Carbon and Salvia
  and reserve subject imagery for the actual covers and featured bundle.
- **HS. The design of the start page of a bundle** (2026-12-16). The user
  found the first start page functional but plain and asked for a much
  more appealing design. The page now opens with one card that sets the
  cover, or the photo of a bundle, beside the title in the display font,
  the description, the facts in the mono font, the conformance, the
  primary button "Start reading", "Continue", the search and the folders.
  The tools follow as a row of cards with an icon in the accent, the
  word, and what they hold (number of tags, types, findings, hazards,
  plugins). "Ways in" sets the chapters of the contents as a numbered
  list and each map as a card that links as a whole. The column on the
  right holds only what a reader has there (plugins,
  comments, "Manage" in a dashed box), and is left out when empty. The
  quality moved from a card of its own into the head. Each tool card
  shows its short word and is read by its full name.
- **HU. The start page of a bundle follows the layout** (2026-12-16,
  unconfirmed). The user saw no change on the start page after choosing
  another layout. The start page of the library changed, the start page
  of a bundle only took up the colours. In Prism, Carbon and Salvia the
  start page of a bundle now takes up the head, the cards and the shapes
  of the start page of the library: Prism a violet gradient, white cards
  and the icons of the tools on glass tiles in the gradient of its
  artwork, Carbon the dark panel with the photo fading into it and the
  tools as a numbered dark strip with icons glowing in cyan on a dotted
  grid, Salvia the green leaves, round buttons and fields and the icons
  on patterned covers like its folder cards. The user found the first
  icons did not fit the layouts. The user also saw no layout at all
  after choosing Salvia for everyone: his own choice in the cookie
  `okf-style` won in his browser. `PUT /api/style` now removes the own
  choice of the admin who chooses for everyone. OKF, Standard and Elegant keep
  the plain page. The photo of the bundle stays in every layout.
- **HV. The parts of the slimmer start page of a bundle** (2026-12-16,
  unconfirmed). Following decision 93, the start page of a bundle holds
  the path ("Library › folder › bundle", with "Also in" for further
  folders), for the admin only the button that features the bundle, a
  head with title, description, "Start reading" and the search field of
  the library start page, and below it the summary line of the library
  start page with the numbers of pages, concepts and maps, the
  conformance and the links to graph, tags, types, findings, hazards and
  plugins. These links replace the row of tool cards. The contents and
  the maps follow, then the comments and the plugins in a row, without a
  column beside them. A reading page leads its breadcrumb with the
  library and the first folder way of the bundle. The banner of the
  bundle in focus is a compact dark strip without a picture. The
  visibility action no longer returns to a start page.
- **HW. Icons in the look of each layout** (2026-12-16, unconfirmed). The
  user found the icons of the library still the old, generic ones. The
  symbols of folder and bundle on the cards become two toned (a back and
  a front part), and the summary lines of the library and of a bundle
  show the icon of each view in place of an arrow. `src/app/icons.css`
  sets for each layout, by `data-style`, the tile of both: OKF a soft
  blue tile with a fine edge, Standard round and light, Elegant a black
  square with a light outline, Prism a glass tile in violet and blue
  that changes its hue from card to card, Carbon a dark tile with a cyan
  glow on a dotted grid, Salvia a round mint tile and its patterned
  covers.
- **HX. What the new look consists of** (2026-12-17, unconfirmed).
  Following decision 96. (1) Of the layouts only OKF stays shipped.
  Custom variants, the editor, `/layout` and `/settings/styles` stay,
  because an admin may have made a variant of their own. A custom
  variant stored on a removed base is read with the base `okf`. (2) The
  start page and a folder page share one tile, and the compact cards
  are gone. (3) A bundle without a cover shows a drawn cover in one of
  four tones of the viewer colours with the initials of its title. A
  folder without an image showed the covers of up to four bundles in
  it. The user rejected that the same day (decision 97): a folder shows
  its image or the photo of a folder. (4) The library has a dark head in ink and accent with the
  search. (5) The start page of a bundle shows the cover beside the head
  on a tinted band, the contents as up to ten numbered chapters with
  their descriptions, the maps as cards, and a narrow column with the
  numbers, the conformance, the search in the bundle and the views.
  (6) The bundle in focus shows its cover again, since decision 97 as a
  compact card in the head. (7) The
  welcome page counts two languages of the interface in place of three
  style variants.
- **ID. Playground as a shipped style variant** (2026-12-19,
  unconfirmed). Decision 105 is built on the style variants that exist,
  not as a switch of its own: `playful`, named Playground, is a second
  entry of `STYLES`, so the admin chooses it for everyone, a user for
  themselves and the installation with `OKF_STYLE`, and the preview on
  `/settings/styles` shows it at once. Its layout is CSS only, in
  `apps/bundle-viewer/src/app/playful.css` under `[data-style="playful"]`.
  Its illustrations (hero, folder, bundle, empty, not found, no hits,
  sign in, and a bundle without pages) were generated with Magnific in one
  style, 3D clay in the blue of the viewer with coral, yellow, mint and
  lilac, and stand in every page hidden, shown only by the variant. Folder
  tiles keep the image
  set for the folder or `/illustrations/folder.webp` (decision 97).
- **IF. The UI components as a bundle of their own** (2026-12-20,
  unconfirmed). The user asked for a documentation of the UI components.
  It is a fifth bundle in `manuals/`, `okf-ui-components` ("UI components
  of the OKF Viewer"), written for developers, beside the two
  specifications and outside the two bundles for the people who use the
  viewer (decision 100). It has three guides (overview, style sheet and
  tokens, style variants) and one reference page per group of
  components, with what each shows, its props and the data it takes. It
  names decision 6 and determination O as the reason the viewer has no
  outside component library. It stands in the folder Documentation of
  both library files and in `tests/manuals.test.ts`. Its cover photo, a
  steel tray of interface blocks on walnut, was generated with Magnific.
- **IH. Badges and buttons in the layout editor** (2026-12-20,
  unconfirmed). The user asked to configure more of the layout, such as
  the form and colour of the badges. Claude added a tab "Badges and
  buttons" to the editor: the form of badges (pill, rounded at 0.375rem,
  square), which also acts on the tags of a page and on chips, the fill of
  a badge of trust or status (soft, solid, outline), capitals, the colours
  of human-reviewed, machine-confirmed, unverified and lifecycle with
  their contrast, and the form of buttons (corner radius, pill, square).
  Playground presets pill buttons, as `playful.css` already drew them.
  The tab Colours got the colour of lines and frames. Machine-confirmed
  follows the accent until it has its own value. Everything is tokens and
  attributes on `html` (decision 107), no new class.
- **JU. Rhino as a shipped style variant** (2026-12-23, unconfirmed).
  Decision 131 follows determination ID: `rhino` is a third entry of
  `STYLES`, beside OKF, which stays the default, and Playground. Its rules
  stand in `apps/bundle-viewer/src/app/rhino.css`, its 21 pictures in
  `public/rhino/`; eleven show scenes generated with Magnific from the
  picture of the user as reference. Titles take a serif of the system, so
  no font is added. The hippo also replaces the photos of the welcome page
  and of the tiles of the settings. A folder tile keeps its image or the
  photo of a folder (decision 97). The name in the header gets the head of
  the hippo as its mark, the icon of the browser tab stays. The colours of
  a header no longer act inside its open menus, which stand on the page
  ground; this holds for every custom variant.
- **JX. The stage of the sign-in** (2026-12-23, unconfirmed). Decision 133
  holds for `/sign-in` with the form of the first admin, `/sign-up`,
  `/forgot-password` and `/reset-password`. `AuthStage` puts one of three
  pictures behind the form, all generated with Magnific: a steel cabinet
  with a key for OKF, an open door for Playground, the hippo with a key
  for Rhino. They replace the upright pictures that stood beside the form
  under Playground and Rhino. The pictures are square with an empty ground
  at the left and above, so they fill every window from 40rem on. Below
  it the picture stands above the card. First the picture stood above the
  card in every window narrower than 6:5 as well, which the user saw in a
  normal window on his Mac and did not want. A link below the card leads to the
  welcome page.
- **KE. The contract of a layout** (2026-12-24, unconfirmed). Decision 139
  in four steps: the contract, the pictures, the move of Playground and
  Rhino, the guide. A layout is a folder `apps/bundle-viewer/layouts/<id>/`
  with `layout.json`, and optionally `layout.css` and `images/`, without
  program code. It inherits directly from OKF, never from a third layout.
  The schema, the inheritance and the contrast stand in
  `@okfmono/okf-styles/layout`; the 26 places for pictures and the classes
  a style sheet may address are a matter of the viewer
  (`src/lib/layouts.ts`), and so is the check of the folders
  (`scripts/layout-check.ts`). A colour is a hex value or `oklch()`, so that
  the check computes its contrast. The colours of the header follow the page
  unless a layout names them, so OKF names none. `faint` is left out of the
  contrast, since it colours signs beside text. The German name and
  descriptions stand in `layout.json`, an exception to the rule on German,
  so that a layout lies whole in its folder. Font files of a layout and an
  icon of the browser tab are not part of version 1. Until the second step
  the pictures of OKF lie twice, in `layouts/okf/images/` and `public/`.
- **KF. The pictures of the layouts on the pages** (2026-12-24,
  unconfirmed). `LayoutImage` puts the picture of a place into the page as
  one `img`, rendered by the server for the layout that applies. A page
  carries the addresses of the place for every layout, a few hundred bytes,
  and the picture follows `data-style` on `html` in the browser. So a
  preview needs no request to the server, and a page never shows the colours
  of one layout with the pictures of another. The files are imported, so
  each has an address with a hash and may be cached for good; the build
  needs them by name, which `npm run layouts` writes into
  `src/lib/layout-files.ts`. OKF has rules for every place, also those it
  leaves empty, so that a layout without a style sheet can fill them. A
  bundle in focus without a cover shows the head of the library only where
  the layout brings its own (decision 98). The mark stays in `public/icons/`
  too, for the icon of the browser tab.
- **KG. Layouts of the application as shipped variants** (2026-12-24,
  unconfirmed). `@okfmono/okf-styles` keeps OKF, and an application names
  its further variants with `registerStyles()`; the state lies on
  `globalThis`, and the browser gets the list as a property of the page.
  This replaces the entries of `STYLES` from determinations ID and JU. The
  tokens of a layout are written complete into one style sheet, so that a
  layout nested in another, as in a sample, shows its own values. A colour
  of the header the layout leaves out stays a reference to the colour of
  the page, so that it follows a custom variant. `headingWeight` is only
  what the editor shows at first: Playground sets some headings lighter,
  and a rule for all of them would have changed its look. The sentences
  about the looks on `/welcome` and in `/install.md` take the names and
  descriptions from the folders and say nothing else about a layout.
- **KH. How a new layout is made** (2026-12-24, unconfirmed). The template
  lies in `apps/bundle-viewer/layout-template/`, outside `layouts/`, so
  that it is no layout to choose. It repeats values of OKF as a start, and
  a test keeps it equal to OKF. A command copies it. The guide is a page of
  `okf-ui-components`, since a layout is made in the code, not by an admin.
  The check asks that the signal words of the safety messages reach 4.5:1
  on `canvas` and `surface`. Their colours never change with a layout, so
  a dark page is refused, not shown with warnings nobody can read. A dark
  layout would need a second set of safety colours, which is left open.
- **KJ. How a layout brings fonts, a picture for bundles and a frame**
  (2026-12-25, unconfirmed). Fonts are WOFF2 files of at most 200 KB in
  `fonts/`, with the licence beside them, never an address of another
  server. Their family carries the identifier of the layout. The place
  `bundle-tile` may be empty, unlike `folder-tile`: then the drawn cover
  stays, and Playground and Rhino keep theirs. The picture of OKF is made
  from `end.webp`, moved to the right to leave room for the letters. Over a
  picture the letters have the colour of a title instead of white, since
  the pictures are light. The frame is a value of `layout.json`, not an
  entry of the editor. It surrounds the tiles of the start page, of a folder
  and of the settings, the only ones with lines, either the picture or the
  whole tile. A framed picture does not grow under the pointer, because it
  would cover the mat. No shipped layout had a frame then.
- **LC. The standard pictures of Rhino** (2026-12-27, unconfirmed). The user
  asked for default pictures for folders and bundles in Rhino. Both show the
  hippo of the other pictures and were generated with Magnific from the same
  reference. The rules of Rhino for the four tones of a drawn cover are gone,
  since no page shows one there any more. The letters over a bundle are 28
  instead of 34 percent of the height, so that two wide letters do not run
  into the dark sleeve.
- **LD. How Cortex is laid out** (2026-12-27, unconfirmed). The page is the
  cream of the picture, the ink its slate, the accent a darker coral, since
  the coral of the picture is too light for text. A tile is a panel with the
  slate line of `frame`, on a stepped base that only `layout.css` can draw. The
  given picture stands on the start page alone. The 24 others follow it and
  one more made after it, so that every place is filled. A featured bundle
  with a cover keeps the dark veil of OKF, without one it shows the light
  head.
- **LE. How a map stands in focus** (2026-12-27, unconfirmed). One thing is
  in focus, a bundle or a map, never both. `featured.json` keeps its form:
  the key of a map is that of its bundle with the route of the map behind a
  slash. The head shows the title and description of the map on the cover of
  the bundle and names the bundle above. It opens the first page of the map,
  as the card of the map does. The switch stands below that card, not on the
  page of the map (determination HP). A map that is gone gives the standard
  head, not its bundle, as determination GQ has it for a bundle.
- **LS. How Cookbook is laid out** (2026-12-28, unconfirmed). The name is
  Cookbook. The page is white, so that the photos carry the colour, with
  bottle green ink and tomato red as the accent. Young Serif and Alegreya
  Sans come with the layout. A recipe is recognised by the ids of its
  headings, in English and German, since the contract of the layouts holds
  no code and the type of a page is not in the markup. Whoever names the
  sections differently gets the usual lists.
- **LU. How a folder and a bundle have a layout** (2026-12-28, unconfirmed).
  Decisions 177 and 178. The field `layout` of a folder and the key
  `x-okf-viewer-layout` in the root `index.md` name a shipped layout or a
  custom variant. One that does not exist counts as none and is no fault of
  the library file, since an admin can delete a variant at any time. A
  bundle in several folders takes the first in the list with a layout. The
  graph, the tags and the types of one bundle or folder belong to the place,
  the search and the plugins do not. The switch is the feature
  `bundle-layout`; the layout of a folder has none, being a setting itself.
  The proxy hands the address of a page to the outermost layout, so that the
  first paint is right; `PlaceStyle` changes the variant from page to page.
- **MG. The old name of a renamed layout keeps working** (2026-12-30,
  unconfirmed). Decision 189. The identifier is `hippo`, also in the folder,
  the classes of colours and `OKF_STYLE`. `formerIds` in `layout.json` names
  `rhino`, and `currentStyleId` turns it into `hippo` wherever an identifier
  is read: the choice for everyone, the cookie of a visitor, `OKF_STYLE`, a
  folder, a bundle and the base of a custom variant. Nothing stored is
  rewritten. No layout and no custom variant can take a former identifier.
- **MJ. How Terracotta is laid out** (2026-12-30, unconfirmed). The name is
  Terracotta. The picture of the user is the model only and is not in the
  repository. On the start page the title stands at the right, as there, and
  the things at the left. The content is a sheet on a wall from 64rem on. The
  bright orange carries dark letters, and links take a darker one, for the
  contrast of 4.5:1. Outfit and Figtree come with the layout. A featured bundle
  with a cover keeps the dark veil of OKF.
- **MS. How the size of the tiles is chosen** (2027-01-01, unconfirmed).
  Decision 200. The slider moves in steps, and each step puts one more tile
  into a row, so that the rows always fill the page: three to seven on a wide
  window, two to five on a tablet, one to three on a phone. The text shrinks
  with the tile, and below 12.5rem the description is left out. The choice
  belongs to the visitor, not to the instance: the cookie `okf-tile-step`
  keeps it for a year, and the server reads it, so that nothing jumps. The
  page of a folder has the same slider and the same size.
