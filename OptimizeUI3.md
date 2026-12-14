# A quieter OKF Viewer

14 December 2026 · Proposal based on `0153cc3` · [First review](OptimizeUI.md) · [Review by role](OptimizeUI2.md)

**Start with one reading page.** A reader opening a search result should immediately recognize the source, see whether there is a warning and begin reading. Make the ordinary view good enough that entering reading mode is optional.

This is a delivery plan. All implementation tasks are open. Apply one interaction model to OKF, Standard and Elegant. Preserve their typography and color choices. The owner plans to retire Tide separately. Exclude its redesign and deletion from this work. Do not introduce a replacement theme, a new account preference or a second search engine.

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

## What should remain visible

Reading, exploring and administration are groups of tasks. They do not require a mode selector. The existing reading mode remains a separate optional distraction-free view.

| Element | Ordinary reading | Reading mode | Where to find more |
| --- | --- | --- | --- |
| Library, global search and account | Slim site header | Hide the site header, retain a keyboard exit and a visible exit action | Restore on exit |
| Bundle and chapter | Short linked context line with contents control | Contents control and compact source | Full path in contents |
| Title and useful summary | One heading and the authored description | Same | Never truncate the document title |
| Trust and urgent notices | Text status next to title, warnings before affected material | Same | Evidence and dates in page details |
| Page type, tags, revision, identifiers, provenance | Page details action | Reachable from the same details action | Reuse the existing details panel |
| Private bookmark | Direct toggle for eligible accounts | Keep available | Saved pages in favorites |
| Public rating and comments | Feedback entry with count where useful | Keep active draft and return path accessible | Existing feedback controls and end of article |
| Feature on home page | Admin-only action in More | Exit reading mode first | Keep the settings selector as a second route |
| Graph, findings, types and tags | Explore with bundle scope preserved | Reachable after exit | Keep deep links and permissions |
| Previous and next pages | End of article with titles | Same | Keyboard and contents remain usable |

Never move safety notices, replacement guidance, access errors or unsaved work behind a menu. An unavailable translation must not silently change the displayed language. Status text must remain understandable without color.

## Delivery sequence

Each item is a proposed independently reviewable change. Estimates cover development and focused tests for one developer. They exclude Tide retirement, deployment approval, waiting for devices and major accessibility remediation uncovered in testing.

| Item | Work | Prerequisite | Days |
| --- | --- | --- | ---: |
| U0 | Lock the baseline and role matrix | Current main | 1 |
| U1 | Ordinary reading page | U0 | 2–3 |
| U2 | Reading mode and chapter navigation | U1 | 2–3 |
| U3 | Search results and filters | U0 | 2–3 |
| U4 | Global navigation and personal pages | U1, U3 | 2–3 |
| U5 | Library, featured bundle and welcome | U4 | 2–3 |
| U6 | Administration and role checks | U4 | 1–2 |
| U7 | Cross-device review and release | U2, U3, U5, U6 | 2–3 |

**First review after U1, 3–4 days.** Compare the same article before and after. U0–U2 form the first usable increment in 5–7 days. The complete proposal is 14–21 engineering days. Re-estimate after the first comparison.

### U0. Fix the comparison conditions

- [ ] Fetch current main before coding. Reconcile this plan with any intervening changes. Read the viewer's installed Next.js guidance and package boundaries.
- [ ] Use an isolated example library. Photograph first visit, returning guest, reader with and without history, and admin. Compare with a sparse one-bundle installation and a featured bundle with and without a cover.
- [ ] Record current paths, visible actions, page scroll, focus order and query state. Include a short article, long title, missing description, warning, translated page, embedded material, active comment draft and a broken link.
- [ ] Record a baseline on actual Safari if available. Preserve screenshots separately from shipping assets. Use synthetic profiles and no production data.

**Accept** when the same fixtures, role and viewport reproduce the measurements. If Tide has been removed, test legacy cookies and saved style names against a supported fallback. Check that the featured panorama, saved pages and opt-in history still work independently.

### U1. Rebuild the article header first

- [ ] Start with `apps/bundle-viewer/src/components/reading-page.tsx`, `reading-tools.tsx` and `tools.tsx`. Keep server-derived permissions and current page identity. Keep existing handlers for saves, section history and the featured bundle.
- [ ] At tablet width use a context line with contents, bundle and position. Place the chapter in that line when space permits. Move the complete ancestry to contents. Avoid repeating the same source name in consecutive rows.
- [ ] Show the title, a compact textual trust indicator and the description. Group bookmark, reading mode and details in a single action area. Place secondary actions in More. At narrow widths keep title and status readable and move lower-priority actions into the menu before wrapping. Hide empty groups.
- [ ] Transfer tags and type to the top of the existing details panel, close to translations and provenance. Preserve tag links, public ratings, comment anchors, embeds, concept relations and access to source metadata. Avoid nested menus.
- [ ] Retain stale, newer revision, deprecated and hazard notices in document order. With multiple warnings allow the article to start lower. Avoid a fixed-height header or clipped text.

**Accept** on `/bundles/fina-s1-scp-de/read/operation/reading-the-pressure-gauge` at 890 × 1120 when the image starts at or above y=350 at default zoom, the title and trust remain visible, and content, bookmark for eligible users and details each take one activation. Check a second text-only page. Do not reduce body type, hide the summary or shrink the figure to pass.

### U2. Make reading mode useful

- [ ] In `packages/okf-react/src/reading-layout.tsx` reuse the current drawer, collapsed state and mode state. Keep site header suppression local to an active reader. Preserve skip links and restore the triggering control on exit.
- [ ] Keep a small bar with contents, source and an explicit exit. Keep status and warnings. Let a reader reach details without losing the paragraph. Preserve the current heading when sticky elements change height.
- [ ] On desktop put the active branch of the outline first. Move the five shortcuts, folder information and routine findings into bundle exploration. On a tablet use one drawer at a time. Avoid stacking the outline, details and comments over each other.
- [ ] Escape closes the innermost open surface first. Preserve unsent comments through mode changes and navigation guards. Respect reduced motion, browser back, direct section URLs and previous/next navigation.

**Accept** when entry and exit retain the same paragraph, a keyboard user can leave every panel and the global header returns after leaving the reader. Check focus after rotation and after closing a panel on touch devices.

### U3. Let readers distinguish similar results

- [ ] In `apps/bundle-viewer/src/app/search/page.tsx` combine query, current scope and filter entry. Show the count and selected filters once. Keep active restrictions removable without reopening the panel. Keep advanced facets closed initially.
- [ ] In `packages/okf-react/src/search-results.tsx` lead with the title. Give source and language one prominent line, retaining distinguishing edition identifiers. Keep the full bundle name accessible. Do not infer editions by parsing arbitrary names.
- [ ] Show two or three lines of matching context with highlighted terms and compact trust text. Give warnings room. Move routine document type and full path into expandable details. Do not collapse different sources into one result.
- [ ] Preserve ranking, pagination, suggestions, search parameters and back navigation. For zero results, identify the applied restrictions and offer to clear them. For long questions, preserve the full input.

**Accept** when the first three Espresso results are distinguishable without opening them. At least four ordinary short results should fit at tablet height on the fixed fixture. Verify a long bilingual title, narrow scope, no matches and restoring the same scroll position after returning from a hit.

### U4. Separate destinations from page actions

- [ ] Refine `apps/bundle-viewer/src/app/layout.tsx`, `header-search.tsx` and the existing header menu. Map the logo to the library. Keep search direct. Group graph, tags, types and enabled plugins under Explore. Keep general help and language access discoverable.
- [ ] Give eligible users a direct destination for saved material at `/favorites`. Distinguish private bookmarks, rated favorites and optional history. Preserve history opt-in, deletion and disabled states. Guests should never see another person's recent pages.
- [ ] At phone widths use library, search and a labeled menu. Place personal links, language and exploration inside the menu. Limit to one open panel. Keep account and administration in distinct groups. A global graph and a graph scoped to a bundle must name their scope.
- [ ] Keep keyboard search, visible focus, meaningful names for icon controls and touch-sized hit areas. Search shortcuts must ignore editable fields. Keep native links for navigation.

**Accept** when a guest can open the library, search and change language, a reader can reach saved items and account, and an admin can reach settings within two activations. Confirm existing URLs still work with direct entry and browser history.

### U5. Make the library a useful return point

- [ ] In `apps/bundle-viewer/src/app/page.tsx`, `tiles.tsx` and `panorama.tsx`, order the page as search, one optional featured panorama, optional continuation, then the catalog. Keep the existing folder and all-bundles selector.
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
| Continue reading | Same section after mode change, rotation and return from details |
| Find technical evidence | Reach tags, type and provenance in at most two actions |
| Comment and save | Draft survives Escape, private bookmark remains private, rating remains separate |
| Follow a warning | Notice is visible before the affected passage in either reading view |
| Manage the site | Shared changes are clearly labeled, permission checks survive direct requests |

- [ ] Run Chromium at 320, 390, 768, 890, 1024 and 1440 CSS pixels. Test portrait and landscape, plus actual iPad Safari and VoiceOver when available. Record missing coverage explicitly. Test English and German, long words, 200% zoom, keyboard-only navigation, reduced motion and both color schemes where supported.
- [ ] Target 44 × 44 CSS pixel touch areas on primary controls. Check contrast, focus visibility, logical heading order and correct expanded states. No page-wide horizontal scrolling. Wide diagrams and tables can scroll within labeled regions.
- [ ] Count visible actionable controls above the first article block with overlays closed, excluding browser tools and in-content links. Compare the same account, viewport and page. Aim to halve duplicate or secondary controls. Never trade away critical actions to reach a count.
- [ ] Extend the existing viewer Playwright suites for reading tools, guests, phone, ratings, accounts, styles, library, folders and welcome. Add cases for panel focus and search history. Run `npm run check`, `npm run build --workspace=apps/bundle-viewer` and `npm run test:e2e`. Refresh relevant manuals, screenshots and knowledge pages as the implementation lands.
- [ ] Ask representative readers to find the S1 gauge page, check its source, inspect its tags and return to search without coaching. Record wrong turns, completion and first tap. Compare with the baseline. Restore a direct action if hiding it repeatedly causes failed tasks.

**Release rule** Block release for lost drafts, missing warnings, unauthorized access, lost reading position or broken deep links. Ship one reviewed change at a time. Keep presentation changes separate from persistence. Revert the affected change if it fails a critical check. Preserve bookmarks, settings and library data during rollback.
