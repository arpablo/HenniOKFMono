# OKF Viewer usability review

**Keep the model visible from search to reading.** In the sample library, a search for “espresso” returns 282 results. The first three have the same title. Once a reader chooses one on a phone, the toolbar cuts off the model name. Someone who wants the S1 instructions has to check the contents panel to confirm which manual they opened.

## What I checked

On 13 December 2026 I ran revision `7eeba31` with `examples/library.json` in a temporary copy. I used Chromium in German as a guest at 1366 × 900 and 390 × 844 CSS pixels. Each link below opens the corresponding screenshot.

1. Visit the [welcome page](docs/ui-audit/welcome.png) and open the library on [desktop](docs/ui-audit/home.png) and [mobile](docs/ui-audit/mobile.png).
2. Search for “espresso” on [desktop](docs/ui-audit/search.png) and [mobile](docs/ui-audit/results.png). Expand the [filters](docs/ui-audit/filter.png).
3. Inspect the German Fina S1 reading path on [desktop](docs/ui-audit/read.png) and [mobile](docs/ui-audit/phone.png).
4. Open [contents](docs/ui-audit/contents.png), dismiss with Escape and open [page details](docs/ui-audit/details.png).
5. Inspect the [S1 graph](docs/ui-audit/graph.png) with 58 pages and 130 links.

Keep the prominent library search, readable article typography, visible review status, keyboard skip link and separate mobile panels. No tested page overflowed horizontally at the two widths. These are observations from a walkthrough. The priorities below are design judgments pending user testing.

## First release

### 1. Distinguish similar results before opening them

![The first three results share a title](docs/ui-audit/search.png)

The distinguishing words sit in the smaller source line. The snippets repeat nearly the same sequence of topics. At phone width only two matches fit comfortably on screen.

- Lead each result with the short source name and content language. For example, show **Fina S1 · DE** above the linked title, followed by the matching passage and the review status. Keep the full source name accessible.
- Let publishers supply short names. Fall back to the full name on two lines when no reliable short name exists. Never infer a model from an arbitrary file path.
- Identify a combined manual explicitly. Keep separate results when revisions, language or review status differ. Only offer grouping when the underlying concept identity is known.
- Highlight matches inside a sentence where possible. Retain the existing removable filter chips and pagination.

**Acceptance test** — At 390 px, a reader can distinguish S1, S2 and the combined manual before opening a result. Browser Back restores the query, filters and position.

### 2. Carry the selected manual into the reading bar

![The model is cut off on a phone](docs/ui-audit/phone.png)

The mobile bar shows the beginning of a long product name. The article title is shared by several manuals. The action translated as “To the page” opens a panel even though the reader is already on that page.

- Reuse the short name from search. Allow a second line or truncate in the middle when the distinguishing text is at the end. Keep the full name available without hovering.
- Label the two actions “Contents” and “Page details”. Match the panel titles and accessible names. Use the same wording on desktop.
- Keep the current chapter highlighted and restore focus to the trigger after closing either panel. Preserve the scroll position.

**Acceptance test** — Open a direct link to each model at 320 and 390 px. Identify the manual without opening a panel. Open and dismiss both panels by touch and keyboard without losing the reading position.

### 3. Enlarge small mobile controls

On the phone reading page the measured button boxes were 20 × 20 px for search, 26 × 26 for the menu, 19 × 20 for each language, 37 × 20 for contents and 60 × 20 for page details. Small adjacent controls can cause accidental taps.

- Aim for 44 × 44 CSS px touch areas with padding around the current icons. Keep a visible focus ring. If space runs out, put the language selector in the menu and show the current language there.
- Check actual clickable areas, spacing and exceptions under WCAG 2.2 criterion 2.5.8. A small measured box alone does not establish a failure.
- Keep the header compact enough to leave the article title visible at high zoom.

**Acceptance test** — At 320 px and 200% zoom, all actions remain reachable, focus stays visible and hit areas never overlap.

## Next release

### 4. Give readers a direct route into the library

The welcome page explains provenance well. Its three adjacent actions compete for attention. The library then presents 23 bundles under four folders. Two sample folders start with almost identical English product descriptions, even in the German interface.

- Give “Open library” the strongest emphasis. Keep the tour and agent information as secondary links. Preserve direct links that already bypass the introduction.
- Add a short example search using content available in the active library. Keep deployment details below the initial reader actions.
- Offer an “All manuals and collections” view alongside folders. Let authors describe each folder in one sentence. Preserve original source titles and distinguish the interface language from document language.
- On phones, shorten the search placeholder so it fits. Keep the accessible label independent of the placeholder.

**Check** — A first-time visitor can find the German S1 manual without knowing what OKF or SCP means.

### 5. Make search scope and filters work together

The bundle selector sits above the count while type, status, trust, review and currency sit behind another button. Expanding filters fills almost the entire phone screen. The current-only option also hides unknown status and may substitute a replacement.

- Rename the generic selection action “Choose bundles”. Put the current scope and active filters together above results.
- Offer a content language filter when reliable metadata exists. Include an unknown option and avoid silently hiding other languages.
- Explain review, trust and currency with short examples. Keep the existing explanation of replacement behavior. Show how to remove the last restriction when a search has no matches.
- Keep Apply reachable on small screens. Announce the updated count and move focus to the results heading after submitting on mobile.

**Check** — Narrow “espresso” to one bundle, remove the restriction and recover all 282 results in this fixture without retyping.

### 6. Put chapters and translations within easy reach

The contents drawer starts with five tools, a findings summary, outline options and folder membership. The details panel displays a long UUID before the translation link.

- Place the current chapter and nearby chapters first. Group graph, tags, types and routine diagnostics below them. Keep safety warnings and actionable issues visible.
- In details, lead with available translations, other manuals and review information. Spell out language names. Move identifiers and revision data into expandable technical details with a copy action.
- Explain that changing the interface language and opening a translated document are different actions. Link directly to the equivalent page when available.

**Check** — Find the next chapter and the English translation without interpreting a UUID or changing the whole interface.

### 7. Make dense graphs easier to explore

![Several labels overlap near the upper cluster](docs/ui-audit/graph.png)

The graph already provides search, zoom, filters and a list. Some nearby labels overlap even at desktop width.

- Prioritize the selected page, its neighbors and search matches. Hide colliding labels until zoom or focus reveals them. Keep all nodes available in the list.
- Put a visible “Graph / List” control beside search. Preserve the selected bundle, query and filters across both views.
- Show a textual type alongside color for the focused node. Offer a keyboard path from search to the corresponding page.

**Check** — Locate the glossary, inspect a linked page and open it using only the keyboard. Repeat without relying on color.

## Implementation and validation

| Area | Start with |
| --- | --- |
| Library and onboarding | `apps/bundle-viewer/src/components/tiles.tsx` and the welcome route |
| Search | `packages/okf-react/src/search-results.tsx` and `search-scope.tsx` |
| Reading and details | `reading-layout.tsx`, `page-panel.tsx` and `concept-panel.tsx` in the same package |
| Touch and focus | `packages/okf-react/src/styles.css` and the viewer language switch |
| Graph | `graph-view.tsx`, `graph-canvas.tsx` and `graph-parts.tsx` |

Keep shared component labels in both label sets and application wording in both viewer dictionaries. Use the existing phone and library browser tests as a starting point. Add a fixture with two long names that differ only at the end.

For a short usability study, ask five new readers to find the German S1 guide, confirm the model, explain the review badge and switch to the corresponding English page. Record wrong-manual openings, backtracking and completion without help. Repeat after the first release. Prioritize fewer wrong selections over faster clicks.

**Limits** — No signed-in commenting, administration, custom themes, physical phones, screen readers or other browsers were tested. Zoom, contrast, keyboard completion and focus restoration are proposed checks. The screenshots show the current interface, not proposed designs.

## Implementation follow-up · 13 December 2026

The original observations above describe the baseline. The following captures show the revised viewer with the same example library.

| Task | Revised interface | Verification |
| --- | --- | --- |
| Browse the library | [Home at 320 px](docs/ui-audit/after/home320.png) | All 23 bundles are reachable from one view. The suggested query produced four results. |
| Choose a manual | [Results](docs/ui-audit/after/search.png) and [German filter](docs/ui-audit/after/filtered.png) | The 282 matches included 90 German, 90 English and 102 without recorded language. Applying the filter moved focus to the result count. |
| Read on a phone | [Reading bar at 320 px](docs/ui-audit/after/read320.png) and [Page details](docs/ui-audit/after/panel.png) | The full model was visible. Escape restored focus to each panel trigger. |
| Explore links | [Graph](docs/ui-audit/after/graph.png) and [Filtered list](docs/ui-audit/after/list.png) | The query “Glossar” stayed in the field while switching views. The table showed one matching page and its full link counts. |

A publisher can optionally set `x-okf-viewer-short-title` in the root index front matter. The viewer accepts one line up to 80 characters. A folder in the library file can supply a `description` of up to 240 characters on one line. Existing libraries need no edits.

The viewer still lists each result separately. No study with readers has been conducted. Dense graphs can still contain overlapping labels. The searchable list provides an alternative for those cases.
