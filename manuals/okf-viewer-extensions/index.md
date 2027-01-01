---
okf_version: "0.3"
title: Extension types of the OKF Viewer
description: "The types of concepts the OKF Viewer treats in a special way: a map, a skill, a plugin, a hazard, the definitions of types and tags, and a rule. The type of a page alone makes it one, so every bundle in the Open Knowledge Format can use them, with or without a profile."
license: Apache-2.0
x-okf-scp:
  profile: "0.2"
  lang: en
---

# Extension types of the OKF Viewer

![A walnut base with steel attachments plugged into it: a map pin, a warning triangle, a gear and a puzzle piece lifted above its socket](images/photo-attachments.jpg)

The [Open Knowledge Format](https://okf.md) leaves the `type` of a concept
free. The OKF Viewer knows seven types by their name and does more with a
page of such a type than show it.

| Type | What the page is | What the viewer does |
| --- | --- | --- |
| `OKF-Map` | a structure of the content of a bundle | offers it as a navigation beside the folders |
| `OKF-Skill` | instructions for an agent | offers it in a plugin for Claude Code and Codex |
| `OKF-Plugin` | a set of skills | offers it as a plugin of its own |
| `OKF-Hazard` | a safety message | shows it as a box, on its page and on every page it belongs to |
| `OKF-Typedef` | the meaning of a type | shows it above the pages of the type, and takes its other names for the type |
| `OKF-Tagdef` | the meaning of a tag | does the same for the tag |
| `OKF-Rule` | what the concepts of a bundle need | checks it and lists what is missing among the findings |

The viewer also knows one kind of link. An **embed** is a link with the
title `embed` that stands alone in its paragraph. The viewer sets the
text of the concept it leads to in its place.

And it knows one key of a whole bundle, `x-okf-viewer-layout`, by which the
bundle names the layout it wants to be shown in.

The types, the embed and the key are a convention of the viewer. They are no part of OKF and no
part of the OKF Structured Concept Profile. A reader that does not know
them shows such a page as any other, and an embed as the link it is.

The key words MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are to be read
as in RFC 2119.

# Pages

* [Overview](overview.md) - How a type is recognised, what it needs and how it goes together with the OKF Structured Concept Profile.
* [Maps](maps.md) - A concept of the type OKF-Map holds the structure of the content of a bundle as a nested list of links.
* [Hazards](hazards.md) - A concept of the type OKF-Hazard is a safety message with a level, joined with the concepts it belongs to.
* [Definitions of types and tags](vocabulary.md) - A concept of the type OKF-Typedef says what a type means, one of the type OKF-Tagdef what a tag means.
* [Rules of a bundle](rules.md) - A concept of the type OKF-Rule says what the concepts of its bundle need, such as a source on every recipe.
* [Embeds](embeds.md) - An embed is a link with the title embed that stands alone in its paragraph and takes in the text of the concept it leads to.
* [Layout of a bundle](layout.md) - A bundle names the layout it wants to be shown in with the key x-okf-viewer-layout in its root index.md.
* [Skills and plugins](skills-and-plugins.md) - A concept of the type OKF-Skill holds instructions for an agent, and a concept of the type OKF-Plugin links the skills that belong together.
