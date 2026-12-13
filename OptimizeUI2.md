# OKF Viewer usability review by role

13 December 2026 · main at `0c81ea2` · [First review](OptimizeUI.md)

**Protect unsent comments first.** A reader can lose a paragraph of work with one press of Escape. Next, fix horizontal scrolling on two admin pages and show administrators when a selection changes the site for everyone. These three problems were reproducible in Chromium.

## What changed since the first review

The library already has an all-bundles view. The reader already has breadcrumbs, collapsible contents, page details and a translation panel where translations exist. Search shows source names and supports a content language filter. Star-based favorites exist for users and administrators. Keep these features. A private bookmark and a list of recently read pages would serve different needs.

## Test setup and route

I used an isolated copy of the repository, the Workshop Library browser fixtures, German interface labels, English documents and synthetic accounts. The screenshots are linked beside each observation. The desktop viewport was 1366 × 900. Narrow viewports used 320 or 390 × 844 CSS pixels. I also measured two admin pages at 768 pixels.

1. As a guest, search for “shade”, compare results, open the lamp care article and request Favorites.
2. As a reader, give the article three stars, find it again, comment on a paragraph, open the comments list and inspect the account page.
3. As an administrator, inspect account actions, folders, sources, extensions and layout controls. Use a second guest session to check who sees a layout change.

The priority order reflects observed consequences and how easily someone can recover. Frequency in production is unknown.

## 1. Guest reading and search

### Make it easier to choose a current article · Medium

[Five search results](docs/ui-audit-2/search.png) · [Four with Current only](docs/ui-audit-2/current.png) · [Reading view](docs/ui-audit-2/guest.png)

The second result for “shade” was the deprecated “Old setup”, ahead of “Care for the lamp”. Its status badge is visible. The control to exclude it is behind Filter. The existing option also excludes unknown status and can substitute a replacement.

- When results include deprecated pages, offer the existing current-only choice beside the count. Explain its effect and keep the original results available.
- When a known replacement exists, link it directly from the deprecated hit. Preserve the badge and original link for historical research.
- Keep the existing breadcrumb. Add a return link to the search only when a search context exists. Restore filters, scroll position and keyboard focus to the selected hit.

**Check** — In the same fixture, switch from five results to four and back. Open the third result and return to it using only the keyboard.

### Explain why sign-in is required · Medium

[Guest requesting Favorites at 320 px](docs/ui-audit-2/signin.png)

The redirect retains the destination in the URL. The sign-in page gives a general explanation of roles. A visitor can reasonably wonder whether the original task was lost.

Show a short explanation for recognized destinations, for example “Sign in to see your favorites.” Keep a route back to public reading. Use only validated internal destinations.

**Check** — Open Favorites while signed out. The page names the destination before sign-in and returns there after successful authentication.

## 2. Signed-in reader

### Keep an unsent comment when the dialog closes · High

[Reader view](docs/ui-audit-2/reader.png) · [Draft](docs/ui-audit-2/draft.png) · [Saved comment](docs/ui-audit-2/posted.png) · [Reopened dialog](docs/ui-audit-2/reopened.png) · [Comments list](docs/ui-audit-2/comments.png)

The first comment saved successfully and appeared in the list. I then opened the same paragraph, typed a second draft, pressed Escape and reopened the paragraph. The textarea was empty. The first saved comment remained intact. The opening handlers in `packages/okf-react/src/comment-mode.tsx` clear the text.

- Retain drafts in memory for the current page, separated by account, paragraph and reply target. Clear each draft after successful submission or explicit discard. Clear all drafts on sign-out.
- Keep Escape available. On reopening, restore the text and show a small “Draft restored” status. Avoid writing private text into shared browser storage by default.
- In the 390 px capture, the bottom buttons were partly outside the visible dialog after saving. Keep the action row visible while the thread scrolls. Preserve the existing confirmation and quoted passage.

**Check** — Repeat with Escape, the close button and a backdrop click. Switch between two paragraphs and a reply. Each retains its own draft. Saving once creates one comment. Check the keyboard-open state on a physical phone.

### Separate saving a page from judging its quality · Medium

[Three-star rating](docs/ui-audit-2/rating.png) · [Default Favorites](docs/ui-audit-2/favorites.png) · [After one ArrowLeft press](docs/ui-audit-2/found.png)

The rating contributed to the displayed average. Favorites initially showed zero pages because the threshold defaults to four. Moving the slider to three recovered the page and updated the URL to `?min=3`. The current explanation is accurate, but a reader who simply wants to save a page must also rate it.

**Small fix** — When ratings exist below the threshold, show “1 rated page is hidden” with a “Show all rated pages” action. Keep the keyboard-operable slider. Explain the threshold next to the stars.

**Separate feature** — Offer a private “Save page” toggle beside the article title. Keep star ratings independent. Reuse the Favorites page with distinct sections for saved and rated pages. Never convert historical ratings to bookmarks silently.

**Check** — Saving a page leaves its average unchanged. A reader can retrieve a saved page with zero ratings. Removing the bookmark preserves any rating. Another account cannot see the personal list.

### Shorten the route to account actions · Lower

[Account on a phone](docs/ui-audit-2/account.png)

The password form occupies most of the first screen. Passkeys start near the bottom. Put a short list of available actions above the forms. Link to the corresponding headings and focus the destination. Keep the account name and role visible.

**Check** — A reader can reach passkeys directly without tabbing through password inputs.

## 3. Administrator

### Fix narrow layouts · High

[Source path at 320 px](docs/ui-audit-2/long-path.png) · [Editor at 320 px](docs/ui-audit-2/customize-phone.png) · [Editor actions](docs/ui-audit-2/bottom-customize.png)

| Viewport width | Sources document width | Layout editor document width |
| --- | ---: | ---: |
| 320 | 498 | 335 |
| 390 | 498 | 390 |
| 768 | 768 | 768 |

The source path inside a code element extended 178 px beyond a 320 px viewport. In the editor, the first style fieldset reached approximately 335 px.

- In `source-manager.tsx`, let paths wrap anywhere and allow their containers to shrink. Keep the complete value selectable. A copy button would help with long paths.
- In `styles.css`, check the minimum inline size of `.okf-style-group` and its flex children. Move the color value below the label when necessary. Avoid hiding overflow globally.
- Move preview and save actions within easy reach on phones. Reserve space below the final field if the action bar sticks to the viewport.

**Check** — Assert that document width never exceeds viewport width at all three sizes. Include a long unbroken path, long German labels and keyboard focus at 200% zoom. Verify that copied paths remain exact.

### Distinguish preview from a site-wide change · High

[Layout cards](docs/ui-audit-2/styles.png) · [Editor and preview](docs/ui-audit-2/customize.png)

The page says that the layout applies to everyone. Selecting Standard immediately changed a separate guest session from OKF to Standard after reload. I restored OKF and verified it from that guest session. In the editor, changes remain local until saved. Similar-looking choices therefore have different effects.

Use the same sequence in both places. Mark the live layout, preview a selection locally, then offer “Apply for everyone” with the selected name. Keep a visible cancel action and offer a way to restore the previous layout. Preserve the contrast readings and sample warnings in the editor.

**Check** — With an admin and a guest open, navigating the layout cards with arrow keys leaves the guest unchanged. Applying once changes the guest view after reload. Cancel and restore both have predictable results.

### Make routine administration easier to scan · Medium

| Evidence | Observation and recommendation | Acceptance check |
| --- | --- | --- |
| [Settings](docs/ui-audit-2/settings-phone.png) | Large illustrations push destinations down the phone screen. Use compact rows with a short description on narrow screens. | At least three destinations are visible at 320 × 844 without scrolling. |
| [Account row](docs/ui-audit-2/manage.png) | Role changes, password reset, blocking and deletion share one row. Show account status first, expand the chosen task and separate destructive actions. | An admin can inspect the role without traversing password fields. Confirmation identifies the target account. |
| [Folder validation](docs/ui-audit-2/folders-phone.png) | A deliberately invalid fixture ID produces an English diagnostic inside a German notice. Show a localized correction, the affected entry and a valid ID example. Keep the raw diagnostic expandable. | Both interface languages explain the same error. Valid folders remain usable. |
| [Source controls](docs/ui-audit-2/long-path.png) | A fixed directory says it cannot be changed here but offers Delete. Clarify what is removed and what remains. Keep the existing confirmation. | Before confirming, an admin can tell whether the library entry or the underlying files are affected. |
| [Extensions](docs/ui-audit-2/extensions-phone.png) | The action beside the description leaves a very narrow text column. Stack the control under the description and state when changes take effect. | At 320 px the description uses the full card width and the current state remains visible. |

## Recommended delivery order

1. **Prevent loss and overflow.** Add regression tests for draft recovery and long paths. Fix the two narrow admin layouts and the comment action row.
2. **Make consequences explicit.** Separate layout preview and publication, explain the Favorites threshold and clarify source removal.
3. **Improve repeat visits.** Test private bookmarks with readers before building a separate history view. If history is added, let people pause and clear it. Store a stable section anchor where possible.
4. **Validate optional tools.** Ctrl+K left focus on the document body in this Chromium test. Consider a discoverable shortcut to the existing search. Test a reading mode using the existing collapsible panels. For document comparison, first confirm that the selected pages represent related revisions. Name similarity alone is insufficient.

## Limits

This review used a local development build and fictional test accounts. No production data was changed. No account was deleted, no source was removed and no extension was disabled. The screenshots show the tested interface. Recommendations and acceptance checks describe proposed changes. Mobile widths were simulated. Physical devices, assistive technology, other browser engines, full zoom testing and a study with real readers remain open.

## Implementation follow-up · 13 December 2026

The findings above describe the original build. The following captures show the revisions with the same test library.

| Task | Result |
| --- | --- |
| [Resume a draft](docs/ui-audit-2/after/draft.png) and [save it](docs/ui-audit-2/after/posted.png) | Escape preserves the text for that paragraph. Page comments and replies have separate drafts. The dialog scrolls above its action row. Drafts are held in memory while this page remains open. Reloading or leaving the page clears them. |
| [Review a long path](docs/ui-audit-2/after/wrapped.png) and [edit colors](docs/ui-audit-2/after/check-customize.png) | Both documents fit at 320, 390 and 768 CSS pixels. The removal prompt explains that the underlying files remain intact. |
| [Preview a layout](docs/ui-audit-2/after/preview.png) | A separate guest session kept OKF during the Standard preview. It changed only after explicit publication and reload. Selecting OKF and applying it again restored the original layout. |
| [Find a hidden rating](docs/ui-audit-2/after/favs.png) and [show all rated pages](docs/ui-audit-2/after/all.png) | One action sets the threshold to one star and returns focus to the slider. Ratings and averages stay unchanged. |
| [Browse settings](docs/ui-audit-2/after/settings.png) and [extensions](docs/ui-audit-2/after/extensions.png) | The phone view uses compact settings cards and puts each extension switch below its explanation. |

## Returning to a page

Use Bookmark below a page title to save it privately without changing its rating.
Favorites lists bookmarks and rated pages separately. Enable history there to
keep the last 50 distinct pages across visits. Pause history to stop recording.
Clear history asks for confirmation and leaves bookmarks intact.

Reading mode hides the contents and the pinned column for the current page.
Details remain available as an overlay. Escape exits reading mode. Ctrl+K or
⌘K opens search. Escape in the search field returns focus to the previous control.

When history is on, a pause in scrolling saves the last heading near the
top of the screen. A history link opens that section when the heading still exists.
Pages without headings open at the top.

## Tide

An administrator can preview Tide under Settings → Layout and choose
Apply for everyone. The [Tide overview](docs/ui-audit-2/after/tide.png)
shows library counts, the five largest bundles and the five most frequent tags.
With history on, Continue reading opens the last available page. On narrow
screens the header menu replaces the sidebar. OKF remains the default.

Revision comparison, changes to search ranking and account management remain proposals.
