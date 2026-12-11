---
type: Concept
title: Hazards
description: How the viewer shows safety messages, on the page of a hazard, on every page it belongs to and as a list for the whole bundle.
tags: [manual, guests, hazards, safety]
generated: { by: claude-code/2.1.345, at: "2026-12-11T13:00:00Z" }
---

# What a hazard is

A **hazard** is a safety message that stands on a page of its own. Its
type is `OKF-Hazard`, and it carries a level. The viewer sets the signal
word from the level, in your language.

| Level | Signal word | Colour | Means |
| --- | --- | --- | --- |
| `danger` | DANGER | red | death or serious injury if not avoided |
| `warning` | WARNING | orange | death or serious injury are possible |
| `caution` | CAUTION | yellow | minor or moderate injury is possible |
| `notice` | NOTICE | blue | damage to property, no injury |

The examples in the folder SCP Samples show it with the manual of an
espresso machine.

# On the page it belongs to

A page that names a hazard shows it above its text, as a box in the
colour of the level. Several hazards stand below each other, the gravest
first. The title in the box leads to the page of the hazard.

![A page with two hazards above its text](../images/hazards-on-page.png)

A page names a hazard in one of two ways. In a bundle with the OKF
Structured Concept Profile it carries the relation **Has the hazard**,
which the panel [Concept](concepts.md) lists. In any other bundle a link
to the hazard in the text of the page is enough.

A hazard belongs only to the pages that name it. A page that contains
another page does not take over its hazards.

# The page of a hazard

The page of a hazard shows the message as a box. Below it, **Applies to**
lists the pages the hazard belongs to. A page in another bundle stands
with the name of its bundle.

![The page of a hazard with the pages it applies to](../images/hazard-page.png)

# All hazards of a bundle

A bundle with hazards has the tool **Hazards** in the bar on the left,
beside Graph, Tags, Types and Findings. It lists every hazard of the
bundle, the gravest first, each with the pages it applies to.

![The hazards of a bundle as a list](../images/hazards-of-bundle.png)

# Safety messages in the text

An author can also write a safety message into the text of a page, as a
block of the language `warning`. The viewer shows such a block as the
same box at its place in the text. It belongs to that page only and has
no page of its own.

![A safety message written into the text of a page](../images/warning-block.png)

# When the boxes are missing

The admin can switch the hazards off
([Extensions](../admins/extensions.md)). Then a hazard is an ordinary
page, and a block in the text shows as code.
