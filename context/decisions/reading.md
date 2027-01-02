# Decisions: Reading

Decisions and determinations on the reading page, its panel and bars, tags, types, graph, maps as navigation.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

## Decided by the user

On 2026-12-06:

7. **The graph and the image viewer for several applications**
   (2026-12-06). A graph is limited to one bundle or is the local graph of
   a page.
8. **Determination T confirmed** (2026-12-06): the graph splits in two
   modules of `@okfmono/okf-index`, `graph-model` (types, `GRAPH_LIMIT`
   5000, `TYPE_COLOURS` 10, `typeSlots()`, `degreesOf()`; no import, safe
   in the browser) and `graph` (`bundleGraph()`, `localGraph()`,
   `readGraphRequest()`, `graphFor()`). A node's id is its `pageId`, since
   a graph never leaves its bundle. Without an index the functions answer
   null; an unknown bundle or page gives an empty graph.
9. **Determinations U to X confirmed** (2026-12-06):
   - U. Every page is a node; edges are the links between any two pages
     (`page_link`, kind `link`) and the path fields of concepts (`edge`).
     The graph of a bundle has the options `files` and `orphans`; the local
     graph has one or two steps.
   - V. The drawing uses Sigma.js 4, Graphology 0.26 and ForceAtlas2 0.10
     (MIT), dependencies of `@okfmono/okf-react`, loaded only in the
     browser, from a fixed start; colours from the tokens
     `--color-okf-graph-1` to `-10` and `-none`. A click opens the page
     through `next/navigation`; `next` is a peer dependency.
   - W. `LocalGraph` loads from a route of the application given as `src`
     and adds `depth`; client components take plain labels, no functions.
   - X. `ImageViewer` is rendered once in the layout, finds
     `.okf-content img.okf-image` (or `selector`) after every change of
     page and opens a modal dialog; images inside links stay links.
13. **Examples, tags and graphs in every application** (2026-12-06): the
    test bundles of the OKF project and the coffee machine bundle lie in
    `examples/`, with every front-matter key `x-` removed; the tag cloud
    and the graph view work in every application. Determinations AN to
    AS.
14. **Determinations AN to AS confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
23. **The layout and the type of the reading page are taken over as they
    are in the application the packages were ported from** (2026-12-08):
    the frame, the header, the footer, the reading view with its folding
    contents and the rendering of the body of a page. Determination DM.
24. **The menu and the search of the header too** (2026-12-08): the menu
    behind a button on a phone, and the search as a magnifier with a panel
    below the header, as in that application. Determination DN.
25. **The type of a page leads to the concepts of that type**
    (2026-12-08): at first within the bundle, with the choice of every
    bundle. Determination DO.
43. **The reading page with a panel on the right** (2026-12-08), from
    suggestions for the interface: on a phone "Contents" and "About the
    page" as actions of the reading bar, the panel from the right, nearly
    the full width, the reading position kept on closing; on the desktop
    the panel over the text, "Pin" turns it into a column on wide screens
    without making the text too narrow; the views "Details" (sources,
    date, tags, incoming links) and "Graph"; at the title only a compact
    trust status and the notice of a deprecated page with its successor;
    the bundle and the type not twice on a phone. The graph is a short
    orientation: the panel opens on "Details", the graph is a small view
    with a link to the large one, and another page brings back
    "Details". First this step; the search, comments at the paragraph,
    the start page and boxes of warnings follow one by one, each after
    the user's agreement. Determination EM.
44. **Determinations EH to EM confirmed, the view of the panel kept**
    (2026-12-08): EH to EM as they stand below under "Determined by
    Claude, confirmed". Keeping the view of the panel from page to page
    is better: whoever follows a link in the graph sees the graph of the
    next page. This replaces the return to "Details" of decision 43.
54. **Tools of a bundle and tags of a page** (2026-12-08): the links to
    the graph, the tags and the types of a bundle stand as a compact bar
    of icon buttons with a short word under the title of the bundle; the
    tags of a concept always stand directly under its title.
    Determination EX.
85. **The head of a reading page, reading mode and the quickstart**
    (2026-12-14): the user asked for a second look at the reading page
    and accepted the five recommendations D1 to D5 of `OptimizeUI3.md`
    ("I accept the 5 proposals"). The tags stay directly under the title
    as in decision 54, and the type becomes the first chip of their row
    in place of a row of its own, still linked as in decision 25. The
    button to feature a bundle stays visible beside the bookmark as in
    determination GR. The two rows of actions of the head become one.
    Whether Tide goes is decided apart from the plan and stays open, so
    Tide remains as in determination GO. Reading mode of determination
    GN is removed, and below 1024 pixels the site header and the bar of
    the bundle leave on scrolling down and return on scrolling up. The
    sections "Next" leave the eight pages of `henniokf-quickstart` that
    end with them. Determination HA.
92. **No bookmarks in the viewer** (2026-12-16): the user: remove the
    bookmarks, they are not needed, a reader uses the bookmarks of the
    browser. The button in the row of actions of a page, the button in the
    banner of the bundle in focus, the bookmarks on the start page of a
    bundle and and the list "Private bookmarks"
    under Favorites are gone. The reading history stays. This replaces
    the bookmark of determination GN. Determination HT.
99. **No block above the contents of a reading page** (2026-12-17). The
    user: the section before "Contents" can go. The title of the bundle
    with its link and "Contents by" are removed. The breadcrumb leads to
    the bundle, and the cards of the maps on its start page open a map.
158. **A reader for maps** (2026-12-27). The user wants a "Reader" beside the
     present view of a map. The outline of the map stands in the main view,
     single concepts open and close inline, and the levels of the headings
     are right. Determination LF.
159. **The reader shows the text alone** (2026-12-27). The user: only the
     pure text, no provenance, comments, ratings and the like.
161. **The reader shows a hazard once and draws no line beside a concept**
     (2026-12-27). The user: the left edge of an opened concept goes, and a
     hazard as a box with its name dotted below makes no sense.
     Determination LH.
162. **The page of a concept shows a hazard once, too** (2026-12-27). The
     user wants the repair of the reader on the page as well. Determination
     LH.
163. **The reader shows no index pages** (2026-12-27). The user: index
     pages can go from the reader. Determination LI.
166. **Page details show the same on the previous and the next page**
   (2026-12-27). The user: whatever was on show in the details of a page is
   on show again when paging forward or back.

167. **A compact page inspector with three views** (2026-12-28).
     The user chose the minimal panel with sections that unfold. Keep
     pinning and group the information under Overview, Connections and
     Technical. Leave out empty sections.
169. **A small image in a sentence stays in its line** (2026-12-28). The
     user saw that small icons stood as blocks of their own and tore the
     sentence of a step apart. Determination LO.
170. **The admin sets the height of an icon** (2026-12-28). The user wants
     the limit of decision 169 as a setting, with an explanation. LO.
172. **A hazard stands in the text or above it, never both** (2026-12-28).
     The user: a hazard the text integrates or embeds stands only there,
     and one that hangs on the concept without standing in its text stands
     before the text. Determination LP.
173. **The graphs of a page stand in place of its text** (2026-12-28). The
     small graph in Page details makes no sense to the user. Two links with
     clear titles stand there instead, and each shows its graph over the
     whole area. The contents stay beside it, folded if the reader folded
     them. LQ.
174. **A hazard of an embedded page stands before the embedded text**
     (2026-12-28). The user chose it over leaving the hazard out on the
     page that embeds. Determination LR.
176. **The head of a page stays** (2026-12-28): the breadcrumb, title, tags,
    description and actions of a concept, and of the reader of a map, do not
    scroll away. The reader folds them when more room is needed.
181. **Pages turn like leaves** (2026-12-29). The user wants to see a page
    turn when paging back and forward, and in the reader for maps the part
    that opens unfold. Determination LY.
182. **The page-turning effects have a switch** (2026-12-29). The user wants
    to switch them on and off in the configuration. Determination LY.
183. **A map as an e-book** (2026-12-29). The user wants an e-book made from
     the reader of a map, and agreed to this: EPUB, a button in the head of
     the reader, title, picture, contents to tap, concepts with pictures,
     tables and hazards, links inside the book, the others to the viewer,
     only what the reader may see, a switch in Viewer Configuration, the
     date and the link to the map on the first page. Determination LZ.
190. **The page rolls away like paper** (2026-12-30). The user did not like
     the leaf that swung over its left edge as a whole, and chose the
     rolling paper among three effects shown in motion. The other two were a
     sheet that glides away and a soft blend. Determination LY.
193. **A map as a PDF** (2026-12-30). The user wants a map as a PDF with
     Paged.js, and page size, margins and more to be set in the interface.
     The plan has three steps: the print view, the settings, the desktop
     application. After seeing a sample: a finer header and footer, links
     neither blue nor underlined, and as an option left and right pages with
     margins to match. Determination ML.
196. **The layout of a PDF is set in the interface** (2026-12-31). The user
     confirmed that the print is right and with it the second step of
     decision 193: page size, margins, type, header and footer and structure
     can be set, with a default of the admin and a choice of the reader.
     Determination MO.
197. **The reader also for index pages** (2026-12-31). The user wants the
     view of the reader for an ordinary `index.md` too: it resolves the
     index recursively and shows the result as a virtual map. Determination
     MP.
202. **A notice when a source changed after the check** (2027-01-01). The
     user wants a small notice on a page whose source in the same bundle
     changed after the page was checked, with the fields of OKF 0.3 alone: a
     line above the text and a mark at the source. The trust tier stays.

## Determined by Claude, confirmed

On 2026-12-06:

- **AP. Tags come from the front matter,** read only: normalized to
  lowercase with single spaces, counted per page once. `tag-model` in
  `@okfmono/okf-index` holds the pure part (types, `normalizeTag`,
  `cloudStep` with five steps on a logarithmic scale) so that
  `@okfmono/okf-react` can import it without SQLite; `tags` holds
  `tagCloud()` and `pagesWithTag()`.
- **AQ. The components** `TagCloud` and `TaggedPages` in the module
  `tags` of `@okfmono/okf-react`, labels in the section `tags`; `HeadLine`
  links the tags of a page when it gets `tagHref`.
- **AR. The addresses of tags:** `/tags` over every bundle, with `?bundle=` for
  one or `?folder=` for a folder and its subfolders, kept on the way to
  `/tags/<tag>`; a tag on a reading page of the library leads to its
  pages in that bundle. A tag no page of the scope carries is 404.
- **AS. The graph of the bundle viewer** moves from `/bundles/<slug>/graph` to
  `/graph?bundle=<slug>`, reached from the header with a choice of the
  bundle (the first by title without one); a graph still never leaves
  its bundle (decision 8). The header has "Graph" and "Tags".

On 2026-12-08, confirmed with decision 44:

- **EM. The panel of a page** (decision 43): the button is called
  "About the page" ("Zur Seite"), the views "Details" and "Graph", the
  pin "Pin" and "Unpin" ("Anheften", "Lösen"); the button of the
  contents in the reading bar is called "Contents" ("Inhalt"), its
  accessible name stays the long one. The panel can be pinned from a
  width of 90rem (1440px) on; pinned, it is 20rem wide and the view
  widens from 75rem to 97.5rem, so that the text keeps at least about
  44rem; below that width a pinned panel lays over the page when opened.
  Over the page it is at most 28rem wide, 92% on a phone, a modal
  dialog with the focus inside. Open holds for one address; the view is kept
  from page to page (decision 44), and a footnote or badge that points
  into the details opens "Details"; pinned is kept in `localStorage`. "Details" holds the head line (type,
  resource, tags, last changed), the sources, the provenance, the
  contract card, "Linked from" and all front matter; at the head stay
  the type, the title, the description, the badges, the notice of
  staleness and the banner of a deprecated page, which moves from the
  top of the body to the head. The details stay in the document while
  the panel is closed, so that a footnote to a source and the tier badge
  open the panel at their target. On a phone "Page n of m" is left out
  of the reading bar below 640px, and the breadcrumb leaves out the
  bundle, which the bar names. The header keeps its width while the
  panel is pinned.

On 2026-12-08, confirmed with decision 47:

- **DM. What of the layout is taken over** (decision 23): the width of
  the frame 75rem with a margin of 1.5rem, the translucent sticky header
  with the name on the left and on the right the search field, the muted
  links, the account and "EN | DE", the footer in one monospaced line;
  the reading view as `ReadingLayout` in `@okfmono/okf-react` with the
  column that folds and the drawer, its state under
  `okf-bundle-viewer:toc-collapsed`; the title with the accent rule; the
  reading width 46rem; the rules of `.okf-content` outside every layer.
  The mark beside the name and as icon of the page (`public/icons/`,
  `public/favicon.ico`), at the wish of the user. Left out: a subtitle, the status link in the footer (the admin reaches
  `/status` through the menu of the account), and the menu behind a
  button on a phone: there the header wraps into several lines. The
  buttons of the languages are named "EN" and "DE", the full name as
  tooltip. The browser tests check axe with reduced motion.
- **DN. How the menu and the search are taken over** (decision 24): the
  menu holds Graph, Tags, Favorites (for a user and the admin), the info
  sign to "About this viewer", the gear to a new page `/settings` with the
  pages of the admin as tiles (users, layout, status, sources, folders,
  with the photos of that application), and "Sign in" or the name of the
  account, leading to `/account`; the menu of the account with its
  dropdown is no longer in the header, `AccountMenu` stays in
  `@okfmono/okf-react`. The footer links `/status` for the admin. In place
  of the checkbox "Search the documentation" the search offers "Search
  only this bundle" on a page of a bundle, checked at first; for it
  `suggestions()` takes a bundle and `/api/search?suggest=1` the parameter
  `bundle`. The panel needs JavaScript, as there; the search page itself
  still works without.
- **DO. The concepts of a type** (decision 25): the route
  `/types/<type>` with the scopes of the tag pages (`?bundle=`,
  `?folder=`, none), reached from the type in the head line and from the
  label above the title of a concept, both for the bundle of the page;
  scoped, a link "Show the concepts of this type in all bundles" leads to
  `/types/<type>`. Only concepts are listed (the kind `concept`), the
  type compared as written, as the front matter has it; the list has the
  shape of the pages of a tag (`TaggedPages`); a type without concepts in
  the scope is 404. The heading and the name of the link are "Concepts of
  type {type}".
- **DT. The entry to all types** (decision 28): `/types` with the scopes
  of the tags, the types of the concepts as a cloud of the same form as
  the tags (`TypeCloud`, `typeCounts()`), each leading to
  `/types/<type>` in the same scope; "Types" in the menu after "Tags",
  "Types of the bundle" beside "Tags of the bundle", "Types in this
  folder" beside "Tags in this folder", "All types" on the page of a
  type. A concept without a type is not counted.

## Determined by Claude, unconfirmed

- **EX. The look of the bar and the tags** (decision 54): three equal
  buttons in a grid, an icon above a short word ("Graph", "Tags",
  "Types"), the full name as accessible name and title; the tags as
  chips with a tag icon on the soft accent ground, between the title and
  the accent rule. The tags stay in the head line of "Details" as well.
- **EY. Index and log apart in the graph, without "Apply"** (asked by the
  user on 2026-12-09): `GraphOptions` has `index` and `log` in place of
  `files`; the address takes `index=hide` and `log=hide`, and the older
  `files` still stands for both where they are absent, so that old
  addresses keep working. On `/graph` the three boxes ("Index files",
  "Log", "Pages without links") change the address in place with
  `router.replace()` as soon as one is ticked or cleared, and the server
  draws the graph anew; the box shows the choice at once
  (`useOptimistic`). The button "Apply" remains only inside `noscript`.
  A change costs one query of the index and one new layout in the browser,
  as a click on "Apply" did before.
- **FO. Maps as navigation** (decision 63, step 4): a bundle with maps
  shows "Contents by" in the bar of the bundle, with "Folders" and each
  map by title. The choice stands in the address as `?map=<route of the
  map>`; the contents, the breadcrumb, previous and next and the page
  number follow the map, and their links keep the choice. Links in the
  body did not carry it until decision 148. A map entry that
  links another map takes in that map's structure below the entry, once
  on each way. Choosing a map leads to the page shown where the map
  holds it, else to the map page. The example map "Your first espresso"
  (type `Reading path`) is the same in both Fina SCP bundles, with one
  id.
- **GL. Source names and the reading bar** (2026-12-13, unconfirmed).
  The viewer accepts an optional `x-okf-viewer-short-title` in the front
  matter of the root index. It takes one line of up to 80 characters.
  Search shows it beside the full source name. The mobile bar uses it
  when available and otherwise wraps the original title. Folder entries
  in the library file accept a one-line `description` of up to 240
  characters. The language filter uses the effective language recorded
  for each page. Pages with no such value stay available under
  `language=unknown`. The interface language never filters documents.
- **GN. Private reading tools** (2026-12-13, unconfirmed).
  The viewer stores bookmarks separately from ratings in the accounts
  database. History requires an explicit choice on Favorites. The newest
  50 distinct pages stay until cleared or displaced. Pausing keeps them.
  The viewer records a visible page after hydration and checks the account
  and consent again when writing. Reading mode applies to the current page
  and leaves the saved panel preferences intact.
- **GO. Tide and section links** (2026-12-13, unconfirmed).
  Tide is an optional fourth layout. The library overview uses the
  existing index and the signed-in reader's own lists. A single bundle
  also gets the overview in Tide. OKF stays the default.
  With history enabled, a pause in scrolling saves a heading ID on the
  current visit. A delayed update cannot recreate a deleted visit.
- **HA. The one row of actions of a reading page** (decision 85,
  2026-12-14, confirmed by the user on 2026-12-15). The plan asked for one row and for icons at
  narrow widths. The row did not fit the 46rem of the page with every
  word, least of all in German, so three things were settled while
  building. Bookmark, feature and reading mode show an icon at every
  width and carry their words as accessible name and as title. The
  button for the comment on the whole page shows the word "Comment"
  ("Kommentieren") and keeps "Comment on the whole concept" or "Comment
  on the whole page" as its name, and below 640 pixels it shows the icon
  and the number alone. Reading mode is offered from 1024 pixels on
  only, and the reading bar stays in the mode, because below that width
  the mode took away the only ways to the contents and to the details.
  The breadcrumb of a desktop keeps the bundle, against the plan: with
  the contents folded nothing else names it. The order of the row is
  trust, bookmark, comment, details, feature, reading mode, embeds, so
  that the wide switch of the embeds wraps alone. The row of chips is
  named "Type and keywords". The image of the measured page starts at
  y=376, 396 and 481 at 1440, 890 and 390 pixels for an admin, from 469,
  530 and 644.
- **HB. Without reading mode, with bars that leave** (decision 85,
  2026-12-14, confirmed by the user on 2026-12-15). Reading mode of determination GN is removed
  with its button, its state, Escape and its labels. Below 1024 pixels
  the header and the reading bar leave upwards once the reader is 200
  pixels down the page and scrolls down by 8 pixels or more, and return
  on the first such movement up. They stay while the keyboard focus is
  in one of them, while a menu or the search of the header is open and
  while the drawer of the contents is open. The motion takes 200
  milliseconds and none with reduced motion. `ReadingLayout` sets
  `data-okf-bars-away` on the root element, and the application moves
  its header by it, since the header belongs to the application. Found
  on the way and repaired: a section link landed 16 pixels below the top
  of the window, under the header and the bar, at every width. The
  layout now sets the token `--spacing-okf-anchor` to their height and
  goes to the section of the address again after the first render. The
  line "No findings." above the contents is gone, and the shortcuts of
  the bundle are set a little smaller, so that five labels do not touch.
  The shortcuts stay where decision 54 put them.
- **HT. Stored bookmarks stay** (decision 92, 2026-12-16, unconfirmed).
  The rows of the kind `saved` in the table `reading_entry` of the
  accounts database are no longer written or read, and nothing deletes
  them. The table keeps its check on the kind, so that an existing
  database needs no migration. A later cleanup can delete them.
- **KO. How the contents keep the current page in view** (2026-12-25,
  unconfirmed; the user asked that the chosen page be visible).
  `ReadingLayout` keeps how far the contents were scrolled in the module,
  per bundle, since every page mounts the view anew. When the current page
  is then out of view, it comes to the middle. The same runs when the
  drawer opens. Once the reader scrolls the contents himself, they stay
  where he put them until the next page.
- **LF. How the reader of a map works** (decision 158, 2026-12-27,
  unconfirmed). It has an address of its own,
  `/bundles/<slug>/reader/<map>`, without the contents on the left, since
  the outline is the page. The title is level 1, the entries begin at 2, and
  the highest heading inside a concept stands one below its entry. Beyond
  level 6 an `h6` carries `aria-level`. A gap an author leaves between two
  headings of a page stays. All concepts are closed at first. A server action
  fetches a text when it is opened, eight at a time for "Open all", so that a
  map of a hundred pages opens at once. After decision 159 a text is the
  body alone. Badges, the notices of staleness and lifecycle, the description
  and the link to the page are gone, and an embed stands in the text without
  its frame. Safety messages stay, since they are content. A page without a
  body shows its description. A link to a page of the map opens its entry. The open concepts
  are kept for the tab (`sessionStorage`). The ways in are a link below the
  card of the map and a button in the row of actions of a page read along the
  map. The card and the map in focus still open the first page.
- **LH. Where a hazard stands in the reader** (decision 161, 2026-12-27,
  unconfirmed). A page of the Fina S2 in `fina-scp-combined` embeds hazards
  under paths its bundle does not have, since a page there keeps the text of
  its former bundle, and names the same hazards by concept id. The reader
  sets the hazard in the place of the embed when a hazard of the page has the
  file name the embed names, and leaves it out above the text. Every other
  link without a target is plain text there. After decision 162 the page of
  the concept places its hazards the same way, and it still marks every
  other link without a target, so that an author sees what is missing. The
  switch of the embeds stands on such a page too. The finding `link-broken`
  stays.
- **LI. What becomes of an index page in the reader** (decision 163,
  2026-12-27, unconfirmed). With entries below it, it is their group: a
  heading without a button, so that the outline and the levels stay. Without
  any it is left out, and so is a group that has nothing left. A link to an
  index page of a group leads to its heading, a link to one that is left out
  to its page. The contents along a map keep the index pages.
- **LL. What Page details keep from page to page** (decision 166,
  2026-12-27, unconfirmed). Kept are the unfolded parts by name, whether or
  not the next page has the part, the view, the two steps, the legend and
  the list of the graph, and the place scrolled to, as the part at the upper
  edge, since the parts above it differ in length. Over the page the open
  panel stays open on the next page from 64rem on, which changes EM. Below
  that it covers the page, so moving on closes it, and it opens as it was.
  A panel that was closed stays closed. The state lasts until the next load
  of the page, only the pin is kept in `localStorage`. A thread of comments
  belongs to its page and is not taken along.
- **LO. Which images are icons** (decision 169, 2026-12-28, unconfirmed). An
  icon is an image of at most 64 pixels in height that stands beside words in
  its paragraph, list item or heading, or in a cell of a table. It is shown
  no taller than 1.6 times the type, without the frame, and the image viewer
  leaves it out. A larger image, one of unknown size and one that stands
  alone stay blocks, so a photo after a line of text looks as before. The
  limit is a number from 0 to 1000 in the section "Text" of
  `/settings/viewer` (decision 170), kept in `display.json` of the data
  directory and in the backup. An icon taller than 64 pixels is marked as
  shrunk and still opens large with a click.
- **LP. What counts as a hazard in the text** (decision 172, 2026-12-28,
  unconfirmed). Only an embed of the whole hazard does, since only that sets
  the box with the signal word. A plain link and an embed of one section
  leave the hazard above the text. The reader for maps follows the same
  rule. `read_page` over MCP still lists every hazard of a page, because an
  agent names them before the steps.
- **LQ. How a graph stands in place of the text** (decision 173, 2026-12-28,
  unconfirmed). It is the same page with `?graph=page` or `?graph=bundle`,
  so the contents, the map and the way back in the browser stay. The links
  read "Graph of this page" and "Graph of the whole bundle". The graph fills
  the window below the header, without the panel, with two tabs and a button
  back to the text. The legend and the two steps stay from page to page, as
  LL says, the list does not. The button "Full screen" is gone from there.
  `/graph` stays as it is for the ways in from Explore and the start page
  of a bundle. On a phone the panel closes when a graph is opened.
- **LR. Which hazards an embedded text brings along** (decision 174,
  2026-12-28, unconfirmed). Those of its page that the embedding page does
  not show elsewhere, so each stands once, at the first text that has it. Of
  an embedded section a hazard is left out that its page embeds in another
  section. They are shown only while the embeds are set in. The page that
  embeds does not have them, so its own `hazards` and the pages a hazard
  applies to stay as they were. Over MCP each entry of `embeds` names them.
- **LW. How often a graph tries to draw** (2026-12-28, unconfirmed). A graph
  that gets no WebGL context tries again after 200 and after another 800
  milliseconds. Only then does it say that the browser cannot draw it, with
  its list. A browser without WebGL shows that one second later than before.
- **LT. When the head of a page is a line** (decision 176, 2026-12-28,
  unconfirmed). Folded, it shows the title and the button, and the browser
  keeps that in `localStorage` for every page and every map. Where the header
  and the head leave the text less than 40 percent of the window, as on a
  phone, the head scrolls until only the height of the line is left and then
  is the line, without a jump of the text. Unfolded there it lies over the
  text, and this is not kept. The notices on staleness and lifecycle and the
  hazards scroll with the text. In the reader the button that opens all
  concepts moved into the head. The keys for a page and the space bar go by
  the visible text, since the browser would skip lines behind the head.
- **LY. When a page turns and a concept unfolds** (decision 181,
  2026-12-29, unconfirmed). Only Previous and Next turn the leaf. Forward
  it rolls away from its lower right corner, back it rolls in the same way,
  in 0.75 seconds (decision 190). Its back is blank. The contents, the search, links
  in the text and the buttons of the browser change the page at once. The
  header, the contents and the panel stay where they are. A concept unfolds
  from its heading and folds again when closed. One that a link leads to, or
  that was open before, stands open at once, so that its place does not move.
  With reduced motion nothing moves. One switch in Viewer Configuration, the
  feature `page-turn`, holds for both effects and is on by default (decision
  182).
- **LZ. How a map becomes an e-book** (decision 183, 2026-12-29,
  unconfirmed). The server makes the file at the request
  (`/bundles/<slug>/ebook/<map>`) and keeps none. The cover is the first
  image of the map, else the one of its bundle, else there is none. An entry
  of the first level is a chapter, and each concept begins on a new page.
  The language is that of the map or its bundle under the profile, else
  English or German by the frequent words of the text. Images go in
  unchanged. The font, size and colours are those of the reading device, not
  of the layout. The feature `ebook` is on by default and needs `reader`.
- **ML. How a map is laid out for a PDF** (decision 193, 2026-12-30,
  unconfirmed). The browser makes the PDF through its dialog to print, from
  the page `/bundles/<slug>/print/<map>`; the server makes none. Paged.js
  1.0.0-alpha.4 fills the pages, as an unchanged file in `public/print/`: it
  names Safari as supported, keeps headings with their text and was about nine
  times as fast as 0.5.0 on 504 pages. The type is Source Serif 4 with Inter,
  one file per weight, not the layout of the viewer. A4 with equal margins is
  the default. Above the text stand the title of the map and of the chapter
  over a thin line, below it the page number. The title page shows the image
  the e-book has on its cover. The feature `pdf` is on by default and needs
  `reader`.
- **MO. Where the layout of a PDF is set and which choice counts** (decision
  196, 2026-12-31, unconfirmed). The print view has a panel **Layout**, and
  the settings have the tile **PDF layout** in the area Viewer, with the right
  `extensions` and pictures of its own in all layouts but Playground. The
  address comes first, then the cookie `okf-print` of the browser, then
  `print.json` of the data directory, then the layout of the viewer. Margins
  are narrow, normal, wide or own values from 5 to 60 mm, the type from 7 to
  16 pt. An address with any value ignores the cookie, so that a link shows
  the same to everybody. The admin can carry a layout from a map into the
  settings, where it counts once saved.
- **MP. How an index becomes a map for the reader** (decision 197,
  2026-12-31, unconfirmed). `indexTree()` reads the lists of an `index.md` by
  the rules of a map, at the request, and follows every index they link. Each
  page stands once, at its first place. Left out are the maps, which order the
  same pages again, `log.md`, and a link up to an index of a folder above. A
  page that no index lists is missing. A folder without an index gives its
  pages by the outline. The text of an index is not shown, as in a map
  (decision 163). The ways in are the start page of a bundle and the
  page of each index that lists anything, not every concept page. The feature
  `reader` switches it, without the extension `maps`. Links keep their plain
  address, since an index is no choice of contents.
- **MU. When a source counts as changed after the check** (decision 202,
  2027-01-01, unconfirmed). The `generated.at` of the source is held against
  the latest current check that carries the tier, so a nightly process does
  not hide an older human review. The `last_modified` of the entry is not
  used, since it is a copy that can differ. Sources outside the bundle give
  no notice, one level deep only, and there is no switch. MCP, the search and
  the reader for maps do not name it.
- **NE. How a link to an image opens** (2027-01-02, unconfirmed). The user
  reported that an image opened by a link could not be closed: the file filled
  the window without a header, in the desktop app without any button. A link to
  an image of the bundle now opens in the image viewer, in the browser too. A
  link to another file, such as a PDF or a text, still opens the file itself.
- **MA. Where the focus goes when a link leads into the reader**
  (2026-12-29, unconfirmed). The heading of the entry takes the focus,
  without a frame, and no longer its button, which browsers framed although
  nobody had pressed a key. The next Tab leads to the button with its frame.
