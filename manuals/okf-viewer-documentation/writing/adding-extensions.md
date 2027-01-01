---
type: Guide
title: Adding maps, hazards and embeds
description: Maps, hazards, embeds, definitions, rules, skills, plugins and the OKF Structured Concept Profile, with the few lines each needs in a bundle.
tags: [extensions, maps, hazards, embeds, vocabulary, rules, skills, profile]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

# A few lines more

Plain OKF already gives you a lot. A few extra lines in your files unlock
reading paths, safety messages, shared text, plugins and lasting ids.

# Extensions in short

The viewer shows every OKF bundle. **Extensions** do more for pages of a
certain type or with a certain key. Your bundle stays plain OKF. Another
reader shows such a page as any other page and an embed as the link it
is. An admin can [switch each extension off](../running/extensions.md).

| Extension | You write | Readers get |
| --- | --- | --- |
| Maps | a page of the type `OKF-Map` | another table of contents, opened from its card on the start page of the bundle, and the whole map as [one text](../reading/maps.md#a-map-as-one-text) or [e-book](../reading/maps.md#a-map-as-an-e-book) |
| Hazards | a page of the type `OKF-Hazard`, or a block `warning` in a text | a safety box on every page the hazard belongs to, and a list of the bundle's hazards |
| Embeds | a link with the title `embed`, alone in its paragraph | the text of the linked page in its place |
| Vocabulary of types and tags | a page of the type `OKF-Typedef` or `OKF-Tagdef` | what a type or a tag means, above its pages, and one list for all its names |
| Rules of a bundle | a page of the type `OKF-Rule` | nothing new, but you see on the page **Findings** which pages lack something |
| Skills and plugins | pages of the types `OKF-Skill` and `OKF-Plugin` | plugins for Claude Code and Codex, ready to install |
| Structured Concept Profile | the key `x-okf-scp` | copies, translations, relations and newer revisions in Page details |

The bundle **Extension types of the OKF Viewer** specifies the types and
the embed. The bundle **OKF Structured Concept Profile** specifies the
profile. These pages describe each extension for readers:
[Maps](../reading/maps.md), [Hazards](../reading/hazards.md),
[Embeds](../reading/embeds.md), [Installing a plugin](../agents/installing-plugins.md)
and [Concepts with an id](../reading/concepts.md).

# A map

A map is a second order of your pages, such as a reading path for
beginners beside the folder structure. Its body is a nested list of
links. A longer map can have several lists, each under a heading that the
contents show as a group.

```markdown
---
type: OKF-Map
title: Your first espresso
description: The pages a new owner needs, in the order they need them.
---

# Your first espresso

* [Unpacking](setup/unpacking.md)
* [Filling the tank](operation/filling.md)
  * [Water hardness](operation/water-hardness.md)
```

Readers can download the map as an e-book. The first picture in the text of the
map becomes its cover. Without one, the book takes the picture of the bundle.
Each entry of the first level becomes a chapter.

# A hazard

A hazard is a safety message with a level: `danger`, `warning`,
`caution` or `notice`. As a page of its own it can belong to many pages.

```yaml
---
type: OKF-Hazard
title: Risk of scalding from steam
description: Hot milk sprays out if the wand leaves the milk while steam runs.
x-okf-hazard:
  level: warning
---
```

A page names its hazard with a link in its text, or with the relation
`has-hazard` of the profile. The box then stands above the text. To place
it at one step instead, [embed](#an-embed) the hazard there. The box moves
to that place and is not repeated above, also when the page has the
relation. For a message used only once, a fenced block
with the info string `warning` in the text is enough. The admin chooses
how the boxes look, subtle or after ISO 3864 or ANSI Z535.6
([A layout of your own](../running/own-layout.md)).

# An embed

An embed writes a text once and shows it in many places, such as a
safety note in every step that needs it.

```markdown
[Hot surface](../safety/hazards/hot-surface.md "embed")
```

The link stands alone in its paragraph. It may name a section with an
anchor. Embeds reach pages of the same bundle, at most three levels
deep. Readers switch between **Resolved**, the text set in, and
**Source**, the link as written.

# A definition

A definition says what a type or a tag means and which other names it has.

```yaml
---
type: OKF-Typedef
title: Procedure
description: A sequence of steps that leads to a defined result.
x-okf-aliases: [Playbook, Runbook]
---
```

The title is the name of the type. For a tag, write `OKF-Tagdef`. The text
below may say when to use the name and when to use another one. A definition
counts in its bundle, and in the whole library once an admin makes the bundle
[the shared vocabulary](../running/vocabulary.md).

# A rule

A rule says what the pages of your bundle need, and the viewer checks it.

```yaml
---
type: OKF-Rule
title: Recipe without a source
description: Every recipe names at least one source.
x-okf-rule:
  severity: warning
  for:
    type: Recipe
  require:
    - field: sources
---
```

The title is the name of the finding, the description its text.
[Rules of your own](findings.md#rules-of-your-own) says where the result stands and
where more examples are.

# Skills and plugins

A skill is a page of instructions for an agent, of the type `OKF-Skill`.
A bundle with skills gives a plugin named after the bundle. A page of the
type `OKF-Plugin` that links skills gives a plugin of its own. The
viewer builds the plugins from the bundle, with no build step on your
side, and offers them once an admin approved them
([Approving plugins](../running/approving-plugins.md)).

# Concepts with an id

The **OKF Structured Concept Profile** gives a page a lasting identity:
a concept id (a URN), a revision and a language. Declare it in the
root `index.md` and give pages their ids.

```yaml
x-okf-scp:
  profile: "0.2"
  lang: en
```

**Page details** then shows where the same concept stands in other
bundles, its translations, its relations such as `variant-of` or
`part-of`, and a notice when a higher revision exists elsewhere. Comments
stay with a page when it moves within its bundle. This pays off when you
publish variants of one manual, or the same bundle in several languages.
