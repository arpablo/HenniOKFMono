---
type: Guide
title: Hazards
description: "How a safety message becomes a page of the type OKF-Hazard, how the OKF Viewer shows it on every page it belongs to, and how a style variant sets its form."
tags: [extensions, hazards, safety]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What a hazard is

A [hazard](../glossary.md#hazard) is a safety message as a page of its
own, of the type `OKF-Hazard`. Its block `x-okf-hazard` names the
level and may name a safety sign, a symbol and the standard they follow.

```yaml
---
type: OKF-Hazard
title: Danger to life from electric shock
description: Damaged cables and water on live parts can cause a fatal electric shock.
x-okf-hazard:
  level: danger
  sign: ../../images/safety-alert.svg
  symbol: ../../images/symbol-electricity.svg
  standard: iso_7010
---
```

The four levels are danger, warning, caution and notice, as in ANSI
Z535 and ISO 3864. The author does not write the signal word. The
viewer sets it from the level, in the language of the reader.

# The page of a hazard

The page of a hazard shows its box and below it the pages it applies
to, in its own bundle and in others.

![The hazard Danger to life from electric shock as a box with the signal word DANGER and the electricity symbol, and below it the pages it applies to](../images/ext-hazard-page.png)

# A hazard on a page

A page gets a hazard by a link to it. With the
[profile](concept-profile.md) the relation `has-hazard` does the same
and may name a hazard of another bundle. The page shows the box before
its text, the gravest first, or at the place where it
[embeds](embeds.md) the hazard.

![The procedure Descaling with the boxes CAUTION Irritation from descaler and NOTICE Damage from the wrong descaler after its first paragraph](../images/ext-hazards-on-page.png)

A German bundle shows the same boxes with VORSICHT and HINWEIS.

![The German page Entkalken with its safety messages, the interface in German](../images/ext-hazards-german.png)

# All hazards of a bundle

The tool **Hazards** in the bar of a bundle lists every hazard, the
gravest first, with the pages it belongs to.

![The hazards of the Fina S1 manual, from DANGER to NOTICE, each with its description and the pages it applies to](../images/ext-hazards-list.png)

# Warnings inside the text

A note that belongs to one place of one page can stay in the text, as a
fenced block with the language `warning`. The viewer shows it as the
same box.

![The block warning on the page Frothing milk as a box with the signal word WARNING, the symbol for hot surfaces and the message](../images/ext-warning-block.png)

# The form of the box

A [style variant](styles.md) sets how safety messages look. The editor
of a variant has a tab **Safety messages** with three choices. The form
is subtle, with the signal word in the colour of its level, or follows
ISO 3864 or ANSI Z535.6 with a panel in the safety colour. A box can be
collapsible, open or closed at first. The safety alert sign in a notice
can be shown or hidden. The preview shows three messages.

![The editor of a style variant with the tab Safety messages, the choices Form, Collapsible and Sign in notices, and a preview with a warning, a caution and a notice](../images/ext-style-hazards.png)

# For agents

Over [MCP](../glossary.md#mcp), `read_page` names the hazards of a page
with level and title, and `bundle_hazards` lists those of a bundle.

# While it is off

A hazard is an ordinary page, no page shows its box, and a block
`warning` is a code block. A page that embeds a hazard shows its text
in a plain frame. The tool `bundle_hazards` is gone.

![The block warning with the extension switched off, a code block with its keys and the message below](../images/ext-warning-block-off.png)
