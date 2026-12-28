---
type: Guide
title: Style sheet and tokens
description: "The shared style sheet of the components for Tailwind CSS 4, the tokens named okf it defines, the rules for the class names okf-* and the few utilities the markup keeps."
tags: [components, css, tailwind, tokens, styling]
generated: { by: claude-code/2.1.353, at: "2026-12-24T15:05:00Z" }
---

# One style sheet for every component

All components share one style sheet,
`packages/okf-react/src/styles.css`. It needs Tailwind CSS 4. An
application imports it after Tailwind, and the OKF Viewer adds the fonts
and the style variants in `apps/bundle-viewer/src/app/globals.css`.

```css
@import "tailwindcss";
@plugin "@tailwindcss/typography";
@import "@okfmono/okf-react/styles.css";
@import "@okfmono/okf-styles/fonts.css";
@import "@okfmono/okf-styles/variants.css";
@import "./home.css";
@import "./layouts.css";
```

The style sheet brings three things.

| Part | What it does |
| --- | --- |
| `@source "./"` | lets Tailwind scan the components of the package, so that the few utilities they use are generated |
| `@theme` | defines the tokens of the components, all named `okf` |
| `@layer components` | holds the rules of the class names `okf-*` |

The rules stand in the layer `components`. A utility on an element
therefore still wins over them. Every colour that carries text reaches a
contrast of at least 4.5:1 on canvas and surface. A signal never stands in
colour alone. A word and an icon say the same.

# The tokens

The tokens are CSS variables named `okf`, so they meet no token of an
application (determination P). The rules of the style sheet read only
these tokens. `tests/styles.test.ts` checks that a rule names no token
the style sheet does not define or Tailwind does not bring.

| Group | Tokens |
| --- | --- |
| Grounds | `--color-okf-canvas`, `--color-okf-surface`, `--color-okf-line` |
| Text | `--color-okf-ink`, `--color-okf-text`, `--color-okf-muted`, `--color-okf-faint` |
| Accent | `--color-okf-accent`, `--color-okf-accent-hover`, `--color-okf-accent-soft` |
| Code | `--color-okf-code`, `--color-okf-code-ink` |
| Trust, lifecycle, severities | `--color-okf-human`, `--color-okf-machine`, `--color-okf-unverified`, `--color-okf-lifecycle`, `--color-okf-error`, `--color-okf-warning`, `--color-okf-info` |
| Graph | `--color-okf-graph-1` to `--color-okf-graph-10`, `--color-okf-graph-none` |
| Fonts | `--font-okf-display`, `--font-okf-body`, `--font-okf-mono` |
| Measures | `--leading-okf-body`, `--container-okf-prose`, `--container-okf-page` |
| Corners and anchors | `--radius-okf-sm`, `--radius-okf`, `--radius-okf-lg`, `--spacing-okf-anchor` |

The defaults are a calm light palette in `oklch`. Since the tokens stand
in `@theme`, Tailwind also makes utilities from them, such as
`text-okf-muted`, `bg-okf-canvas` or `border-okf-line`. The style variants
in `@okfmono/okf-styles/variants.css` add four tokens for the header,
`--color-okf-header`, `--color-okf-header-ink`, `--color-okf-header-muted`
and `--color-okf-header-accent`.

The body of a page is set with the typography plugin of Tailwind. The
style sheet maps its variables, such as `--tw-prose-body` and
`--tw-prose-links`, to the tokens `okf`.

# Class names

The markup keeps semantic class names, not utilities. Only `sr-only`
stays a utility in the package (determination O). The names follow one
pattern.

| Form | Meaning | Example |
| --- | --- | --- |
| `okf-<block>` | a component or a part of it | `okf-breadcrumbs`, `okf-hit`, `okf-panel` |
| `okf-<block>__<element>` | an element inside a block | `okf-neighbour__title`, `okf-hit__more` |
| `okf-<block>--<modifier>` | a form of a block | `okf-button--primary`, `okf-chip--active`, `okf-notice--stale` |

A few blocks are shared by many components.

| Class | Used for |
| --- | --- |
| `okf-button`, `okf-button--primary`, `okf-button--danger` | every button |
| `okf-form`, `okf-form--grid`, `okf-field`, `okf-input`, `okf-inline-form`, `okf-row-actions` | the forms of accounts, folders, sources and comments |
| `okf-notice` with a modifier | notices, such as `--stale`, `--malformed` or `--newer` |
| `okf-panel` | the closed panels of a page, such as provenance or "Linked from" |
| `okf-badge` with a modifier | the badges of trust and status |
| `okf-chip`, `okf-chip--active` | filters and choices as chips |
| `okf-muted`, `okf-stack`, `okf-subtitle`, `okf-link` | small helpers of text and layout |

The rules for safety messages read their own fixed colours. The safety
colours stay the same in every style variant.

# Utilities in the viewer

The components of the viewer are freer. They mix the classes `okf-*` with
Tailwind utilities for spacing and layout, such as `flex`, `grid` or
`mt-6`. The start page of a bundle and the reading page use the most. A
class `okf-*` still stands on every part that a style variant wants to
reach, such as `okf-bundle-head`, `okf-cover` or `okf-chapters`.

# Adding a rule

A new class `okf-*` gets its rule in `packages/okf-react/src/styles.css`,
inside `@layer components`, and reads only tokens. A rule that belongs to
the viewer alone, such as the home page, stands in its own style sheet
under `apps/bundle-viewer/src/app/`. Run `npm run check` afterwards.
Prettier, ESLint, TypeScript and the test of the style sheet all run in it.
