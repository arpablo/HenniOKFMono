---
type: Guide
title: Style variants
description: "How the style variants OKF, Playground, Hippo, Cortex, Cookbook and Terracotta, and the custom variants of an admin, give the same markup different looks through tokens, attributes on the element html and rules of their own."
tags: [components, css, style-variants, playground, hippo, cortex, cookbook, terracotta, theming]
generated: { by: claude-code/2.1.358, at: "2026-12-30T12:05:00Z" }
---

# One markup, several looks

A style variant changes how the viewer looks, never what it shows.
Exactly one variant applies at a time. The admin chooses it for everyone
at `/settings/styles`, a user with the permission `chooseStyle` may choose
one for themselves, and an installation sets the default with
`OKF_STYLE`. The model of the variants stands in
`packages/okf-styles/src/style.ts`, without React. The choice and the
editor are components of `@okfmono/okf-react` (decision 19 and
determination BU).

A variant reaches the components in three ways.

| Way | Where it stands | What it changes |
| --- | --- | --- |
| Tokens | `--color-okf-*`, `--font-okf-*`, `--radius-okf*`, `--leading-okf-body` under `[data-style="…"]` | colours, fonts, corners and line height of every component |
| Attributes on `html` | `data-hazard-form`, `data-hazards-collapsible`, `data-notice-sign`, `data-header`, `data-heading-weight`, `data-badge-shape`, `data-badge-fill`, `data-badge-case`, `data-button-shape` | settings that a token cannot express, such as the form of a safety message or of a badge |
| Rules of their own | a style sheet of the application under `[data-style="…"]` | the layout of single pages, as Playground, Hippo, Cortex, Cookbook and Terracotta do |

# The shipped variants

| Variant | `data-style` | What it is |
| --- | --- | --- |
| OKF | `okf`, or no attribute | the tokens of `styles.css` as they are. It applies without JavaScript. |
| Playground | `playful` | the blue of OKF on a ground with a breath of lavender, softer lines, heavier headings, large radii, warm accents and its own illustrations |
| Hippo | `hippo` | parchment, warm brown ink and rust, a dark header, titles in a serif of the system and painted pictures of a hippo in a top hat |
| Cortex | `cortex` | warm cream, slate ink and coral, tiles in a frame on a stepped base and rendered pictures of a brain on a pedestal |
| Cookbook | `cookbook` | white, bottle green ink and tomato red, two fonts of its own, the woven stripes of a kitchen towel and photos of food on linen |
| Terracotta | `terracotta` | white sheets on a pale grey wall, slate ink and orange, two fonts of its own, a bar in two shades of orange and photos of books, folders and desk things in daylight |

The variant OKF stands once more in
`packages/okf-styles/src/variants.css` under `[data-style="okf"]`. That
copy exists only so that a sample of OKF can show its values inside a
page in another variant. A test keeps both copies equal.

Playground, Hippo, Cortex, Cookbook and Terracotta are layouts of the viewer. Everything about them
lies in a folder of their own, `apps/bundle-viewer/layouts/playful/`,
`apps/bundle-viewer/layouts/hippo/`, `apps/bundle-viewer/layouts/cortex/`,
`apps/bundle-viewer/layouts/cookbook/` and
`apps/bundle-viewer/layouts/terracotta/`. The file `layout.json` holds the name,
the description, the values and the pictures, `layout.css` the rules. What
`layout.json` leaves out comes from OKF.

Playground adds four accents beside the blue,
`--color-okf-playful-coral`, `--color-okf-playful-sun`,
`--color-okf-playful-mint` and `--color-okf-playful-lilac`. The components
never read them. Only the rules of Playground do. Hippo names the colours
of its dark heads `--color-okf-hippo-*` and presets all four parts of the
header.

The package `@okfmono/okf-styles` ships OKF alone. An application names its
further variants with `registerStyles()` before it reads a stored variant.
In the viewer `src/lib/shipped-layouts.ts` does this with every folder in
`layouts/`. [Create a layout by hand](../layouts/by-hand.md)
shows how to add one.

# How Playground restyles the viewer

The layout of Playground is CSS only (determination ID). Its rules stand in
`apps/bundle-viewer/layouts/playful/layout.css`, every one under
`:root[data-style="playful"]`. They stand outside the layers on purpose,
so that they win over the utilities on the elements. The file has
sections for the ground and the frame, controls, tiles, the heads of the
pages, the start page of a bundle, reading, and the empty places.

The rules reach the markup through its classes `okf-*`. The ones it uses
most are `okf-masthead`, `okf-tile`, `okf-chapters`, `okf-cover`,
`okf-feature`, `okf-views`, `okf-shell-header`, `okf-folder-head`,
`okf-bundle-head`, `okf-map-card` and `okf-button`. Renaming one of these
classes changes Playground. Search the style sheets in `layouts/` before you rename a class.

Its illustrations are the pictures of its layout, addressed as
`okf-picture--<place>` ([The pictures of a layout](#the-pictures-of-a-layout)).

Playground also reduces its motion when the reader asks for it with
`prefers-reduced-motion`.

# How Hippo restyles the viewer

The layout was called Rhino until 2026-12-30. Its `formerIds` keep the old
identifier `rhino` valid wherever one is stored.

The rules of Hippo stand in `apps/bundle-viewer/layouts/hippo/layout.css`,
every one under `:root[data-style="hippo"]`. Its heads are dark stages. Inside a
stage the rules set the tokens `--color-okf-*` again, so every part there
turns light on dark without a rule of its own. A colour of a custom
variant on the base Hippo therefore acts on the page and leaves the
stages alone.

Hippo has pictures of its own for `folder-tile` and `bundle-tile`. The two
letters over the picture of a bundle are smaller than in OKF, so that they
stay clear of the hippo. On the dark head of a bundle they turn light with
the tokens of the stage.

# How Cortex restyles the viewer

The rules of Cortex stand in `apps/bundle-viewer/layouts/cortex/layout.css`,
every one under `:root[data-style="cortex"]`. The line around a tile and the
space inside it are the value `frame` of its `layout.json`. The rules add the
stepped base below it, two shadows without blur in cream and slate. The start
page turns its head light when it shows the picture of the layout. A featured
bundle with a cover keeps the dark veil of OKF.

# How Cookbook restyles the viewer

The rules of Cookbook stand in `apps/bundle-viewer/layouts/cookbook/layout.css`,
every one under `:root[data-style="cookbook"]`. It is the first shipped layout
with fonts of its own (`ownFonts`), Young Serif for titles and Alegreya Sans
for text. Young Serif has one weight, so the rules keep a browser from
thickening it. The stripes of the kitchen towel are one gradient that closes
the header, the heads and the footer and stands as the accent rule.

A recipe needs no component of its own. The rules find it by the ids that the
headings of a page get from their text. Every bullet list after
`#ingredients` or `#zutaten` becomes a card, up to the next heading of the
same level. The numbered list right after `#method` or
`#zubereitung` gets large numbers. The markup stays a list, so nothing
changes for a screen reader or in another layout.

# How Terracotta restyles the viewer

The rules of Terracotta stand in
`apps/bundle-viewer/layouts/terracotta/layout.css`, every one under
`:root[data-style="terracotta"]`. From a width of 64rem on, the element
`#content` is a white sheet with a shadow, and the body behind it shows a wall
with two drawings written into the style sheet. The welcome page and the pages
for signing in keep the whole width. The bar in two shades is one gradient,
used for the accent rule, the headings of a part, the cards of maps and the box
of facts.

The bright orange is a colour of the layout, `--color-okf-terracotta-orange`,
because white letters on it would be too faint. Buttons take it as their
ground with the ink on it. Links and small text use the darker `accent`. The
layout brings the fonts Outfit for titles and Figtree for text.

# The pictures of a layout

Every picture that belongs to a layout lies in its folder,
`apps/bundle-viewer/layouts/<id>/images/`. The file `layout.json` beside
it says which picture stands in which place, such as `library-head`,
`folder-tile` or `sign-in`. The places are listed in `LAYOUT_PLACES` of
`apps/bundle-viewer/src/lib/layouts.ts`. A place the file leaves out takes
the picture of OKF, and `null` leaves it empty. Only `folder-tile`, the
tile of a folder without an image of its own, always has a picture.

The component `LayoutImage` renders a place with the classes `okf-picture`
and `okf-picture--<place>`. The server renders the picture of the layout
that applies. In the browser the picture follows `data-style` on `html`,
so a preview shows the pictures of a layout together with its colours, and
the browser fetches no picture of another layout.

After a change in `layouts/`, `npm run layouts` writes two files.
`src/lib/layout-files.ts` is the list through which the build finds the
files. `src/app/layouts.css` imports the rules of the layouts and holds
the tokens of each. `npm run check` fails while one of them is out of
date.

# The pages for signing in

The pages for signing in, signing up and a password stand in `AuthStage`
of `apps/bundle-viewer/src/components/auth-stage.tsx`. It shows
the picture of the layout for the place `sign-in`: a square of 2000 pixels
with its subject at the bottom right and an empty ground at the left and
above. Anchored at the bottom, it fills a wide window and an upright one.
The rules stand in `apps/bundle-viewer/src/app/auth.css`. Below a width of
40rem, as on a phone, the picture stands above the card.

# Side by side

The start page of a bundle in OKF and in Playground. The markup is the
same. Only the attribute `data-style` on `html` differs.

![The start page of a bundle in the style variant OKF](../images/components/bundle-home.png)

![The start page of a bundle in the style variant Playground](../images/components/bundle-home-playground.png)

Every reference page ends with such pictures of its components.

# Custom variants

An admin can make a custom variant in the editor (`StyleEditor`). It is a
shipped variant as its base plus the values that differ from it. It acts
as variables and attributes on `html`. The route `/style.js` writes them
before the first paint, so the page does not flicker. `data-style` names
the base and `data-style-custom` names the custom variant.

The editor offers groups of colours, the colours of the header, two fonts,
the weight of headings, the corners, the width of reading, the form of
safety messages and the texts of the shell. Its tab for badges and
buttons sets the colours of trust and status (`--color-okf-human`,
`--color-okf-machine`, `--color-okf-unverified`,
`--color-okf-lifecycle`) and four attributes. `data-badge-shape` is
`rounded` or `square` and acts on `okf-badge`, `okf-page-tags__tag`,
`okf-page-tags__type` and `okf-chip`. `data-badge-fill` is `solid` or
`outline`, and `data-badge-case` is `upper`. Both act on `okf-badge`
only. `data-button-shape` is `radius`, `pill` or `square` and acts on
`okf-button`. Playground presets `pill`, so its attribute stands even
without a custom variant. The rules of the attributes stand in
`variants.css`.

A badge with a modifier of trust or status carries its colour in the
variable `--okf-badge-tone`. A solid badge takes it as its ground, with
the text in `--color-okf-canvas`. A new kind of badge sets this variable
next to its colour, otherwise a solid badge shows the accent. The texts of the shell, the
name in the header and the text of the footer, stand on elements with
the attribute `data-shell`.

# Rules that hold in every variant

- The safety colours of a hazard box stay the same. Only the form
  changes, `subtle`, `iso` (after ISO 3864) or `ansi` (after
  ANSI Z535.6).
- Every colour that carries text should keep a contrast of at least
  4.5:1. The editor names the contrast of a colour on its ground.
- A component reads only the tokens `okf`, never a token of one variant.
- A new page or component should be checked in OKF, in Playground, in Hippo, in Cortex, in Cookbook and in Terracotta.
