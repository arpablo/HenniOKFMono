---
type: Guide
title: Extensions
description: Switching on and off what the viewer does beyond plain OKF, such as maps, skills as plugins, hazards, embeds and the OKF Structured Concept Profile.
tags: [admins, extensions, maps, hazards, embeds, plugins, scp]
generated: { by: claude-code/2.1, at: "2026-12-27T15:50:00Z" }
---

# Plain OKF, plus five switches

Out of the box the viewer reads plain OKF. Five extensions add more,
such as reading paths, safety messages and plugins. You decide which of
them your library uses.

# What an extension is

The viewer reads every OKF bundle. An extension is something it does
beyond that for pages of a certain type or with a certain key.

| Extension | Reads | What the viewer does with it |
| --- | --- | --- |
| Maps | pages of the type `OKF-Map` | offers the map as a table of contents, opened from its card on the start page of the bundle |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | offers them as plugins for Claude Code and Codex, and over MCP |
| Hazards | pages of the type `OKF-Hazard` and blocks `warning` in a text | shows a safety message as a box, on its page and on every page it belongs to |
| Embeds | links with the title `embed` that stand alone in their paragraph | sets the text of the linked page in the place of the link |
| Structured Concept Profile | the key `x-okf-scp` | shows the panel "Concept" with copies, translations and newer revisions |

[Maps](../guests/maps.md), [Hazards](../guests/hazards.md),
[Embedded texts](../guests/embeds.md),
[Concepts with an id](../guests/concepts.md) and
[Skills as plugins](../agents/plugins.md) describe what readers and agents
see of them.

# Switching an extension

The gear, then **Viewer Configuration**, lists the five in its section
**Extensions**, below the switches for
[guests](who-sees-what.md#what-guests-may). The toggle of an extension
switches it off or on. The button **?** beside a name explains it and says
what it reads, and a click on the title of a section folds it. Every extension is on until
you switch it off, unless the setting `OKF_EXTENSIONS` of the installation
names those that start on. Once you switch one here, your choice counts
and the setting no longer does.

![The page Viewer Configuration with the switches for guests and the extensions](../images/extensions.png)

The viewer reads the bundles again with the next page anyone opens. With
many bundles that page takes a moment.

# What changes while an extension is off

No bundle is changed, and no page disappears. A page of the extension is
shown as an ordinary concept with its type, and the findings of the
extension are not reported.

* **Maps off.** A bundle offers only its folders as contents. The tool
  `bundle_maps` of MCP is gone.
* **Skills and plugins off.** The menu has no entry "Plugins", and the
  page and the downloads of the plugins answer "not found". An agent that
  installed a plugin keeps it but gets no update. MCP offers no skills
  of the bundles.
* **Hazards off.** A hazard is an ordinary page, no page shows the box of
  a hazard, and a block `warning` is a code block. The tool
  `bundle_hazards` of MCP is gone.
* **Embeds off.** An embed is the link it is written as, no page has the
  switch "Embeds", and `read_page` of MCP gives neither `embeds` nor
  `resolved`.
* **Structured Concept Profile off.** No page shows the panel "Concept",
  an address `/concept/<id>` answers "not found", and the tool
  `find_concept` of MCP is gone. Comments and ratings stay on their pages.

Switching an extension on again brings all of it back.
