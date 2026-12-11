---
type: Article
title: "Five switches and a plain core"
description: "The second part of the series on the OKF Viewer. What an extension is, how an admin switches it on and off, and which problem each of the five extensions solves, from maps and skills to hazards, embeds and the concept profile."
tags: [okf, extensions, hazards, maps, skills, embeds]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

![A panel of brushed steel with five walnut toggle switches in a row, four up and one down](images/photo-switches.jpg)

This is the second part of a series on the OKF Viewer. The
[first part](article.md) introduced the viewer and asked who checked a
page. The [third part](structured-concept-profile.md) explains the OKF
Structured Concept Profile, a small extension that gives every page a
lasting name. This part explains the extensions of the viewer, one by
one, and the problem each of them solves.

# What an extension is

The core of the OKF Viewer reads every bundle in the
[Open Knowledge Format](glossary.md#okf) and nothing more. Navigation,
search, the graph, trust, comments and the access for agents all work
on plain OKF. A bundle that works there works in any other OKF tool.

An [extension](glossary.md#extension) does something more for pages of
a certain kind. It recognises them by their `type`, a field every OKF
page has, or by a key of the front matter. OKF asks every reader to
accept a type it does not know. So a bundle that uses an extension stays
a plain OKF bundle, and any other reader shows its pages as ordinary
pages.

| Extension | Recognises | Solves |
| --- | --- | --- |
| Maps | the type `OKF-Map` | one bundle, several reading orders |
| Skills and plugins | the types `OKF-Skill` and `OKF-Plugin` | instructions for agents nobody reviews |
| Hazards | the type `OKF-Hazard` | safety messages lost in the text |
| Embeds | a link with the title `embed` | the same text copied into many pages |
| Concept profile | the key `x-okf-scp` | a page that loses its name when it moves |

The prefix `OKF-` is deliberate. A plain `Map` could be a page about a
city map, and the viewer would turn it into a navigation by mistake.

# Switching them on and off

The admin finds the extensions behind the gear, under **Extensions**.
Each has a card that says what it does and what it reads, and a button
to switch it off or on. Every extension is on until the admin switches
it off.

![The page Extensions with five cards for Maps, Skills and plugins, Hazards, Embeds and the Structured Concept Profile, each marked On with a button Switch off](images/ext-switches.png)

A switch changes no bundle. While an extension is off, its pages are
ordinary pages, its findings are not reported, and its tools for agents
are gone. The next page shows the new state.

Not every instance needs every extension. A team with plain
documentation has no use for concept ids. A manufacturer wants the
hazards but maybe no plugins for agents. The switches let each instance
keep what it needs. More in [Extensions](details/extensions.md).

# Maps

**The problem.** Folders give a bundle exactly one order. A manual is
sorted by subject, safety, setting up, operation and care. Someone who
unpacks the machine wants another order, from the box to the first cup,
and that path crosses every folder.

**The extension.** A map is a page of the type `OKF-Map` with a nested
list of links in the order to read them. When a bundle has maps, the bar
on the left offers **Contents by**. Choose a map, and the table of
contents, the breadcrumb and the way to the next page follow it. A
bundle may have several maps.

![The page First use read along the map Your first espresso. The bar on the left shows Contents by with the map chosen, and the table of contents follows the reading path](images/ext-contents-by-map.png)

Any other OKF reader shows the map as a page of working links. More in
[Maps](details/maps.md).

# Skills and plugins

**The problem.** Coding agents such as Claude Code and Codex learn new
tasks from skills. A skill is a short text in Markdown with a
description of when it applies and instructions for the work. A plugin
puts several skills into one package. Skills usually live in a folder of
a code repository. Nobody reviews them the way a manual gets reviewed,
and the people who do the same work by hand never see them.

**The extension.** In a bundle a skill is a page of the type
`OKF-Skill`, and a plugin a page of the type `OKF-Plugin` that links its
skills. As pages of a bundle they get what every page has.

- People find them in the viewer and its search, next to the manual they belong to.
- A reviewer comments on them, and the trust badge shows who checked them and when.
- Git keeps their history, and a change goes through the same review as any page.
- A skill links the pages it needs, so the agent works from the same knowledge as people do.

The viewer builds plugins for Claude Code and Codex from them. The page
**Plugins** under **Explore** shows how to install them and lists each
plugin with its skills.

![The page Plugins with the commands for Claude Code and Codex and the plugins of the bundle Review skills for OKF bundles with their skills](images/ext-plugins.png)

A team that improves a skill changes a page, gets it reviewed, and every
agent works by the new version after its next update. More in
[Skills and plugins](details/skills-and-plugins.md).

# Hazards

**The problem.** A manual for a machine has safety messages. Written as
a paragraph inside the text, a message cannot be linked or listed. An
agent cannot ask which pages carry a danger. The same message stands
again in every manual of a product line, and each copy can drift from
the others.

**The extension.** A hazard is a safety message as a page of its own,
of the type `OKF-Hazard`. Its block `x-okf-hazard` names the level,
danger, warning, caution or notice, and may name a safety sign and a
symbol. The viewer sets the signal word from the level, in the language
of the reader. A page that links a hazard shows its box, so nobody reads
the steps of the procedure Descaling without passing the acid.

![The procedure Descaling with the boxes CAUTION Irritation from descaler and NOTICE Damage from the wrong descaler after its first paragraph](images/ext-hazards-on-page.png)

The tool **Hazards** in the bar of a bundle lists every safety message,
the gravest first, with the pages it belongs to. A style variant decides
how the boxes look, subtle or after ISO 3864 or ANSI Z535.6, and whether
they fold. Over MCP an agent gets the hazards of a page with level and
title before it reads the steps.

![The hazards of the Fina S1 manual, from DANGER to NOTICE, each with its description and the pages it applies to](images/ext-hazards-list.png)

More in [Hazards](details/hazards.md).

# Embeds

**The problem.** A hazard on a page of its own still has to reach the
step it warns about. The same goes for any text that several pages
need, such as a table of amounts. Copied into each page, it gets
corrected in one place and stays wrong in the others.

**The extension.** An embed is an ordinary link whose title is `embed`
and which stands alone in its paragraph.

```markdown
[Risk of scalding from steam](../safety/hazards/risk-of-scalding-from-steam.md "embed")
```

The viewer sets the text of the linked page in place of the link, a
hazard as its box and any other text in a frame that names its page.
The page Frothing milk takes in its warning right where the steam comes
into play.

![The procedure Frothing milk in the state Resolved. After the list What you need stands the box WARNING Risk of scalding from steam](images/ext-embed-resolved.png)

The switch **Embeds** below the title shows the page as written, with
the plain link. The text exists once. A correction shows on every page
that embeds it, and any other OKF reader shows the link. More in
[Embeds](details/embeds.md).

# The concept profile

**The problem.** In OKF a page has one name, its path. A comment hangs
on that path. Move the page into another folder, and the comment loses
its place. Copies of a page in two manuals and its translations know
nothing of each other.

**The extension.** The OKF Structured Concept Profile gives a page a
concept id that stays when the page moves, a revision, a language and
named relations, all in one block `x-okf-scp`. The panel **About the
page** then shows the copies, the translations and a newer revision
elsewhere. The relation `has-hazard` lets a manual name the safety
messages of another bundle.

![The panel About the page of the procedure Descaling. The section Concept shows the concept id, the revision, the language, two hazards, a variant in the Fina S2 manual, a copy and a German translation](images/ext-concept-panel.png)

More in [The concept profile](details/concept-profile.md). The
[third part](structured-concept-profile.md) of this series tells the
whole story.

# What I learned

**Ask what a feature needs.** A map needs a type and a list of links. It
never needs an id. Asking that question for each feature kept the
extensions apart.

**Use what the standard already has.** OKF has a free field `type` and
the title of a link. Those two carry maps, skills, plugins, hazards and
embeds, without a single new key.

**A switch is a promise.** Every extension had to answer what happens
when it is off. That forced each of them to fall back to plain OKF,
which is the best test of whether it really stands on top of the
standard.

# What is open

An embed takes in only pages of its own bundle, so a hazard kept in
another bundle reaches a page through a relation but not one of its
steps. The names with the prefix `OKF-` are a convention of this viewer,
not part of OKF, and another tool would have to adopt them. The switches
apply to the whole instance, not to one folder or one bundle. Extensions
are built into the viewer, so a new one needs a new release.

# Try it

The bundle *Extension types of the OKF Viewer* in the same repository
describes maps, skills and plugins, hazards and embeds in detail. The
espresso manuals in the folder SCP Samples use all five extensions, and
the plain manual in OKF Samples has the same content without them.
