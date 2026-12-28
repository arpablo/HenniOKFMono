---
type: Reference
title: okf-styles
description: Fonts and style variants, the shipped one and those an admin makes.
tags: [packages, reference, style, fonts]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-styles` holds the look that can be exchanged. The tutorial
takes only the fonts from it and sets its colours in its own style sheet.

# Modules

| Module | What it gives |
| --- | --- |
| `style` | `styleCss()` turns a variant into CSS, `contrast()` measures two colours. |
| `fonts` | `font()` gives a font of the catalogue with its fallbacks. |
| `store` | `configureStyles()` names the folder of the variants, `saveStyle()` and `customStyles()` write and read them. |

# Style sheets

`@okfmono/okf-styles/fonts.css` brings the fonts as files, so that no
visitor asks another server for them. `@okfmono/okf-styles/variants.css`
holds the shipped variant.
