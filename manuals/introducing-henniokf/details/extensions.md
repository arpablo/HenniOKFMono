---
type: Guide
title: Extensions and hazards
description: "What the four extensions of the OKF Viewer do, how the admin switches them, how a reader meets maps, plugins and hazards, and what an agent gets over MCP."
tags: [extensions, hazards, maps, skills, settings]
generated: { by: claude-code/2.1.345, at: "2026-12-11T09:30:00Z" }
---

# The four extensions

The OKF Viewer reads every OKF bundle. An extension is what it does
beyond that for pages of a certain type or with a certain key. The
[second article](../extensions.md) explains why they exist.

| Extension | Reads | What a reader sees |
| --- | --- | --- |
| Maps | pages of the type `OKF-Map` | "Contents by" in the bar of a bundle, with the folders and each map |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | the page "Plugins" under "Explore", a note on the page of a skill |
| Hazards | pages of the type `OKF-Hazard`, blocks `warning` in a text | a box in the colour of the level, on the page of the hazard and above every page it belongs to, and the tool "Hazards" of a bundle |
| Structured Concept Profile | the key `x-okf-scp` | the section "Concept" in the panel of a page, copies, translations and `/concept/<id>` |

# Switching an extension

Behind the gear, under **Extensions**, the [admin](../glossary.md#admin)
finds a card for each extension with its state and a button **Switch
off** or **Switch on**. Every extension is on until the admin switches
it off.

![The page Extensions with the four cards, each marked On](../images/ext-switches.png)

The viewer reads the bundles again after a switch, so the next page
shows the new state. No bundle changes. A page of an extension that is
off is an ordinary page with its type, and the findings of that
extension are not reported.

# Reading a hazard

A page with a [hazard](../glossary.md#hazard) shows it before its text,
the gravest level first. The title of the box leads to the page of the
hazard. The signal word comes from the level, in the language of the
interface.

![The procedure Descaling with the boxes CAUTION and NOTICE above its text](../images/ext-hazards-on-page.png)

The tool **Hazards** in the bar of a bundle lists every hazard with the
pages it belongs to.

# Following a map

When a bundle has a [map](../glossary.md#map), the bar on the left
offers **Contents by**. Choose the map, and the table of contents, the
breadcrumb and **Previous** and **Next** follow it. **Folders** leads
back.

![A page read along the map Your first espresso, with Contents by in the bar on the left](../images/ext-contents-by-map.png)

# For agents

Over [MCP](../glossary.md#mcp), `read_page` names the hazards of a page
with level and title, and `bundle_hazards` lists those of a bundle.
`bundle_maps` gives the maps and `find_concept` finds a concept by its
id. Each of these tools is there only while its extension is on.
