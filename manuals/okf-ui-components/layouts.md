---
type: Guide
title: Making a layout
description: How to add a layout to the OKF Viewer as a folder with values, pictures and rules, and what the check of a layout asks for.
tags: [layouts, style-variants, theming, css, images]
generated: { by: claude-code/2.1.358, at: "2026-12-25T11:30:00Z" }
---

# What a layout is

A layout is a folder under `apps/bundle-viewer/layouts/`. It changes how
the viewer looks, never what a page shows or what a reader may do. It
holds no program code.

| Part | Needed | What it holds |
| --- | --- | --- |
| `layout.json` | yes | the name, the description, colours, fonts, measures, presets, the frame of the tiles and the place of each picture |
| `layout.css` | no | rules for what a value cannot express |
| `images/` | no | the pictures of the layout |
| `fonts/` | no | the font files of the layout with their licence |

OKF is the standard and names every value. Every other layout names only
what differs and takes the rest from OKF, never from a third layout. A
layout with nothing but its name looks like OKF.

Layouts come with the code of the viewer. An admin cannot upload one. For
other colours and fonts alone, a custom variant in the editor needs no
code ([Style variants](style-variants.md)).

This page is the reference. The bundle Enhance OKF Viewer leads through two
whole layouts, one made by hand and one with AI.

# Make one

1. Begin with a copy of the template. The identifier is written in
   lowercase with hyphens and names the folder. It never changes later,
   because a stored choice and `OKF_STYLE` name it.

   ```bash
   npm run new-layout -- harbour "Harbour"
   ```

2. Change `layouts/harbour/layout.json`. Write the description in English
   and in German, since it stands on the card of the layout. Delete what
   should stay as in OKF.
3. Add pictures and rules if the layout needs them.
4. Write the list and the style sheet for the build, and run the check.

   ```bash
   npm run layouts
   ```

5. Look at it. While the viewer runs, `npm run layouts` makes a
   changed value visible. A changed rule shows at once.

   ```bash
   OKF_STYLE=harbour npm run viewer
   ```

`OKF_STYLE` applies while the admin has chosen no layout. After that, choose
the new one at `/settings/styles`. The layout appears there, in `/welcome`
and in `/install.md` without a change to the code.

To remove a layout, delete its folder and run `npm run layouts`. A build
that still looks for it reads an old cache. Delete
`apps/bundle-viewer/.next` then.

A commit holds the folder and the two files that `npm run layouts` writes,
`src/lib/layout-files.ts` and `src/app/layouts.css`.

# The values

`layout.json` is checked against a fixed schema. An unknown key is an
error, so that a typing mistake shows. `interface` is `1`, the version of
the contract.

## Colours

A colour is `#rrggbb` in lowercase or `oklch(52% 0.2 256)`. Only for these
forms the check can compute the contrast.

| Keys in `colors` | What they colour |
| --- | --- |
| `canvas`, `surface`, `line` | the page, calm areas such as boxes, lines and frames |
| `ink`, `text`, `muted`, `faint` | headings, running text, secondary text, signs beside text |
| `accent`, `accentHover`, `accentSoft` | links and buttons, the same under the pointer, soft grounds |
| `code`, `codeInk` | the ground of a code block and its text |
| `human`, `machine`, `unverified`, `lifecycle` | the badges of trust and of the lifecycle |
| `error`, `warning`, `info` | the severities of findings |
| `header`, `headerInk`, `headerMuted`, `headerAccent` | the header. Without them it follows `canvas`, `ink`, `muted` and `accent` |

`ink` is also the ground of the head of the start page and of drawn covers,
which stand where `bundle-tile` is empty. Both carry white text. It has to be dark.

`ownColors` names further colours that only the style sheet of the layout
reads. The colour `gold` of the layout `harbour` is
`--color-okf-harbour-gold` there.

## Fonts, measures and presets

| Key | Values |
| --- | --- |
| `fonts.heading`, `fonts.body`, `fonts.code` | a key of the catalogue in `packages/okf-styles/src/fonts.ts`, such as `inter` or `georgia`, or a key of `ownFonts` |
| `ownFonts.<key>` | a font whose files lie in `fonts/`, see below |
| `measures.radius` | the largest corner in pixels, 0 to 24, or `sm`, `md` and `lg` one by one |
| `measures.lineHeight` | 1.3 to 2.2 |
| `measures.readingWidth` | the width of running text in rem, 30 to 70 |
| `measures.headingWeight` | `400`, `600` or `700`. The editor shows it. The headings themselves get another weight only from `layout.css` |
| `presets.buttonShape` | `radius`, `pill`, `square` |
| `presets.badgeShape`, `presets.badgeFill`, `presets.badgeCase` | `pill`, `rounded`, `square`, then `soft`, `solid`, `outline`, then `normal`, `upper` |
| `presets.hazardForm`, `presets.hazardsCollapsible`, `presets.noticeSign` | the form of the safety messages |

Of the catalogue only Inter, Space Grotesk and JetBrains Mono come with the
viewer. Any other font of it has to be on the computer of the reader, and a
similar one stands in where it is missing.

## Fonts of its own

A layout brings a font along as WOFF2 files in `fonts/` and describes it in
`ownFonts`:

| Key in `ownFonts.<key>` | Values |
| --- | --- |
| `name` | the name of the font |
| `kind` | `serif`, `sans` or `mono`, for the font that stands in while the file loads |
| `license` | the `.txt` file in `fonts/` with the terms of the font |
| `files[].file` | a `.woff2` file in `fonts/` of at most 200 KB |
| `files[].weight` | `"400"`, or `"100 900"` for a variable font |
| `files[].italic` | `true` for slanted letters |
| `files[].subset` | `latin` or `latin-ext`, the parts in which Fontsource and Google Fonts cut a font. Without it the file is used for every character |

`npm run layouts` writes the `@font-face` rules. The family is called
`okf-<id>-<key>`, so that two layouts may bring the same font. The page
Bring your own font of the bundle Enhance OKF Viewer leads through it.

## The frame of the tiles

`frame` puts a frame around the tiles of the start page, of a folder and of
the settings. A layout without it has the tiles of OKF.

| Key in `frame` | Values |
| --- | --- |
| `around` | `picture`, or `tile` for the whole tile with its text |
| `width`, `color` | the frame, 1 to 24 pixels |
| `mat`, `matColor` | the space inside it, 0 to 32 pixels, and its colour. Without them none, in the colour of the page |
| `radius` | 0 to 24 pixels, 0 without it |
| `shadow` | `none`, `soft`, `deep` |

The values become the tokens `--okf-frame-*` and the attribute
`data-tile-frame` on `html`. The rules stand in `home.css` of the viewer. A
custom variant keeps the frame of its base.

# The pictures

A picture lies in `images/` and is named at its place in `images` of
`layout.json`. Several places may name the same file.

```json
"credits": "Drawn for this layout and free to publish.",
"images": {
  "library-head": { "file": "library-head.webp", "focus": "50% 45%" },
  "welcome-end": {
    "file": "end.webp",
    "alt": { "en": "A lighthouse at night", "de": "Ein Leuchtturm bei Nacht" }
  },
  "sign-in": null
}
```

- A place that is left out shows the picture of OKF.
- `null` leaves the place empty. Only `folder-tile` must have a picture. An
  empty `bundle-tile` gives bundles a coloured ground with their letters.
- `focus` is the point that stays in sight when the viewer crops the
  picture.
- `alt` describes the picture in both languages. The places in the table
  marked with it need one. All others are decoration and have none.
- `credits` says where the pictures come from and that they may stand in a
  public repository. A layout with pictures of its own needs it.
- A picture is a WebP file of at most 300 KB. Only `mark` may be an SVG.

| Place | Where it stands | In OKF | Good size |
| --- | --- | --- | --- |
| `mark` | before the name in the header | picture | 1:1, SVG or 192 px |
| `library-head` | the head of the start page | picture | 2:1 to 7:4, 1600 px wide or more |
| `folder-tile` | the tile of a folder without an image of its own | picture | 3:2, 720 px wide or more |
| `bundle-tile` | the tile and the start page of a bundle without a cover, below two letters of its title | picture | 3:2, 720 px wide or more, light and calm at the bottom left |
| `folder-head` | the head of a folder page | empty | 4:3 to 7:4, 960 px wide or more |
| `bundle-empty` | the start page of a bundle without pages | empty | 3:2, 960 px wide |
| `empty`, `not-found`, `search-none` | an empty library or folder, a missing page, a search without results | empty | 1:1, 720 px |
| `sign-in` | behind the form for signing in | picture | 1:1, 2000 px, the subject at the bottom right, calm at the left and above |
| `settings-sources`, `settings-folders`, `settings-users`, `settings-access`, `settings-visibility`, `settings-styles`, `settings-extensions`, `settings-plugins`, `settings-status` | the tiles of the settings | picture | 3:2, 720 px wide or more |
| `welcome-start` | the wide picture near the top of the welcome page | empty | 7:4, 2000 px wide |
| `welcome-read`, `welcome-trust`, `welcome-find`, `welcome-sources`, `welcome-agents`, `welcome-layout` | the chapters of the welcome page, with `alt` | picture | 3:2, 720 px wide or more |
| `welcome-end` | the end of the welcome page, with `alt` | picture | 3:2, 720 px wide or more |

The image that an admin sets for a folder, or that the folder brings, wins
over `folder-tile` in every layout, and the cover of a bundle over
`bundle-tile`.

# The rules

`layout.css` is for what no value can express, such as shadows, motion, the
form of a tile or a picture behind a head. Try the values first. Each rule
has to be looked at again when the viewer changes.

```css
:root[data-style="harbour"] .okf-tile {
  border-top: 3px solid var(--color-okf-harbour-gold);
}
```

- Every selector begins with `:root[data-style="<id>"]`, also inside
  `@media`. Rules do not stand inside one another.
- A rule names only the classes in `LAYOUT_CLASSES` of
  `apps/bundle-viewer/src/lib/layouts.ts` and the classes of the pictures,
  `okf-picture` and `okf-picture--<place>`. Elements and attributes are
  free to use.
- Of the at-rules only `@media`, `@supports`, `@container` and
  `@keyframes` are allowed. The name of an animation begins with
  `okf-<id>-`.
- A rule loads no file. Pictures come through their places, fonts through
  `ownFonts`. Only a small
  drawing written into the sheet as `data:image/` is allowed.
- Colours are read from their tokens (`--color-okf-accent`), so that the
  colours of a custom variant act on the layout too.
- Nothing is hidden that a page says. Motion stops under
  `prefers-reduced-motion`.

The rules stand outside the layers and win over the utilities on the
elements. The style sheets of Playground and Rhino are the examples to
read.

# What the check asks for

`npm run layouts` and `npm run check` name every fault with its layout and
file. Besides the rules above, the check computes contrast with the
inherited values.

- Every colour of text reaches 4.5:1 on `canvas` and on `surface`, the
  colours of the header on `header`, and `codeInk` on `code`. `faint` is
  left out. In a frame around the whole tile `ink`, `text`, `muted` and
  `accent` reach it on `matColor` too.
- The signal words of the safety messages reach 4.5:1 on both grounds.
  Their colours are the same in every layout, so a layout cannot have a
  dark page. A dark header and dark heads are possible, as Rhino shows.

The check cannot see a page. Look at the start page, a folder, a bundle, a
reading page with a safety message, the search without results, the
settings, the sign-in and the welcome page. Do it at a width of 1280, 1220
and 390 pixels, and in Safari as well as in Chromium.
