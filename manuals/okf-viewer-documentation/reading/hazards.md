---
type: Guide
title: Hazards
description: Safety messages as coloured boxes on every page they belong to.
tags: [hazards, safety, extensions]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:20:00Z" }
---

# Safety first, on every page

A manual tells you to wear gloves before you descale the machine. That
warning matters on the descaling page, on the cleaning schedule and maybe
on three more pages. A **hazard** is written once and shows up on all of
them.

A hazard is a page of the type `OKF-Hazard` with a level. The viewer sets
the signal word from the level, in your language.

| Level | Signal word | Colour | Means |
| --- | --- | --- | --- |
| `danger` | DANGER | red | death or serious injury if not avoided |
| `warning` | WARNING | orange | death or serious injury are possible |
| `caution` | CAUTION | yellow | minor or moderate injury is possible |
| `notice` | NOTICE | blue | damage to property, no injury |

The espresso machine manuals in the folder SCP Samples show it.

# On the page it belongs to

A page shows each of its hazards once, as a box in the colour of its
level. The title in the box leads to the page of the hazard. Where the box
stands depends on how the page names the hazard.

| The page | The box stands |
| --- | --- |
| takes the hazard in as an [embed](embeds.md) | at that place in the text, and nowhere else |
| has the hazard, and its text does not take it in | above the text, the gravest first |

A plain link in a sentence only leads to the hazard, so its box stays
above the text. The same holds for an embed of a single section of the
hazard. If you switch **Embeds** to **Source**, the text holds links only
and every box stands above it.

An embedded page brings its warnings along. If the page "Maintenance"
embeds the text of "Descaling", a hazard of "Descaling" stands right before
that text, unless "Maintenance" shows it already.

![A page with two hazards in its text, at the place where it takes them in](../images/hazards-on-page.png)

A page names a hazard in one of two ways. In a bundle with the OKF
Structured Concept Profile it carries the relation **Has the hazard**,
which [Page details](concepts.md) lists under **Connections**. In any other bundle a link
to the hazard in the text is enough. A hazard belongs only to the pages
that name it.

# The page of a hazard

The page of a hazard shows the message as a box. Below it, **Applies to**
lists the pages it belongs to, with the name of the bundle for a page in
another bundle.

![The page of a hazard with the pages it applies to](../images/hazard-page.png)

# All hazards of a bundle

A bundle with hazards links to **Hazards** on its start page. The list
shows every hazard of the bundle, the gravest first, each with the pages
it applies to.

![The hazards of a bundle as a list](../images/hazards-of-bundle.png)

# Safety messages in the text

An author can also write a safety message straight into a page, as a
block of the language `warning`. It shows as the same box at its place in
the text and belongs to that page only.

![A safety message written into the text of a page](../images/warning-block.png)

# When the boxes are missing

The admin can switch hazards off, as [Extensions](../running/extensions.md)
explains. A hazard is then an ordinary page, and a block in the text shows
as code.
