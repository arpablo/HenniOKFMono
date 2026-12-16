---
type: Package
title: "@okfmono/okf-styles"
description: The style variants of an application - the shipped variants OKF, Standard, Elegant, Tide, Crema, Carbon and Salvia with their token blocks, three font files, the values of a custom variant and their checks, the CSS and the script that set a variant on the page, and the storage of the custom variants and of the choice of the admin, and what applies with the own choice of a visitor.
tags: [package, styles, design, fonts, tailwind]
generated: { by: openai:codex, at: "2026-12-16T09:28:00Z" }
---

# What it is for

`@okfmono/okf-styles` lets the admin of an application choose the look of
every page for everyone: one of seven shipped variants, or a variant of
their own that changes colours, the texts of the header and the footer,
fonts, sizes, corners and the reading width. It works on the tokens of
the shared style sheet of [@okfmono/okf-react](okf-react.md) and imports
only [@okfmono/okf](okf.md) (the pattern of an identifier, `SLUG`) and `zod`.
A visitor may also choose one of the variants for himself, which then
applies for him in place of the one for everyone. The choice and the
editor are components of `@okfmono/okf-react`; the
routes and pages are in [@okfmono/okf-next](okf-next.md).

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `style` | the shipped variants, the values of a custom variant and their schema, from values to CSS properties and attributes, the texts of the shell, the script before the first paint, the contrast after WCAG. Pure, also for the browser | `STYLES`, `StyleId`, `DEFAULT_STYLE`, `isStyle()`, `shippedStyle()`, `COLOUR_GROUPS`, `COLOURS`, `HEADER_COLOURS`, `HEADER_PARTS`, `SHELL_TEXTS`, `ShellTexts`, `FONT_ROLES`, `WEIGHTS`, `READING_WIDTHS`, `LIMITS`, `StyleValues`, `StyleInput`, `CustomStyle`, `isCustomId()`, `PROPERTIES`, `styleCss()`, `ATTRIBUTES`, `styleAttributes()`, `shellTexts()`, `applyShellTexts()`, `applyStyle()`, `PERSONAL_STYLE_COOKIE`, `styleScript()`, `contrast()` |
| `fonts` | the catalogue of fonts a custom variant may name: the three bundled ones and stacks of fonts of the computer, by kind | `FONTS`, `FONT_KEYS`, `FONT_KINDS`, `font()`, `SYSTEM_STACK`, `DIDOT_STACK` |
| `store` | the custom variants as `<id>.json` and the choice as `.chosen` in a directory the application names; what applies for everyone, or with the own choice of a visitor | `configureStyles()`, `clearStylesConfig()`, `customStyles()`, `saveStyle()`, `deleteStyle()`, `chosenStyle()`, `defaultStyle()`, `appliedStyle()`, `appliedShellTexts()`, `knownStyle()`, `setChosenStyle()`, `StyleRejected` |
| `fonts.css` | `@font-face` for Inter, Space Grotesk and JetBrains Mono, from the files in `fonts/` | (a CSS file) |
| `variants.css` | one block of tokens per shipped variant under `[data-style="<id>"]`, the colours of the header by `data-header`, the weight of headings | (a CSS file) |

# Using it

An application imports both style sheets after the one of the
components:

```css
@import "tailwindcss";
@import "@okfmono/okf-react/styles.css";
@import "@okfmono/okf-styles/fonts.css";
@import "@okfmono/okf-styles/variants.css";
```

Tailwind rewrites the addresses of the font files, and Next.js serves
them with the other static files. The application loads `/style.js` in
the head of every page, marks the title and the footer of its layout
with `data-shell="title"` and `data-shell="footer"`, and renders the texts
of `appliedShellTexts()`. `configureInstance()` of `@okfmono/okf-next`
configures the storage.

# The variants

| Id | Name | Look |
| --- | --- | --- |
| `okf` | OKF | the tokens of the components; the default |
| `standard` | Standard | warm grey ground, larger corners, round buttons |
| `elegant` | Elegant | a serif for headings at normal weight, no corners, a dark header |
| `tide` | Tide | blue cards, an illustrated overview and a sidebar |
| `crema` | Crema | an espresso pour, ivory paper, terracotta links and a directory in two columns |
| `carbon` | Carbon | a pressure gauge, a graphite search panel, copper accents and a numbered list |
| `salvia` | Salvia | three cups, a sage green search area and a gallery of covers |

A custom variant has an identifier (lowercase letters, digits and single
hyphens, at most 40 characters, not a shipped one), a name, a shipped
base and only the values that differ from it:

| Values | What |
| --- | --- |
| `canvas`, `surface`, `ink`, `muted`, `accent`, `accentHover` | colours as `#rrggbb`; `ink` also sets the text, `accent` also the colour of machines and the soft accent |
| `headerGround`, `headerText`, `headerMuted`, `headerAccent` | the colours of the header; each one set adds its part to `data-header` |
| `title`, `footer` | the texts of the shell: one line, at most 40 and 160 characters; the title not empty |
| `bodyFont`, `headingFont`, `headingWeight` | a key of the catalogue each; 400, 600 or 700 |
| `fontSize`, `lineHeight` | 90 to 125 per cent; 1.30 to 2.20 |
| `radius`, `readingWidth` | 0 to 24 pixels; narrow, normal or wide (40, 48, 56 rem) |
| `hazardForm` | the form of a safety message, `subtle`, `iso` or `ansi` (`HAZARD_FORMS`); `iso` and `ansi` stand as `data-hazard-form` on `html` |
| `hazardsCollapsible` | whether a reader folds a safety message, `no`, `open` or `closed` (`HAZARD_COLLAPSIBLE`); `open` and `closed` stand as `data-hazards-collapsible`; Elegant presets `closed` |
| `noticeSign` | the safety alert sign of a notice, `show` or `hide` (`NOTICE_SIGNS`); `hide` stands as `data-notice-sign` |

# Behaviour

- **What applies.** The own choice of a visitor, when the caller hands
  it to `appliedStyle()` or `appliedShellTexts()` and it names a known
  variant (origin `personal`). Else the choice of the admin, else the
  variant that `OKF_STYLE` names, if it exists, else OKF. Deleting the
  chosen custom variant chooses its base. The package keeps no own
  choice: the cookie `PERSONAL_STYLE_COOKIE` holds it, and whether it
  applies decides [@okfmono/okf-next](okf-next.md).
- **Before the first paint.** `styleScript()` writes the identifier,
  the attributes and the checked CSS properties of the variant that
  applies into a small script; it never holds a name or a text of the
  shell, which come from the server as text with the page.
- **Only checked values reach CSS.** Colours are hex, fonts come from the
  catalogue, numbers stay within their limits; every file read is
  checked again, and a file that does not fit is skipped.
- **Writing** goes to a file beside the target first and is renamed; the
  directory arises at the first write. At most 50 custom variants.
- **Once per process.** The configuration lives on `globalThis`.

# Tests

`packages/okf-styles/test/styles.test.ts`: the shipped variants and
their token blocks (OKF repeats the tokens of the components), the font
catalogue, the schema with the values it refuses, the CSS properties and
attributes, the script without the texts of the shell, the contrast, and
the storage in a temporary directory: the default and the environment,
saving, choosing, deleting with the fall back to the base, the own
choice before the one for everyone while it is known, refusals with
their status, files that do not fit. `tests/styles.test.ts` compiles both
style sheets with Tailwind. The browser tests of both
[apps](../apps/index.md) choose Standard and Elegant with axe, save a
variant with a title of its own, delete it, and check the refusals for a
guest and a user.
