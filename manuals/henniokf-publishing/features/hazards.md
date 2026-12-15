---
type: Guide
title: Hazards
description: Safety messages as pages of the type OKF-Hazard or as blocks in a text, their levels, where they appear and how they look.
tags: [publishing, features, hazards, safety, extensions]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What a hazard is for

Manuals for machines, chemicals or electrical work need safety messages,
and the same message often belongs to many steps. A **hazard** is such a
message written once, as a page of its own, and shown as a box on every
page it belongs to.

# The four levels

| Level | Signal word | Colour | Means |
| --- | --- | --- | --- |
| `danger` | DANGER | red | death or serious injury if not avoided |
| `warning` | WARNING | orange | death or serious injury are possible |
| `caution` | CAUTION | yellow | minor or moderate injury is possible |
| `notice` | NOTICE | blue | damage to property, no injury |

The viewer sets the signal word from the level, in the language of the
reader.

# Writing a hazard

```yaml
---
type: OKF-Hazard
title: Risk of scalding from steam
description: Hot milk sprays out if the wand leaves the milk while steam runs.
x-okf-hazard:
  level: warning
  symbol: ../../images/symbol-hot-surface.svg
---
```

The body explains the hazard and how to avoid it. The block
`x-okf-hazard` may also name a `sign`, a `symbol` and the `standard` of
the symbol, such as `iso_7010`. Images lie in the bundle.

A page names its hazard in one of two ways.

- In any bundle, a link to the hazard in the text of the page.
- In a bundle with the OKF Structured Concept Profile, the relation
  `has-hazard` in `x-okf-scp.relations`.

A hazard belongs only to the pages that name it. A page that contains
another page does not take over its hazards.

# A message used only once

For a message that belongs to one place only, a fenced block with the
info string `warning` in the text is enough. Its keys are `level`,
`title`, `sign`, `symbol`, `standard` and `signal`, followed by the text.

````markdown
```warning
level: caution
title: Risk of burns from hot surfaces

The group head gets hot during operation.
```
````

# What readers see

- **On the page it belongs to**, the hazard stands as a box above the
  text, the gravest first. The title in the box leads to the page of the
  hazard.
- **On the page of the hazard**, the box and below it **Applies to**,
  the pages it belongs to, also in other bundles.
- **All hazards of a bundle**, under the tool **Hazards** in the bar of
  the bundle, the gravest first.
- **A block `warning`** stands as the same box at its place in the text.
- **An embedded hazard** stands as its box at the place of the embed,
  not a second time above the text ([Embeds](embeds.md)).

![A page with two hazards above its text](../images/hazards-on-page.png)

![The page of a hazard with the pages it applies to](../images/hazard-page.png)

![The hazards of a bundle as a list](../images/hazards-of-bundle.png)

![A safety message written into the text of a page](../images/warning-block.png)

![An embedded hazard at the step it belongs to](../images/embed-hazard.png)

# How the boxes look

The admin chooses the form of the boxes in the editor of a layout
([Layouts](layouts.md)).

| Form | Look |
| --- | --- |
| subtle | the level as a coloured left edge, the default |
| ISO 3864 | the signal word in a panel on the safety colour, the symbol beside the text |
| ANSI Z535.6 | the signal word in a panel on the safety colour, in the American manner |

The safety colours are fixed. A layout may let readers fold the boxes,
open or closed when the page loads, and may hide the general safety
alert sign in a notice.

# For agents

`read_page` of the MCP server names the hazards of a page with level,
title and description, and `bundle_hazards` lists every hazard of a
bundle. An agent that explains a step can thus pass on its warning.

# Findings and switching off

`hazard-level` reports a hazard without a valid level, `hazard-image` an
image that is missing, `hazard-block` a block with a key no hazard has.
Under the gear, then **Extensions**, the hazards can be switched off.
Then a hazard is an ordinary page and a block `warning` is code.
