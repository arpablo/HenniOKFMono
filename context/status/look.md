# Status: Look

What exists and since when, on style variants, layouts, the start page of a bundle, tiles, the shared components and their style sheet.
The newest state stands first. The list of all entries is in
[status.md](../status.md).

## 2027-01-01: a slider for the size of the tiles

The start page and the page of a folder have a slider beside their first
heading. Each step puts one more tile into a row, and the size until now is
the largest (decision 200, determination MS). All six layouts were looked at
in Chromium at 1280 pixels, OKF also at 800 and 390, Cortex at 390. Not tried
in Safari.

## 2026-12-30: the sixth layout, Terracotta

`layouts/terracotta/` holds a layout after a picture of the user, a page of an
interior magazine in slate blue and orange, with a photo of books, folders
or desk things in every place and two fonts of its own (decision 191, determination MJ). The pages the guide
names were looked at in Chromium at 1280, 1221 and 390 pixels. Not tried in
Safari.

## 2026-12-30: Rhino is called Hippo

The third layout has the name Hippo and the identifier `hippo`. The old one,
`rhino`, still works wherever it is stored (decision 189, determination MG).
Entries below keep the old name.

## 2026-12-28: a layout per folder and per bundle

The admin gives a folder a layout at `/settings/folders/<id>`, and a bundle
names one with `x-okf-viewer-layout`, unless the switch "Bundles bring their
layout" is off (decisions 177 and 178, determination LU). The folder is tested
in Chromium, the key of a bundle in Vitest and looked at in Chromium. Not
looked at in Safari.

## 2026-12-28: the fifth layout, Cookbook

`layouts/cookbook/` holds a layout for recipes with photos of food on white
linen in every place, two fonts of its own and rules that set a recipe like a
printed book. The pages the guide names were looked at in Chromium at 1280,
1221 and 390 pixels. Not tried in Safari.

## 2026-12-27: a map in focus on the start page

An admin features a map in place of a bundle, below its card on the start
page of the bundle or in the settings (decision 157, determination LE).
Looked at in Chromium only.

## 2026-12-27: the fourth layout, Cortex

`layouts/cortex/` holds a layout in cream, slate and coral with a picture in
every place (decision 156, determination LD). It is the first shipped layout
with a frame around the tiles. The pages the guide names were looked at in
Chromium at 1280, 1221 and 390 pixels. Not tried in Safari.

## 2026-12-27: standard pictures for folders and bundles in Rhino

Rhino shows the hippo behind a large folder on `folder-tile` and with a
bundle of pages on `bundle-tile`, in place of the folder photo of OKF and
of its drawn covers (determination LC). An image of the folder or a cover
of the bundle still wins. Playground keeps the folder photo and the drawn
covers. Looked at in Chromium only.

## 2026-12-25: fonts, a picture for bundles and a frame in a layout

A layout brings its own fonts in `fonts/` (`ownFonts`), a picture for
bundles without a cover (`bundle-tile`) and a frame around the tiles
(`frame`), all in `layout.json` (decision 142, determination KJ). OKF has a
picture for bundles, Playground and Rhino keep their drawn covers. No
shipped layout brings a font or a frame. Both were tried with a layout made
for the purpose, whose pictures stand in `manuals/enhance-okf-viewer`. Not
looked at in Safari.

## 2026-12-24: a guide, a template and a skill for layouts, step 4 of 4

`npm run new-layout -- <id> "<Name>"` begins a layout as a copy of
`apps/bundle-viewer/layout-template/`. The page "Making a layout" of
`okf-ui-components` holds every key, place and rule, and the skill
`layout-building` leads an agent through the work (decision 139,
determination KH). `test/layouts.test.ts` checks the template, the
command, the places and colours of the guide and the paths of the skill.
Two layouts made up for a probe went from the template into every page
without a change to a component. They showed what is mended now: a list
that names a removed layout no longer stops `npm run layouts`, and the
magnifier follows the colours of the header. Open: a layout with a dark
page, which the fixed colours of the safety messages rule out.

## 2026-12-24: Playground and Rhino in their folders, step 3 of 4

Everything about a layout comes from its folder (decision 139,
determination KG). `layouts/playful/layout.css` and
`layouts/rhino/layout.css` hold the rules, `layout.json` the values, from
which `npm run layouts` writes `src/app/layouts.css`.
`@okfmono/okf-styles` ships OKF alone and takes further variants through
`registerStyles()`; `src/lib/shipped-layouts.ts` of the viewer registers
the folders. The choice, the editor, `OKF_STYLE`, `/welcome` and
`/install.md` read that list, and a test fails where the code names a
layout besides OKF. The identifiers `playful` and `rhino` stay, and with
them every stored choice. Screenshots of 14 pages at three widths show the
three layouts as before, except for two sentences on `/welcome`. Open: looked at in
Chromium only; the guide and a template (step 4).

## 2026-12-24: the pictures through the places, step 2 of 4

Every page takes its pictures from the folders of the layouts through
`LayoutImage` (decisions 139 and 140, determination KF), also the tile of a
folder without an image of its own. `layouts/playful/` and `layouts/rhino/`
exist with their pictures and values; `public/play/`, `public/rhino/`,
`public/illustrations/` and `public/settings/` are gone, and so are
`PlayArt`, `StyledPhoto` and `RhinoStart`. A preview and a newly chosen
layout change the pictures of the open page. Screenshots of ten pages at
three widths show the three layouts as before. Open: looked at in Chromium
only; Playground and Rhino show the folder photo of OKF; the rules and
values still come from `variants.css`, `playful.css` and `rhino.css`
(step 3).

## 2026-12-24: the contract of a layout, step 1 of 4

`@okfmono/okf-styles/layout` holds the schema of `layout.json`, the
inheritance from OKF, the tokens and the contrast (decision 139,
determination KE). `apps/bundle-viewer/layouts/okf/` is the first layout:
every value and every place for a picture. `src/lib/layouts.ts` names the
26 places and the classes a layout may address, `scripts/layout-check.ts`
checks the folders, and `test/layouts.test.ts` runs the check with
`npm run check`. The pages do not read the folders yet, so nothing looks
different. Open: the pictures through the places (step 2), the move of
Playground and Rhino (step 3), the guide and a template (step 4).

## 2026-12-20: badges and buttons in the layout editor

The editor of a custom variant has a fifth tab, Badges and buttons
(determination IH): the form of badges, tags and chips (pill, rounded,
square), the fill of a badge of trust or status (soft, solid, outline),
capitals, the four colours of trust and status, and the form of buttons
(corner radius, pill, square). The tab Colours has the colour of lines
and frames. Values `badgeShape`, `badgeFill`, `badgeCase`, `buttonShape`,
`line`, `human`, `machine`, `unverified`, `lifecycle` in `StyleValues`,
attributes `data-badge-*` and `data-button-shape` with their rules in
`variants.css`; a badge carries its colour in `--okf-badge-tone`.

## 2026-12-23: a picture behind the sign-in

The pages for signing in, signing up and a password show a picture from
edge to edge with the form as a card (decision 133, determination JX):
`src/components/auth-stage.tsx` and `src/app/auth.css` of the viewer, with
`public/illustrations/sign-in.webp`, `public/play/sign-in.webp` and
`public/rhino/sign-in.webp`. Open: looked at in Chromium only.

## 2026-12-23: the third layout, Rhino

A third shipped style variant, Rhino (`rhino`), stands in `STYLES` with
its token block in `variants.css` (decision 131, determination JU). Its
rules lie in `apps/bundle-viewer/src/app/rhino.css`: parchment, dark
stages as heads, titles in a serif. Its pictures lie in
`apps/bundle-viewer/public/rhino/` and appear through `PlayArt`,
`StyledPhoto` and `RhinoStart`. Open: looked at in Chromium only, and
`manuals/okf-ui-components` shows no pictures of it.

## 2026-12-19: the second layout, Playground

A second shipped style variant, Playground (`playful`), stands beside OKF
in `STYLES` of `@okfmono/okf-styles` with its token block in
`variants.css` (decision 105, determination ID). The viewer keeps its
pages and adds the rules of `apps/bundle-viewer/src/app/playful.css`, all
under `[data-style="playful"]`: round heads as cards, lifting tiles,
coloured chapter numbers, a floating header and the accents coral, sun,
mint and lilac. Seven illustrations of its own lie in
`apps/bundle-viewer/public/play/` and appear through `PlayArt` only under
the variant. It is chosen like any variant, on `/settings/styles`, by a
user for themselves, or with `OKF_STYLE=playful`. Folder tiles keep the
image of the folder or the folder photo (decision 97). Open: tested in
Chromium only, no dark variant.

## 2026-12-17: a new look for the start pages, one shipped variant

The start page of the library, a folder page and the start page of a
bundle have a new look in the colours of the variant OKF (decision 96,
determination HX, unconfirmed). The library has a dark head with the
search, then folders and bundles as tiles without a frame: an image
3:2, the kind, the name, an accent rule, the description, the extent. A
bundle without a cover gets a drawn cover with its initials. A folder
shows the image set for it, else the photo of a folder, and nothing
else (decision 97). The start page has no search field of its own, the
bundle in focus takes the place of its head with its cover, and the
magnifier of the bar stands before the gear (decision 98). The head of
the library shows the photo `public/illustrations/library.webp`. A
reading page has no block above its contents (decision 99), and the
pages of a tag and of a type have the paging of the search. The start page of a bundle
shows its cover beside the head, the contents as numbered chapters, the
maps as cards, and a column with its numbers, a search and its views.
`src/app/home.css` holds the rules and replaces `library-home.css`,
`bundle-home.css`, `panorama.css` and `icons.css`. The compact cards,
`LibraryHome` and `collectionLayout()` are gone.

The variants Standard, Elegant, Prism, Carbon and Salvia are removed.
`@okfmono/okf-styles` ships OKF alone. Custom variants, the editor and
the own choice of a visitor stay. A custom variant stored on a removed
base is read with the base `okf`. The welcome page counts the languages
of the interface in place of the style variants.

Open: `e2e/phone.spec.ts`, "the panel of the page comes from the right
and keeps the place", fails in most runs, also without this change.
`OptimizeUI3.md` still names the removed variants, as the plan it was.
The pictures of the manuals show the old look. `npm run screenshots
--workspace=apps/bundle-viewer` takes them again and needs that no other
`next dev` runs in the application.

## 2026-12-16: folder photo on the start page

A folder card of the start page shows the cover image of the folder, else
the photo of a folder, in every layout, as the tiles do (decision 95).
Bundle cards without a cover keep their symbol.

## 2026-12-16: no banner in the heads

The heads of the library start page and of a bundle start page show no
artwork and no coloured panel in any layout (decision 94). The files
`public/layouts/*.svg` remain for the previews of the layouts. The
symbols of folders and bundles and the icons of the views take the look
of each layout (`src/app/icons.css`, determination HW, unconfirmed).

## 2026-12-16: a slimmer start page of a bundle

The start page of a bundle shows the path through its folders, for the
admin only the button that features it, a head without a picture with
the search and the summary line of the library start page, then the
contents and maps, then comments and plugins (decision 93,
determination HV, unconfirmed). The section "Manage" is gone, the
visibility and the rest stay in the settings. A reading page leads its
breadcrumb with the library and the folders. The banner of the bundle
in focus has no picture, and `public/illustrations/panorama.webp` is
removed. Open: the pictures of the manuals show the old start page.

## 2026-12-16: the start page of a bundle follows the layout

In Prism, Carbon and Salvia the start page of a bundle takes up the
start page of the library (determination HU, unconfirmed), in
`apps/bundle-viewer/src/app/bundle-home.css`. Both start pages ask
`collectionLayout()` of `src/lib/layout.ts` for the layout. Choosing a
layout for everyone removes the own choice of the admin who chooses.

## 2026-12-16: Tide removed

The layout Tide is gone (decision 91). Six variants ship: OKF,
Standard, Elegant, Prism, Carbon and Salvia. The picture
`tide-home.png` of the guide for publishers is removed, and
`own-layout.png` shows Tide until the pictures are taken again.

## 2026-12-16: the start page of a bundle

`/bundles/<slug>` is the start page of a bundle with the contents, the
maps, the tools, the findings, the plugins, the own comments,
and "Manage" for the admin (decision 89, determination HP,
unconfirmed). The root page moved to `/bundles/<slug>/read`. The column
beside the contents keeps the title, the maps and the folders, and the
head of a reading page no longer features the bundle. The page got a
new design the same day (determination HS, unconfirmed). Open: the pictures
of the manuals still show the old bar and head.

## 2026-12-16. Three layouts for the Viewer

Prism, Carbon and Salvia are available for the whole library, for a
single reader and as bases for custom layouts. OKF remains the default.

## 2026-12-14: Featuring as a toggle

On a reading page the admin features the bundle with a button and takes
it off with the same button. It replaces the link to Settings. See
determination GR.

## 2026-12-13: reader drafts and layout preview

Comment drafts survive closing the dialog or panel on the same page.
Layout cards preview locally before publication. Admin settings fit
narrow screens and Favorites can reveal all rated pages in one action.
See determination GM and the follow-up in `OptimizeUI2.md`.

## 2026-12-13: Panorama

Admins can select, replace or clear the featured bundle from Settings.
Tide replaces its greeting with the banner while a bundle is featured.
The other layouts show the banner above search. See determination GQ.

## 2026-12-12: saving a layout, and the title of the library

- The editor of a style variant has "Save", which writes over the custom
  variant that applies, and "Save as new layout", which asks for a name
  no variant has. A shipped variant has only the second (the user,
  2026-12-12, determination GK).
- The admin sets or removes the title of the library at the top of
  `/settings/folders` (`setLibraryTitle()`, `LibraryTitleForm`). Without
  a title the viewer is called OKF Viewer. A copy of `library.json`
  seeded before the example libraries were renamed keeps the title "OKF
  examples" until the admin removes or changes it there.

## 2026-12-07: style variants

- **`@okfmono/okf-styles`:** the shipped variants OKF, Standard and
  Elegant with their token blocks (`variants.css`), Inter, Space Grotesk
  and JetBrains Mono as files (`fonts.css`), the values of a custom
  variant with their schema, CSS and script, the storage of the custom
  variants and of the choice (decision 19, determinations BU to CC).
- **`@okfmono/okf-react`:** the choice (`style-choice`), the editor
  (`style-editor`, `style-customize`), the dialog and the state on the
  page; the fonts as first tokens; "Layout" in the menu of the admin.
- **`@okfmono/okf-accounts`:** the permission `styles`.
- **`@okfmono/okf-next`:** `styles-route`, `StylesPage`,
  `CustomizeStylePage`, `STYLE_PATHS`, `OKF_STYLE`.
- **The bundle viewer:** `/style.js` in the head, the texts of the shell,
  `/settings/styles`, `/settings/styles/customize`, `/api/style`,
  `/api/styles`; the browser tests in the project "styles".
- **Decision 20:** the user confirmed BS to CC.

## 2026-12-06: shared components and style sheet

- **`@okfmono/okf-react`:** the modules `findings`, `sources`,
  `navigation`, `linked-from` and `search-results`, the labels `sources`
  and `search`, and `styles.css` for Tailwind CSS 4 (decision 6,
  determinations O to S). `head-line` uses classes of the style sheet
  instead of utilities.
- **`@okfmono/okf-index`:** `pageLink()` and `pageNavigation()` in `view`.
- **Tests:** 17 test files, 170 tests pass, 6 skip without
  `OKF_TEST_BUNDLES`; `tests/styles.test.ts` compiles the style sheet with
  the Tailwind CLI.
