---
type: Guide
title: Safety messages
description: How the viewer shows hazards, the safety messages of a bundle, on their own page, above the pages they belong to and in a list per bundle, and what the four levels mean.
tags: [manual, guests, hazards, safety]
generated: { by: claude-code/2.1.345, at: "2026-12-11T09:30:00Z" }
---

# What a hazard is

A **hazard** is a safety message, such as the risk of scalding from
steam. A bundle can write it as a page of its own, of the type
`OKF-Hazard`, or as a block inside the text of a page. The viewer shows
both as a box in the colour of the level, with the signal word and, where
the bundle has them, the safety sign and a symbol.

The espresso machines in the folder SCP Samples hold their hazards as
pages. The plain espresso machine in the folder OKF Samples writes them
in the text.

# The four levels

| Signal word | Colour | Meaning |
| --- | --- | --- |
| **DANGER** | red | death or serious injury will follow if the hazard is not avoided |
| **WARNING** | orange | death or serious injury can follow |
| **CAUTION** | amber | minor or moderate injury can follow |
| **NOTICE** | blue | damage to things, no injury |

The viewer writes the signal word in the language of the interface.
With **DE** in the header it says GEFAHR, WARNUNG, VORSICHT and HINWEIS.

# Hazards above a page

A page that has hazards shows them before its text, the gravest first,
each with its whole message. The title of a box leads to the page of the
hazard.

![The procedure Descaling with the boxes CAUTION and NOTICE above its text](../images/hazards-on-page.png)

![The same page in the German manual, with VORSICHT and HINWEIS](../images/hazards-german.png)

# The page of a hazard

The page of a hazard is the box itself. Below it, **Applies to** lists
the pages it belongs to, also those in another bundle that shares the
hazard.

![The hazard Danger to life from electric shock as a red box with its sign and symbol](../images/hazard-page.png)

# All hazards of a bundle

The bar of a bundle offers **Hazards** when the bundle has any. The list
shows every hazard, the gravest first, with its description and the
pages it applies to.

![The hazards of the Fina S1 manual, from DANGER to NOTICE](../images/hazards-list.png)

# A message inside the text

A block in the text looks the same, but it belongs to that one place of
that one page. It has no page of its own and is not in the list of the
bundle.

![The warning on the page Frothing milk of the plain manual](../images/warning-block.png)

> [!NOTE]
> The admin can switch the hazards off under
> [Extensions](../admins/extensions.md). Then a hazard is an ordinary
> page and a block in the text is shown as code.
