---
type: Guide
title: Style variants
description: "How the style variants OKF, Playground and Rhino, and the custom variants of an admin, give the same markup different looks through tokens, attributes on the element html and rules of their own."
tags: [components, css, style-variants, playground, rhino, theming]
generated: { by: claude-code/2.1.353, at: "2026-12-23T12:55:00Z" }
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
| Rules of their own | a style sheet of the application under `[data-style="…"]` | the layout of single pages, as Playground and Rhino do |

# The shipped variants

| Variant | `data-style` | What it is |
| --- | --- | --- |
| OKF | `okf`, or no attribute | the tokens of `styles.css` as they are. It applies without JavaScript. |
| Playground | `playful` | the blue of OKF on a ground with a breath of lavender, softer lines, heavier headings, large radii, warm accents and its own illustrations |
| Rhino | `rhino` | parchment, warm brown ink and rust, a dark header, titles in a serif of the system and painted pictures of a hippo in a top hat |

The variant OKF stands once more in
`packages/okf-styles/src/variants.css` under `[data-style="okf"]`. That
copy exists only so that a sample of OKF can show its values inside a
page in another variant. A test keeps both copies equal.

Playground sets its tokens in the same file under
`[data-style="playful"]`. It adds four accents beside the blue,
`--color-okf-play-coral`, `--color-okf-play-sun`,
`--color-okf-play-mint` and `--color-okf-play-lilac`. The components
never read them. Only the rules that the viewer keeps for Playground do. Rhino works the
same way under `[data-style="rhino"]`, with the colours of its dark heads
as `--color-okf-rhino-*`. It presets all four parts of the header.

# How Playground restyles the viewer

The layout of Playground is CSS only (determination ID). Its rules stand in
`apps/bundle-viewer/src/app/playful.css`, every one under
`:root[data-style="playful"]`. They stand outside the layers on purpose,
so that they win over the utilities on the elements. The file has
sections for the ground and the frame, controls, tiles, the heads of the
pages, the start page of a bundle, reading, and the empty places.

The rules reach the markup through its classes `okf-*`. The ones it uses
most are `okf-masthead`, `okf-tile`, `okf-chapters`, `okf-cover`,
`okf-feature`, `okf-views`, `okf-shell-header`, `okf-folder-head`,
`okf-bundle-head`, `okf-map-card` and `okf-button`. Renaming one of these
classes changes Playground. Search `playful.css` before you rename a class.

The illustrations of Playground come from the component `PlayArt` in
`apps/bundle-viewer/src/components/play-art.tsx`. It renders an image
with the class `okf-play-art` from `public/play/`. The names are `hero`,
`folder`, `bundle`, `empty`, `not-found`, `search-none` and `sign-in`.
Every page that may show one renders it always. Outside Playground the
rule `.okf-play-art { display: none; }` hides it, and since the image
loads lazily the browser does not fetch it.

Playground also reduces its motion when the reader asks for it with
`prefers-reduced-motion`.

# How Rhino restyles the viewer

The rules of Rhino stand in `apps/bundle-viewer/src/app/rhino.css`, every
one under `:root[data-style="rhino"]`. Its heads are dark stages. Inside a
stage the rules set the tokens `--color-okf-*` again, so every part there
turns light on dark without a rule of its own. A colour of a custom
variant on the base Rhino therefore acts on the page and leaves the
stages alone.

Its pictures lie in `public/rhino/`. `PlayArt` renders the picture of
Rhino beside the illustration of Playground, with the class
`okf-rhino-art`. `StyledPhoto` puts a picture of Rhino in the place of a
photo on the welcome page and on the tiles of the settings. Both are
hidden outside Rhino and load lazily.

# The pages for signing in

The pages for signing in, signing up and a password stand in `AuthStage`
of `apps/bundle-viewer/src/components/auth-stage.tsx`. It carries one
picture per shipped variant. Each is a square of 2000 pixels with its
subject at the bottom right and an empty ground at the left and above.
Anchored at the bottom, it fills a wide window and an upright one. The rules in `apps/bundle-viewer/src/app/auth.css`
show the one of the variant. OKF takes
`public/illustrations/sign-in.webp`, the other two take `sign-in` of
`PlayArt`. Below a width of 40rem, as on a phone, the picture stands
above the card.

# Side by side

The start page of a bundle in OKF and in Playground. The markup is the
same. Only the attribute `data-style` on `html` differs.

![The start page of a bundle in the style variant OKF](images/components/bundle-home.png)

![The start page of a bundle in the style variant Playground](images/components/bundle-home-playground.png)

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
- A new page or component should be checked in OKF, in Playground and in Rhino.
