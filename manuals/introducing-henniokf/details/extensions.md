---
type: Guide
title: Extensions and hazards
description: "What the five extensions of the OKF Viewer do, how the admin switches them, how a reader meets maps, plugins, hazards and embeds, and what an agent gets over MCP."
tags: [extensions, hazards, maps, skills, settings]
generated: { by: claude-code/2.1.345, at: "2026-12-11T12:00:00Z" }
---

# The five extensions

The OKF Viewer reads every OKF bundle. An extension is what it does
beyond that for pages of a certain type or with a certain key. The
[second article](../extensions.md) explains why they exist.

| Extension | Reads | What a reader sees |
| --- | --- | --- |
| Maps | pages of the type `OKF-Map` | "Contents by" in the bar of a bundle, with the folders and each map |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | the page "Plugins" under "Explore", a note on the page of a skill |
| Hazards | pages of the type `OKF-Hazard`, blocks `warning` in a text | a box with the signal word in the colour of the level, on the page of the hazard and on every page it belongs to, and the tool "Hazards" of a bundle |
| Embeds | links with the title `embed` that stand alone in their paragraph | the text of the linked page in the place of the link, a hazard as its box, and the switch "Embeds" between Resolved and Source |
| Structured Concept Profile | the key `x-okf-scp` | the section "Concept" in the panel of a page, copies, translations and `/concept/<id>` |

# Switching an extension

Behind the gear, under **Extensions**, the [admin](../glossary.md#admin)
finds a card for each extension with its state and a button **Switch
off** or **Switch on**. Every extension is on until the admin switches
it off.

![The page Extensions with the five cards, each marked On](../images/ext-switches.png)

The viewer reads the bundles again after a switch, so the next page
shows the new state. No bundle changes. A page of an extension that is
off is an ordinary page with its type, and the findings of that
extension are not reported.

# Reading a hazard

A page with a [hazard](../glossary.md#hazard) shows it before its text,
the gravest level first, unless the page [embeds](../glossary.md#embed)
it at a certain place. The title of the box leads to the page of the
hazard. The signal word comes from the level, in the language of the
interface.

![The procedure Descaling with the box CAUTION before its steps](../images/ext-hazards-on-page.png)

The tool **Hazards** in the bar of a bundle lists every hazard with the
pages it belongs to.

# Reading an embed

A page with embeds has the switch **Embeds** below its title. In the
state **Resolved** the embedded texts stand in their place, a hazard as
its box and any other text in a frame that names the page it comes
from. In the state **Source** the links stand as the author wrote them.

![The procedure Frothing milk with the box WARNING Risk of scalding from steam after the list What you need](../images/ext-embed-resolved.png)

# Following a map

When a bundle has a [map](../glossary.md#map), the bar on the left
offers **Contents by**. Choose the map, and the table of contents, the
breadcrumb and **Previous** and **Next** follow it. **Folders** leads
back.

![A page read along the map Your first espresso, with Contents by in the bar on the left](../images/ext-contents-by-map.png)

# For agents

Over [MCP](../glossary.md#mcp), `read_page` names the hazards of a page
with level and title, and `bundle_hazards` lists those of a bundle.
`read_page` also lists the embeds of a page and, with `resolved`, gives
its text with the embedded texts set in.
`bundle_maps` gives the maps and `find_concept` finds a concept by its
id. Each of these tools is there only while its extension is on.
