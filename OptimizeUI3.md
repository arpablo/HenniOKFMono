# A quieter OKF Viewer

14 December 2026 · Proposal based on `0153cc3` · [First review](OptimizeUI.md) · [Review by role](OptimizeUI2.md) · Extended the same day after a second review in the browser

**Start with one reading page.** A reader opening a search result should immediately recognize the source, see whether there is a warning and begin reading. Make the ordinary view good enough that entering reading mode is optional.

This is a delivery plan. All implementation tasks are open. Apply one interaction model to OKF, Standard and Elegant. Preserve their typography and color choices. Tide stays as determination GO left it, an optional fourth layout. Retiring it needs a decision of its own, which is still open (D3). Exclude its redesign and deletion from this work. Do not introduce a replacement theme, a new account preference or a second search engine.

Five points needed the owner's word before U1. The owner accepted all five recommendations on 14 December 2026 (decision 85). They stand under [Decisions D1 to D5](#decisions-d1-to-d5), and the plan below is written for them.

## Evidence and limits

The baseline used the German guest experience in Chromium, the example library and two viewports, 890 × 1120 and 1440 × 940 CSS pixels. The first visit opened the welcome screen. The library then showed 23 bundles across four folders. These are fixture counts. Signed-in screens, production data, real iPad Safari and assistive technology still need validation. Observations about account controls below come from the code.

| Screen | Observation | Decision to test |
| --- | --- | --- |
| Reading | On the German Fina S1 pressure gauge page the first image starts near y=525. Type, action, tags and trust each take space above it. | Move secondary metadata, consolidate actions and preserve the opening image at its natural aspect ratio. |
| Reading mode | Removing the bundle bar leaves the global header, type, tags and a separate exit row. | Give this mode a distinct purpose on tablets. |
| Desktop | Five bundle shortcuts appear before the table of contents. | Start with the current chapter. Put analysis tools one level deeper. |
| Search | The query Espresso returned 287 hits. The first three titles were identical, with different editions or sources. | Prioritize source identity and the relevant passage. |
| Library | Long lists of bundle names repeat similar titles and end in ellipses. | Start with folder name and count. |
| Welcome | A reading action, tour, agent link, facts and technical demonstration compete in the first screen. | Establish one primary entry. |

## Second review in the browser

The second review ran the viewer on the example library at `ed98701`, in English, as a guest and as an admin, in Chromium at 1440 × 940, 890 × 1120 and 390 × 844 CSS pixels. The page is `/bundles/fina-s1-scp-de/read/operation/reading-the-pressure-gauge`. Positions are in CSS pixels from the top of the document. Standard, Elegant and Tide were not photographed and belong to U0.

| Viewport | Role | Title at | Image at | Image at in reading mode | Controls above the image | The same in reading mode |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 940 | admin | 178 | 469 | 469 | 34 | 23 |
| 1440 × 940 | guest | 178 | 469 | 469 | 27 | 16 |
| 890 × 1120 | admin | 239 | 530 | 453 | 24 | 21 |
| 890 × 1120 | guest | 239 | 524 | 447 | 17 | 14 |
| 390 × 844 | admin | 251 | 644 | 547 | 18 | 15 |
| 390 × 844 | guest | 251 | 561 | 464 | 15 | 12 |

What the page shows today, from top to bottom, for an admin at 890 pixels: the site header, the bar of the bundle with the position, "Contents" and "Page details", the chapter as a breadcrumb, the type, the title, a first row of buttons (reading mode, bookmark, feature), the tags, a rule, the description, a second row (trust, comment on the whole concept), the image. That is eleven bands before the first content.

| Finding | Evidence | Where it is handled |
| --- | --- | --- |
| Two rows of actions frame the description. The first holds what the reader does with the page, the second holds trust, "Page details" and "Comment on the whole concept". Nothing tells a reader why a button stands in one row and not the other. | The rows start at y=296 and y=457 at 890 pixels. | U1, one action row |
| For a guest the first row holds one button, "Reading mode". | A row of 47 pixels for a button that moves nothing on a desktop. | U1 and decision D4 |
| At 390 pixels the buttons of an admin wrap into three lines and the second row into two. | The image starts at y=644 of 844. | U1, icons at narrow widths |
| Reading mode changes little. On a desktop it removes the column of the contents, which "collapse" already folds. Title and image do not move by a pixel. Below 1024 pixels it removes the bar of the bundle and wins 77 pixels at 890 and 97 at 390. | Table above. | U2 and decision D4 |
| Below 1024 pixels reading mode removes the only ways to the contents and to "Page details". The bar is hidden, and the button "Page details" of the head is hidden below 1024 pixels in every mode. | The list of controls at 890 and 390 pixels in reading mode holds neither. | U2, a fault whatever D4 decides |
| "Next" stands twice at the end of eight pages of the bundle `henniokf-quickstart`. The page ends with a section "Next" and one link, and the viewer adds "Previous" and "Next" right below it. Both lead to the same page. The fault is in the bundle, not in the viewer. No other bundle of `manuals/`, `knowledge/` or `examples/` has such a section. | `/bundles/henniokf-quickstart/read/using-it` | U1 and decision D5 |
| The position "Page 36 of 58" stands twice below 1024 pixels, in the sticky bar and under "Previous" and "Next". | Both are visible at the end of the page at 890 and 390 pixels. | U1 |
| On a desktop the title of the bundle stands twice, over the contents and in the breadcrumb. The five shortcuts stand above the contents, and the labels "Findings" and "Hazards" touch. "No findings." takes a line to say that nothing is there. | 1440 × 940 | U2 |
| The site header shows "Comments" as a word and the comment mode as an icon beside each other. | 1440 and 890 pixels, signed in | U4 |

## What should remain visible

Reading, exploring and administration are groups of tasks. They do not require a mode selector. Reading mode goes with decision D4, so the column "Reading mode" below no longer applies and is kept for the record.

| Element | Ordinary reading | Reading mode | Where to find more |
| --- | --- | --- | --- |
| Library, global search and account | Slim site header | Hide the site header, retain a keyboard exit and a visible exit action | Restore on exit |
| Bundle and chapter | Short linked context line with contents control | Contents control and compact source | Full path in contents |
| Title and useful summary | One heading and the authored description | Same | Never truncate the document title |
| Trust and urgent notices | Text status at the start of the action row, warnings before affected material | Same | Evidence and dates in page details |
| Page type and tags | One row of chips under the title, the type first and linked to the concepts of its type (decisions 25 and 54, decision D1) | Same | Tags and types of the bundle under Explore |
| Revision, identifiers, provenance | Page details action | Reachable from the same details action at every width | Reuse the existing details panel |
| Private bookmark | Direct toggle for eligible accounts | Keep available | Saved pages in favorites |
| Comment on the whole concept | Button with the number of the open comments in the action row, for whoever reads comments (determination GT) | Same | The comment mode for a paragraph, a figure or a field of the panel |
| Resolved or source | Switch in the action row, only on a page with embeds while the extension is on (decision 75) | Same | Unchanged |
| Public rating | End of article | Same | Existing controls |
| Feature on home page | Admin-only toggle beside the bookmark (determination GR, decision D2), an icon with a name at narrow widths | Same | Keep the settings selector as a second route |
| Graph, findings, types and tags | Explore with bundle scope preserved | Reachable after exit | Keep deep links and permissions |
| Previous and next pages | End of article with titles, once | Same | Keyboard and contents remain usable |
| Position in the bundle | Once, in the context line below 1024 pixels and under previous and next on a desktop | Same | Contents |

Never move safety notices, replacement guidance, access errors or unsaved work behind a menu. An unavailable translation must not silently change the displayed language. Status text must remain understandable without color.

## Decisions D1 to D5

Each point contradicted an earlier decision or removed something the owner had asked for. The owner accepted the five recommendations on 14 December 2026 ("I accept the 5 proposals"), recorded as decision 85. The last column is what was decided. 

| | Question | Earlier word | Decided |
| --- | --- | --- | --- |
| D1 | Where do type and tags of a page stand? | Decision 54: the tags of a concept always stand directly under its title. Decision 25: the type leads to the concepts of that type. The first version of this plan moved both into the details panel. | Tags stay under the title. The type joins them as the first chip and gives up its own row. Nothing moves into the panel. |
| D2 | Where does the admin feature a bundle? | Determination GR: a visible toggle beside the bookmark. The first version of this plan moved it into a More menu. | It stays visible in the one action row, as an icon with a name at narrow widths. Only admins see it, so it costs readers nothing. |
| D3 | Does Tide go? | Determination GO: Tide is an optional fourth layout. The first version of this plan called its retirement planned. | Tide is decided apart from this plan and is still open. Until then Tide stays and is checked, not redesigned. |
| D4 | Is reading mode worth keeping? | Determination GN added it on 13 December. | Remove it and let the bars slide away below 1024 pixels. See U2 for the three ways and their cost. |
| D5 | May the sections "Next" leave the quickstart? | The eight pages were written with them. | Yes. The viewer offers the same link at the same place, and outside the viewer the `index.md` of the bundle gives the order. |

## Delivery sequence

Each item is a proposed independently reviewable change. Estimates cover development and focused tests for one developer. They exclude Tide retirement, deployment approval, waiting for devices and major accessibility remediation uncovered in testing.

| Item | Work | Prerequisite | Days |
| --- | --- | --- | ---: |
| U0 | Lock the baseline and role matrix | Current main | 1 |
| U1 | Ordinary reading page | U0 | 2–3 |
| U2 | Reading mode removed, chapter navigation | U1 | 1–2 |
| U3 | Search results and filters | U0 | 2–3 |
| U4 | Global navigation and personal pages | U1, U3 | 2–3 |
| U5 | Library, featured bundle and welcome | U4 | 2–3 |
| U6 | Administration and role checks | U4 | 1–2 |
| U7 | Cross-device review and release | U2, U3, U5, U6 | 2–3 |

**First review after U1, 3–4 days.** Compare the same article before and after. U0–U2 form the first usable increment in 4–6 days. The complete proposal is 13–20 engineering days. Re-estimate after the first comparison.

### U0. Fix the comparison conditions

- [x] Fetch current main before coding. Reconcile this plan with any intervening changes. Read the viewer's installed Next.js guidance and package boundaries.
- [ ] Use an isolated example library. Photograph first visit, returning guest, reader with and without history, and admin. Compare with a sparse one-bundle installation and a featured bundle with and without a cover.
- [ ] Record current paths, visible actions, page scroll, focus order and query state. Include a short article, long title, missing description, warning, translated page, embedded material, active comment draft and a broken link.
- [ ] Record a baseline on actual Safari if available. Preserve screenshots separately from shipping assets. Use synthetic profiles and no production data.

**Accept** when the same fixtures, role and viewport reproduce the measurements of the second review above, and the same table exists for Standard, Elegant and Tide. Tide shares the reading page, so every later item is checked in Tide too, without redesigning it. If Tide has been removed by then, test legacy cookies and saved style names against a supported fallback. Check that the featured panorama, saved pages and opt-in history still work independently.

### The head of a page, before and after

The order below is the target of U1 for every width. A band that has nothing to show is not rendered.

| Band | Today | Proposed |
| --- | --- | --- |
| Context | Bar of the bundle below 1024 pixels, then the chapter as a breadcrumb in a row of its own | One line: contents, bundle, chapter, position, page details. On a desktop the breadcrumb alone, without the bundle that already stands over the contents |
| Type | A row above the title | First chip of the row under the title |
| Title | One heading | Unchanged |
| Actions, first row | Reading mode, bookmark, feature | Gone, merged into the one action row |
| Tags | A row under the first actions | A row directly under the title, after the chip of the type |
| Description | Under the tags and a rule | Unchanged |
| Actions | Trust, page details, comment on the whole concept, the switch of embeds | One row: trust, bookmark, comment on the whole concept with its number, page details with its number, the switch of embeds, feature for the admin |
| Notices | Stale, newer revision, findings, plugin, deprecated, hazards | Unchanged, in the same order |

The owner suggested moving "Comment on the whole concept" up into the row of "Reading mode". The proposal goes one step further and makes one row of the two, placed under the description, so that title, chips and description read as one block and every action of the page has one place. If the owner prefers the row directly under the title, only the position changes, not the work.

At 890 pixels the three bands that go (breadcrumb row, type row, first action row) are about 42, 40 and 47 pixels. The image moves from y=530 to about y=400. The first version of this plan asked for y=350, which was only reachable with the tags in the details panel.

### U1. Rebuild the article header first

- [x] Start with `apps/bundle-viewer/src/components/reading-page.tsx`, `reading-tools.tsx` and `tools.tsx`. Keep server-derived permissions and current page identity. Keep existing handlers for saves, section history and the featured bundle.
- [x] At tablet width use a context line with contents, bundle and position. Place the chapter in that line when space permits. Move the complete ancestry to contents. Avoid repeating the same source name in consecutive rows.
- [x] Show the title, the chips of type and tags, the description and one action row as in the table above. The row replaces the two of today, the `ReadingTools` of `tools.tsx` and `okf-page-head__actions` of `reading-page.tsx`. Keep `PagePanelButton`, `PageCommentButton` and `EmbedViewSwitch` with their numbers, their permissions and their classes for the tests. No More menu on the reading page: after the merge the row of an admin holds at most six controls, of a guest two.
- [x] Below 640 pixels show bookmark and feature as icons with an accessible name and a tooltip, and the comment button as its icon with the number. Keep the trust status as text. The row must fit one line at 390 pixels for an admin on a page without embeds.
- [x] Make the type the first chip of the row of tags, in a style of its own, linked as today. Keep the tags and their links where decision 54 put them. Preserve public ratings, comment anchors, embeds, concept relations and access to source metadata.
- [x] Show the position once. Below 1024 pixels it stands in the context line, so `PageNeighbours` leaves it out there.
- [x] Remove the section "Next" from the eight pages of `manuals/henniokf-quickstart` that end with it, after checking that each names the page the viewer offers as next. Update `generated.at` of each page and the log of the bundle (decision D5).
- [ ] Retain stale, newer revision, deprecated and hazard notices in document order. With multiple warnings allow the article to start lower. Avoid a fixed-height header or clipped text.

**Accept** on `/bundles/fina-s1-scp-de/read/operation/reading-the-pressure-gauge` at 890 × 1120 when the image starts at or above y=400 for an admin at default zoom (530 today), at 390 × 844 at or above y=500 (644 today), and at 1440 × 940 at or above y=400 (469 today). Title, type, tags and trust remain visible. Contents, bookmark for eligible users, the comment on the whole concept and details each take one activation at every width. A guest sees no row that holds a single button. "Next" and the position each appear once at the end of `/bundles/henniokf-quickstart/read/using-it`. Check a second text-only page, a page with embeds and a page of a bundle without the profile, which says "Comment on the whole page". Do not reduce body type, hide the summary or shrink the figure to pass.

### Result of U0 and U1, 14 December 2026

U1 is built (determination HA). U0 is done for the reading page only.

| Viewport | Role | Layout | Image at, before | Image at, after | Target |
| --- | --- | --- | ---: | ---: | ---: |
| 1440 × 940 | admin | OKF, Standard, Elegant | 469 | 376 | 400 |
| 890 × 1120 | admin | OKF, Standard, Elegant | 530 | 396 | 400 |
| 390 × 844 | admin | OKF, Standard, Elegant | 644 | 481 | 500 |
| 1440 × 940 | guest | OKF | 469 | 376 | |
| 890 × 1120 | guest | OKF | 524 | 390 | |
| 390 × 844 | guest | OKF | 561 | 477 | |
| 1440 × 940 | admin | Tide | 509 | 416 | |
| 890 × 1120 | admin | Tide | 557 | 443 | |
| 390 × 844 | admin | Tide | 658 | 516 | |

Five pages were measured in OKF (the gauge page, a page with embeds and a hazard, a deprecated page, a text page of the quickstart, the gauge page of the bundle without the profile) and two in the other layouts. "Next" and the position each stand once on every one of them, and no page scrolls sideways.

What was built differently from the tasks above, and why:

- Bookmark, feature and reading mode show an icon at every width, not only below 640 pixels. The row of an admin did not fit the width of the page with every word, in German least of all.
- The comment button shows "Comment" and keeps "Comment on the whole concept" as its name and its tooltip.
- Reading mode is offered from 1024 pixels on only, and the reading bar stays in the mode. That repairs the fault of the second review ahead of U2.
- The breadcrumb of a desktop keeps the bundle. With the contents folded nothing else names the source.
- On a page with embeds the switch between resolved and source wraps into a second line of the row.
- With a long trust badge and a number on the comment button the row can still wrap on a phone.

Not done from U0: the first visit, a reader with history, a sparse installation, the featured bundle, focus order, Safari. They belong to the items that change those pages. The screenshots in the manuals still show the old head.

### U2. Remove reading mode, then finish the chapter navigation

Reading mode was added with determination GN on 13 December. The second review measured what it does. On a desktop it hides the column of the contents and nothing else. The link "collapse" over the contents does the same and keeps a strip to bring them back. Below 1024 pixels it hides the bar of the bundle, wins 77 to 97 pixels and takes away the contents and the page details. After U1 the ordinary page has one context line and one action row, so the mode has even less left to remove.

Three ways stood to choose from. The owner chose the first with decision D4:

| Way | What happens | Cost |
| --- | --- | ---: |
| Remove | The button, its state, Escape and the labels go. "collapse" stays for the desktop. Below 1024 pixels the site header and the context line slide away while the reader scrolls down and return on scrolling up, without a mode. | 1 day |
| Sharpen | The mode hides the site header, the action row, the chips and the column, and keeps a slim bar with contents, source, page details and exit. It stays active from page to page until the reader leaves it. | 2–3 days |
| Keep as it is | Only the fault below 1024 pixels is repaired. | half a day |

**Decided: remove.** A mode pays when it changes the page clearly and the reader stays in it. Today it does neither, and a reader of a manual jumps between pages more than he sinks into one. Sharpening is the right choice only if the viewer is to serve long reading on a tablet. The bars that slide away give that reader most of the room without a button to learn. The tasks below are written for "remove".


- [x] In `packages/okf-react/src/reading-layout.tsx` and `page-panel.tsx` remove the context `ReadingMode`, its button in `tools.tsx`, the labels in both label sets and the cases in `e2e/reading-tools.spec.ts`. Keep the drawer and the collapsed state. No page of `manuals/` or `knowledge/` names the mode today. Check again before the change.
- [x] Below 1024 pixels let the site header and the context line leave on scrolling down and return on scrolling up or on focus inside them. Respect reduced motion. Preserve skip links. Preserve the current heading when sticky elements change height, and the offset of a section link.
- [x] Keep status and warnings. Let a reader reach contents and details at every width without losing the paragraph.
- [x] On desktop put the active branch of the outline first. Decision 54 keeps the shortcuts of the bundle as a compact bar under its title, so they stay, with room for five labels. Drop the line "No findings." when there are none, and name the bundle once, over the contents and not again in the breadcrumb. On a tablet use one drawer at a time. Avoid stacking the outline, details and comments over each other.
- [ ] Escape closes the innermost open surface first. Preserve unsent comments through mode changes and navigation guards. Respect reduced motion, browser back, direct section URLs and previous/next navigation.

**Accept** when no control of the reading page changes what another one already changes, contents and details open with one activation at 390, 890 and 1440 pixels, the bars return on scrolling up and on keyboard focus, and a section link lands with its heading visible. Check focus after rotation and after closing a panel on touch devices.

**Result, 14 December 2026.** Built as determination HB. A section link landed under the header and the bar before this change, at every width, and lands below them now. The breadcrumb of a desktop keeps the bundle, as determination HA says. Not checked and left open: the order in which Escape closes open surfaces, unsent comments across navigation, one drawer at a time on a tablet, and focus after rotation on a device.

### U3. Let readers distinguish similar results

- [x] In `apps/bundle-viewer/src/app/search/page.tsx` combine query, current scope and filter entry. Show the count and selected filters once. Keep active restrictions removable without reopening the panel. Keep advanced facets closed initially.
- [x] In `packages/okf-react/src/search-results.tsx` lead with the title. Give source and language one prominent line, retaining distinguishing edition identifiers. Keep the full bundle name accessible. Do not infer editions by parsing arbitrary names.
- [x] Show two or three lines of matching context with highlighted terms and compact trust text. Give warnings room. Move routine document type and full path into expandable details. Do not collapse different sources into one result.
- [x] Preserve ranking, pagination, suggestions, search parameters and back navigation. Keep the line above the hits that says when pages with some of the words follow (determination GV), and keep it apart from the count of the hits with every word. For zero results, identify the applied restrictions and offer to clear them. For long questions, preserve the full input.

**Accept** when the first three Espresso results are distinguishable without opening them. At least four ordinary short results should fit at tablet height on the fixed fixture. Verify a long bilingual title, narrow scope, no matches and restoring the same scroll position after returning from a hit.

**Result, 15 December 2026.** Built as determination HC, which the user confirmed. Much of the head existed already: the removable chips, the closed facets, the count with the place and the offers after no hit. New are the order of a hit, the line of the button Filter with the chips, and the sentence about filters after no hit. At 820 by 1180 pixels four whole hits for "espresso" fit, from three. Two hits of one bundle with the same title and language, as in a bundle that holds two manuals, show their path, since nothing else tells them apart. Not checked: a long bilingual title on a phone beyond the fixture, and the return from a hit in Safari.

### U4. Separate destinations from page actions

- [ ] Refine `apps/bundle-viewer/src/app/layout.tsx`, `apps/bundle-viewer/src/components/header-search.tsx` and the existing header menu. Give the comments one entry in the header: today the word "Comments" and the icon of the comment mode stand beside each other. Map the logo to the library. Keep search direct. Group graph, tags, types and enabled plugins under Explore. Keep general help and language access discoverable.
- [ ] Give eligible users a direct destination for saved material at `/favorites`. Distinguish private bookmarks, rated favorites and optional history. Preserve history opt-in, deletion and disabled states. Guests should never see another person's recent pages.
- [ ] At phone widths use library, search and a labeled menu. Place personal links, language and exploration inside the menu. Limit to one open panel. Keep account and administration in distinct groups. A global graph and a graph scoped to a bundle must name their scope.
- [ ] Keep keyboard search, visible focus, meaningful names for icon controls and touch-sized hit areas. Search shortcuts must ignore editable fields. Keep native links for navigation.

**Accept** when a guest can open the library, search and change language, a reader can reach saved items and account, and an admin can reach settings within two activations. Confirm existing URLs still work with direct entry and browser history.

### U5. Make the library a useful return point

- [ ] In `apps/bundle-viewer/src/app/page.tsx` and in `tiles.tsx` and `panorama.tsx` of `apps/bundle-viewer/src/components/`, order the page as search, one optional featured panorama, optional continuation, then the catalog. Keep the existing folder and all-bundles selector.
- [ ] For an eligible returning reader show one clear continuation action. If the panorama already offers that page, omit the duplicate. Show up to three recent pages only with history enabled. Omit empty sections and never show account-specific information in shared caches.
- [ ] Use a folder name and count by default. Keep any meaningful authored description. Move generated lists of contained names into the folder itself. Keep distinctive bundle names and covers. Preserve missing-cover fallback and automatic opening of a single bundle.
- [ ] For `/welcome`, retain one primary library action. Keep the tour as a secondary link. Place agent information, technical examples and facts further down. Preserve the first-visit behavior, language switch and direct links.

**Accept** when a guest can identify the first catalog item at tablet size with a normal hero, an expired featured bundle leaves no gap, a disabled history produces no placeholder and a returning reader reaches the saved section in one action.

### U6. Give administrators a separate workspace

- [ ] Keep `/settings` and its current server checks. Group destinations into Library (sources, folders, featured bundle), Appearance (site styles), People and access (users, access), and System (extensions, status, read-only semantic status).
- [ ] Separate personal layout from the site default in wording and placement. Label changes affecting every visitor before submission. Keep the featured selection reachable through settings and a scoped action in the article menu.
- [ ] Preserve direct routes, error messages and server checks on mutations. Moving a control does not change authorization. Keep model information read-only. Exclude MCP and embedding changes.

**Accept** with separate guest, reader and admin sessions. Verify direct URL denial as well as hidden controls. Change a personal style and confirm it stays private. Change the featured bundle and confirm a second session sees exactly one featured item.

### U7. Verify before release

| Task | Success criterion |
| --- | --- |
| Open a page and find its source | Reader can identify bundle, chapter and status without opening a panel |
| Compare editions | Select the correct source from identical titles and return to the same results |
| Continue reading | Same section after rotation, after the bars slide away and after return from details |
| Find technical evidence | Reach tags, type and provenance in at most two actions |
| Comment and save | Draft survives Escape, private bookmark remains private, rating remains separate |
| Follow a warning | Notice is visible before the affected passage at every width |
| Manage the site | Shared changes are clearly labeled, permission checks survive direct requests |

- [ ] Run Chromium at 320, 390, 768, 890, 1024 and 1440 CSS pixels. Test portrait and landscape, plus actual iPad Safari and VoiceOver when available. Record missing coverage explicitly. Test English and German, long words, 200% zoom, keyboard-only navigation, reduced motion and both color schemes where supported.
- [ ] Target 44 × 44 CSS pixel touch areas on primary controls. Check contrast, focus visibility, logical heading order and correct expanded states. No page-wide horizontal scrolling. Wide diagrams and tables can scroll within labeled regions.
- [ ] Count visible actionable controls above the first article block with overlays closed, excluding browser tools and in-content links. Compare the same account, viewport and page. Aim to halve duplicate or secondary controls. Never trade away critical actions to reach a count.
- [ ] Extend the existing viewer Playwright suites for reading tools, guests, phone, ratings, accounts, styles, library, folders and welcome. Add cases for panel focus and search history. Run `npm run check`, `npm run build --workspace=apps/bundle-viewer` and `npm run test:e2e`. Refresh relevant manuals, screenshots and knowledge pages as the implementation lands.
- [ ] Ask representative readers to find the S1 gauge page, check its source, inspect its tags and return to search without coaching. Record wrong turns, completion and first tap. Compare with the baseline. Restore a direct action if hiding it repeatedly causes failed tasks.

**Release rule** Block release for lost drafts, missing warnings, unauthorized access, lost reading position or broken deep links. Ship one reviewed change at a time. Keep presentation changes separate from persistence. Revert the affected change if it fails a critical check. Preserve bookmarks, settings and library data during rollback.
