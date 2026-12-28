---
type: Guide
title: Hazards
description: How a safety message is written once as a page of the type OKF-Hazard and shown as a box on every page it belongs to.
tags: [hazards, safety, extensions, okf-hazard]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:14:00Z" }
---

# A page with a level

A [hazard](../glossary.md#hazard) is a page of the type `OKF-Hazard`
with a level. The viewer sets the signal word from the level, in the
language of the reader.

| Level | Signal word | Colour | Means |
| --- | --- | --- | --- |
| `danger` | DANGER | red | death or serious injury if not avoided |
| `warning` | WARNING | orange | death or serious injury are possible |
| `caution` | CAUTION | yellow | minor or moderate injury is possible |
| `notice` | NOTICE | blue | damage to property, no injury |

# On the pages it belongs to

A page that names a hazard shows it once, as a box in the colour of its
level. When the text takes the hazard in as an [embed](embeds.md), the box
stands at that place. Otherwise it stands above the text, the gravest
first. In a bundle with the concept profile the
page names it with the relation **Has the hazard**. In any other bundle a
link to the hazard in the text is enough.

![A page with two hazards in its text, at the place where it takes them in](../images/hazards-on-page.png)

The page of the hazard lists under **Applies to** every page it belongs
to, with the name of the bundle for a page in another bundle. A bundle
with hazards links to **Hazards** on its start page, a list of all of
them, the gravest first.

![The hazards of a bundle as a list](../images/hazards-of-bundle.png)

An author can also write a safety message straight into a page, as a
block of the language `warning`. It shows as the same box and belongs to
that page only.

When the admin switches hazards off, a hazard is an ordinary page and a
block in the text shows as code.

Back to [part 6](../beyond-plain-okf.md).
