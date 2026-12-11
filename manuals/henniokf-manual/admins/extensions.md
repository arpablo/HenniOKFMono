---
type: Guide
title: Extensions
description: Switching on and off what the viewer does beyond plain OKF, such as maps, skills as plugins, hazards and the OKF Structured Concept Profile.
tags: [manual, admins, extensions]
generated: { by: claude-code/2.1.345, at: "2026-12-11T09:30:00Z" }
---

# What an extension is

The viewer reads every OKF bundle. An extension is something it does
beyond that for pages of a certain type or with a certain key.

| Extension | Reads | What the viewer does with it |
| --- | --- | --- |
| Maps | pages of the type `OKF-Map` | offers the map as a table of contents under "Contents by" |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | offers them as plugins for Claude Code and Codex |
| Hazards | pages of the type `OKF-Hazard` and blocks `warning` in a text | shows a safety message as a box, on its page and on every page it belongs to |
| Structured Concept Profile | the key `x-okf-scp` | shows the panel "Concept" with copies, translations and newer revisions |

[Concepts with an id](../guests/concepts.md) and
[Skills as plugins](../llms/plugins.md) describe what readers and agents
see of them.

# Switching an extension

![The page Extensions with the four cards Maps, Skills and plugins, Hazards and Structured Concept Profile, each marked On](../images/extensions.png)

The gear, then **Extensions**, lists the four with their state. The
button of an extension switches it off or on. Every extension is on until
you switch it off.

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
  installed a plugin keeps it but gets no update.
* **Hazards off.** A hazard is an ordinary page, no page shows the box of
  a hazard, and a block `warning` is a code block. The tool
  `bundle_hazards` of MCP is gone.
* **Structured Concept Profile off.** No page shows the panel "Concept",
  an address `/concept/<id>` answers "not found", and the tool
  `find_concept` of MCP is gone. Comments and ratings stay on their pages.

Switching an extension on again brings all of it back.
