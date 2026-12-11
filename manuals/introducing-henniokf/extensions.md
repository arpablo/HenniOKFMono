---
type: Article
title: "Four switches and a plain core"
description: "The second part of the series on the OKF Viewer. Why I split it into a core for plain OKF and four extensions an admin switches on and off, and what maps, skills, plugins and the new hazards look like."
tags: [okf, extensions, hazards, maps, skills, architecture]
generated: { by: claude-code/2.1.345, at: "2026-12-11T10:30:00Z" }
---

![A panel of brushed steel with four walnut toggle switches in a row, three up and one down](images/photo-switches.jpg)

This is the second part of a series on the OKF Viewer. The
[first part](article.md) introduced the viewer and asked who checked a
page. The [third part](structured-concept-profile.md) explains the OKF
Structured Concept Profile, a small extension that gives every page a
lasting name. This part sits between the two. It explains how the viewer
is built, as a plain core with extensions on top.

The short version is three layers. A core reads every bundle in the
[Open Knowledge Format](glossary.md#okf) and nothing more. Four
[extensions](glossary.md#extension) do something special with pages of
a certain type, and the admin switches each of them on or off. The
profile is one of those extensions and lives in a package of its own.

# What each feature needs

A viewer for plain OKF is a good start, but some bundles want more. A
manual may want a reading order beside its folders, a
[map](glossary.md#map). A team may want to keep the instructions for its
AI agents next to the pages people read. A product with safety messages
wants them easy to find, to link and to list. And a page may need a name
that survives a move, which is what the profile gives.

The tempting answer is one big profile that does all of it. Then a plain
OKF bundle could not have a map without adopting the whole profile, ids
and revisions included, just to get a table of contents in another
order.

Safety messages show a second problem. Written as small blocks inside
the text, they cannot be linked. An agent cannot ask which pages carry a
danger, and the same message stands again in every manual of a product
line.

So I asked a simpler question for each feature. What does it actually
need?

# Three layers

The answer became three layers, and each works without the next.

| Layer | What it does | Can be switched off |
| --- | --- | --- |
| The core | reads and checks every OKF bundle, navigation, search, graph, tags, trust, findings, accounts, comments, MCP, the look | no |
| Four extensions | maps, skills and plugins, hazards, the profile | yes, each on its own |
| The profile | identity, revision, language and relations, as one of the four | yes |

The core is the viewer from the first article. Everything in it follows
OKF and nothing else. A bundle that works there works in any other OKF
tool.

# A type is enough

The answer is small. OKF gives every page a field
`type`, free text that every reader must accept even when it does not
know the value. So the viewer recognises an extension by the type of
a page and by nothing else.

| Type | What the page is |
| --- | --- |
| `OKF-Map` | a reading order, a nested list of links |
| `OKF-Skill` | instructions for an AI agent |
| `OKF-Plugin` | a set of skills that belong together |
| `OKF-Hazard` | a safety message |

A map needs this and nothing more.

```yaml
---
type: OKF-Map
title: Your first espresso
description: The pages to read from unpacking the machine to the first cup.
---
```

The prefix `OKF-` is deliberate. A plain `Map` could be a page about a
map of a city, and the viewer would turn it into a navigation by
mistake. With the prefix an author has to mean it.

Without the profile, pages say how they belong together the way every
Markdown page does, with links. A plugin links its skills, a skill links
the pages it needs, and a page links its hazards. With the profile the
same can also be said with named relations, and the viewer takes both
together.

The type cloud of an espresso manual shows the result. Beside the
procedures and descriptions stand one map and fifteen hazards, all
ordinary types to any other reader.

![The type cloud of the Fina S1 manual with the profile. Procedure and OKF-Hazard are the largest words, OKF-Map stands among the smaller ones](images/ext-types.png)

# Four switches

The admin finds the extensions behind the gear, under **Extensions**.
Each extension has a card that says what it does and which type or key
it reads, and a button to switch it off or on. Every extension is on
until the admin switches it off.

![The page Extensions with four cards for Maps, Skills and plugins, Hazards and the Structured Concept Profile, each marked On with a button Switch off](images/ext-switches.png)

A switch changes no bundle. While an extension is off, its pages are
ordinary pages with an unknown type, and its findings are not reported.
The viewer reads the bundles again after a change, so the next page
shows the new state.

Each extension checks its own rules. A map without a list of links or a
hazard without a level becomes a [finding](glossary.md#finding),
like a broken link in the core. The bundle stays readable.

![The findings of the bundle Faulty SCP, a sample that breaks the rules on purpose. Counts of errors, warnings and infos and the codes as filters, among them hazard-level and map-cycle](images/ext-findings.png)

Why switches at all? Because not every instance needs every extension.
A team that keeps plain documentation has no use for a panel of concept
ids. An instance for a product with safety messages wants the hazards
but maybe no plugins for agents. The extensions are built into the
viewer. Nothing is loaded at run time, and a switch only decides what
the viewer does with what it already reads.

# Maps beside the folders

The folders of a bundle are one way to read it. A map is another. The
espresso manual has one called "Your first espresso", a path from
unpacking the machine to the first cup.

![The map Your first espresso with the type OKF-Map and a nested list of links to the pages in reading order](images/ext-map-page.png)

Any OKF reader shows this page as a list of working links. The OKF
Viewer does more. When a bundle has maps, the bar on the left offers
**Contents by**, with the folders and each map. Choose the map, and the
table of contents, the breadcrumb and the way to the next page follow
it.

![The page First use read along the map. The bar on the left shows Contents by with the map chosen, and the table of contents follows the reading path](images/ext-contents-by-map.png)

A map entry that leads nowhere, or maps that lead into each other in a
circle, become findings as well. The page stays readable.

# Skills and plugins for agents

Coding agents such as Claude Code and Codex learn new tasks from
**skills**. A skill is a short text in Markdown with a name and a
description. The description tells the agent when the skill applies, and
the text tells it how to do the work. A **plugin** puts several skills
that belong together into one package, so that a team installs them in
one step.

Skills usually live in a folder of a code repository, or in a plugin
someone downloads. Nobody reviews them the way a manual gets reviewed,
and the people who follow the same procedure by hand never see them.
Written as pages of an OKF bundle, they get what every page has.

- People find them in the viewer and its search, next to the manual they belong to.
- A reviewer comments on them, and the trust badge shows who checked them and when.
- Git keeps their history, and a change goes through the same review as any page.
- A skill links the pages it needs, so the agent works from the same knowledge as people do.

In a bundle a skill is a page of the type `OKF-Skill`, such as one that
checks a bundle against OKF. A plugin is a page of the type `OKF-Plugin`
that links its skills.

![The skill Check a bundle against OKF with the type OKF-Skill and the note that it is offered in a plugin for Claude Code and Codex](images/ext-skill-page.png)

The viewer collects the skills of every bundle and offers them as
plugins for Claude Code and Codex, with a marketplace file and a zip
file. The page **Plugins** under **Explore** says how to install them
and lists every plugin with its skills.

![The page Plugins with the commands for Claude Code and Codex and two plugins of the bundle Review skills for OKF bundles with their skills](images/ext-plugins.png)

A team that improves a skill changes a page, gets it reviewed, and every
agent that installs the plugin again works by the new version.

# Hazards

The third extension turns safety messages into pages. A **hazard** is a safety message as a page
of its own, of the type `OKF-Hazard`. Its block `x-okf-hazard` names the
level, and may name a safety sign and a symbol.

```yaml
---
type: OKF-Hazard
title: Danger to life from electric shock
description: Damaged cables and water on live parts can cause a fatal electric shock.
x-okf-hazard:
  level: danger
  sign: ../../images/safety-alert.svg
  symbol: ../../images/symbol-electricity.svg
  standard: iso_7010
---
```

The four levels are those of ANSI Z535 and ISO 3864, from danger down to
notice. The author does not write the signal word. The viewer sets it
from the level, in the language of the reader. The page itself is a box
in the colour of its level, with the pages it belongs to below.

![The hazard Danger to life from electric shock as a red box with the signal word DANGER, the warning sign and the electricity symbol, and below it the pages it applies to](images/ext-hazard-page.png)

A page that has a hazard shows it before its text, the gravest first.
The procedure Descaling has two, a caution for the acid and a notice for
the wrong descaler. Nobody can read the steps without passing them.

![The procedure Descaling with two boxes above its text, CAUTION Irritation from descaler and NOTICE Damage from the wrong descaler](images/ext-hazards-on-page.png)

The German manual is a parallel bundle. The boxes are the same, and the
signal words come out as VORSICHT and HINWEIS without anyone writing
them.

![The German page Entkalken with the boxes VORSICHT and HINWEIS above its text, the interface in German](images/ext-hazards-german.png)

The bar of a bundle has a tool **Hazards**. It lists every safety
message of the bundle, the gravest first, each with the pages it
belongs to. Where another manual shares the hazard, those pages appear
too.

![The hazards of the Fina S1 manual, from DANGER to NOTICE, each with its description and the pages it applies to, some of them in the Fina S2 manual](images/ext-hazards-list.png)

How does a page get its hazard? In any bundle by a link. A page that
links a hazard of its bundle has it. With the profile there is also the
relation `has-hazard`, and its target may be a concept id in another
bundle. A manufacturer can keep its safety messages in one bundle and
name them from every manual.

## Warnings inside the text

A hazard of its own fits a danger that concerns many pages. A note that
belongs to one place of one page can stay in the text, as a fenced block
with the language `warning`. The plain espresso manual, the one without
the profile, writes them like that.

![The block warning on the page Frothing milk as the viewer shows it, an orange box with the signal word WARNING, the symbol for hot surfaces and the message](images/ext-warning-block.png)

Such a block is no page. It cannot be linked and no relation reaches it.
A reader that does not know it shows a code block, and that is exactly
what the OKF Viewer shows when the admin switches the hazards off.

![The same block with the extension switched off, a dark code block with the keys level, signal, title, sign, symbol and standard and the message below](images/ext-warning-block-off.png)

With the extension off, the boxes above a procedure disappear as well,
and the page reads as a plain OKF page.

![The procedure Descaling with the hazards switched off. No box stands above the text, which begins with the limescale crystal on the display](images/ext-hazards-off-page.png)

## What an agent gets

Over MCP the tool `read_page` names the hazards of a page with level and
title, and the tool `bundle_hazards` lists those of a bundle. An agent
that guides someone through descaling learns about the acid before the
first step, not somewhere in the middle of the text.

# The profile as a package

The OKF Structured Concept Profile keeps four things, identity,
revision, language and relations. Maps, skills and plugins are not part
of it, because their type is enough. The profile adds one relation for
the hazards, `has-hazard`, with its inverse `hazard-of`. In the panel
**About the page** a concept lists its hazards beside its variant, its
copies and its translation.

![The panel About the page of the procedure Descaling. The section Concept shows the concept id, revision 2, the language, two hazards, a variant in the Fina S2 manual, a copy and a German translation](images/ext-concept-panel.png)

In the code the profile is a package of its own. The reading core knows
nothing of it. It takes readers of extensions as an option and keeps
what each of them found. So the core stays plain OKF, as the first
article promised.

# What I learned

**Ask what a feature needs.** A map needs a type and a list of links. It
never needs an id. Asking that question for each feature kept the
extensions apart.

**Use what the standard already has.** OKF has a free field `type` and
asks every reader to accept an unknown value. That one rule carries all
four extensions, without a single new key for maps, skills or plugins.

**Make a safety message a page.** As a block it was text. As a page it
can be linked, translated, reviewed, commented on and listed, and an
agent can ask for it.

**A switch is a promise.** Every extension had to answer what happens
when it is off. That forced each of them to degrade to plain OKF, which
is the best test of whether it really stands on top of the standard.

# What is open

A hazard can stand before the text or inside it, but not yet at one
step of a procedure while living on its own page. The names with the
prefix `OKF-` are a convention of this viewer, not part of OKF, and
another tool would have to adopt them. The switches apply to the whole
instance, not to one folder or one bundle. Extensions are built into the
viewer, so a new one needs a new release.

# Try it

The detail page [Extensions and hazards](details/extensions.md) sums up
how you use them. The bundle *Extension types of the OKF Viewer* in the same repository
describes maps, skills and plugins and hazards in detail. The espresso
manuals in the folder SCP Samples use all four extensions, and the plain
manual in OKF Samples shows the warnings inside the text. The
[third part](structured-concept-profile.md) of this series goes deeper
into the profile.
