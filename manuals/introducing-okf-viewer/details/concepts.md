---
type: Guide
title: Concepts with a lasting id
description: How the OKF Structured Concept Profile gives a page a concept id with revision and language, and what the panel Concept of the OKF Viewer shows of it.
tags: [concepts, scp, translations, revisions, extensions]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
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

# The panel Concept

**Page details** shows the panel **Concept** first.

| Row | What it says |
| --- | --- |
| Concept id | the id of the page, and a click lists every page that carries it |
| Revision | the revision of the concept, which rises when its meaning changes |
| Language | the language of the page |
| Relations | such as Contains, Part of or Variant of, read in both directions |
| Also in | the same concept in another bundle, with its number of open comments |
| Translations | the same concept in other languages |

![The panel Concept of the page Descaling](../images/concept-panel.png)

A page whose concept has a higher revision elsewhere shows a notice above
its text, with a link to the newer page. `/concept/<id>` leads to the
page of a concept id.

When the admin switches the profile off, no page shows the panel.

Back to [part 6](../beyond-plain-okf.md).
