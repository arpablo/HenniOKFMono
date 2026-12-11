---
type: Guide
title: Extensions
description: "What an extension of the OKF Viewer is, which five there are, how the admin switches them on and off, and what changes while one is off."
tags: [extensions, settings]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What an extension is

The OKF Viewer reads every OKF bundle. An
[extension](../glossary.md#extension) is what it does beyond that for
pages of a certain type or with a certain key. A bundle that uses an
extension stays a plain OKF bundle, and any other reader shows its pages
as ordinary pages.

| Extension | Reads | More |
| --- | --- | --- |
| Maps | pages of the type `OKF-Map` | [Maps](maps.md) |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | [Skills and plugins](skills-and-plugins.md) |
| Hazards | pages of the type `OKF-Hazard`, blocks `warning` in a text | [Hazards](hazards.md) |
| Embeds | links with the title `embed` that stand alone in their paragraph | [Embeds](embeds.md) |
| Structured Concept Profile | the key `x-okf-scp` | [The concept profile](concept-profile.md) |

# Switching an extension

Behind the gear, under **Extensions**, the [admin](../glossary.md#admin)
finds a card for each extension. It says what the extension does and
what it reads, shows its state and has a button **Switch off** or
**Switch on**. Every extension is on until the admin switches it off.

![The page Extensions with five cards for Maps, Skills and plugins, Hazards, Embeds and the Structured Concept Profile, each marked On with a button Switch off](../images/ext-switches.png)

The viewer reads the bundles again after a switch, so the next page
shows the new state. The switches apply to the whole instance.

# While an extension is off

No bundle changes, and no page disappears. A page of the extension is an
ordinary page with its type, and the findings of the extension are not
reported. Its tools for agents over [MCP](../glossary.md#mcp) are gone
as well. The detail page of each extension says what else changes.

# Findings of the extensions

Each extension checks its own rules. A map without a list of links or a
hazard without a level becomes a [finding](../glossary.md#finding) of
its bundle, like a broken link. The page stays readable.

![The findings of the bundle Faulty SCP, a sample that breaks the rules on purpose, with the counts of errors, warnings and infos and the codes as filters](../images/ext-findings.png)
