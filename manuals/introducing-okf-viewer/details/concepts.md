---
type: Guide
title: Concepts with a lasting id
description: How the OKF Structured Concept Profile gives a page a concept id with revision and language, and what the OKF Viewer shows of it in the page details.
tags: [concepts, scp, translations, revisions, extensions]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:30:00Z" }
---

# A name that survives a move

Move a page to another folder, and its address changes. Copy it into a
second manual, and two pages know nothing of each other. The OKF
Structured Concept Profile gives a page a
[concept id](../glossary.md#concept-id), a lasting name for its matter,
with a revision and a language. Its draft is the bundle "OKF Structured
Concept Profile" in the example library.

The examples in the folder SCP Samples show two espresso machines, Fina
S1 and Fina S2, that share many pages, each in English and in German.

# The concept in the page details

**Page details** spreads the concept over its three views.

| Row | View | What it says |
| --- | --- | --- |
| Translations | Overview | the same concept in other languages |
| Relations | Connections | such as Contains, Part of or Variant of, read in both directions |
| Also in | Connections | the same concept in another bundle, with its number of open comments |
| Concept id | Technical | the id of the page, and a click lists every page that carries it |
| Revision | Technical | the revision of the concept, which rises when its meaning changes |
| Language | Technical | the language of the page |

![The view Technical with the concept id, the revision and the language of the page Descaling](../images/concept-panel.png)

A page whose concept has a higher revision elsewhere shows a notice above
its text, with a link to the newer page. `/concept/<id>` leads to the
page of a concept id.

When the admin switches the profile off, no page shows these rows.

Back to [part 6](../beyond-plain-okf.md).
