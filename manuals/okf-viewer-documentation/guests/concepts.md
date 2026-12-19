---
type: Guide
title: Concepts with an id
description: Pages with a lasting id, their revisions, languages and relations, and the panel Concept.
tags: [guests, concepts, scp, extensions]
generated: { by: claude-code/2.1.353, at: "2026-12-19T12:00:00Z" }
---

# A name that survives a move

Move a page to another folder, and its address changes. Copy it into a
second manual, and you have two pages that know nothing of each other.
Some bundles solve that with the **OKF Structured Concept Profile**. Its
draft is the bundle of the same name in this library.

In such a bundle a page can carry a **concept id**, a lasting name for
its matter, with a revision and a language. The id stays the same when
the page moves or appears in another bundle. The examples in the folder
SCP Samples show two espresso machines that share many pages, each in
English and in German.

# The panel Concept

Open **Page details**. Under **Details**, the panel **Concept** comes
first.

| Row | What it says |
| --- | --- |
| Concept id | the id of the page, and a click lists every page that carries it |
| Revision | the revision of the concept, which rises when its meaning changes |
| Language | the language of the page |
| Contains, Part of, Variant of and others | the relations the bundle names, read in both directions |
| Also in | the same concept in another bundle, with its number of open comments |
| Translations | the same concept in other languages |

![The panel Concept of a page](../images/concept-panel.png)

The relation **Has the hazard** names the [hazards](hazards.md) of a page,
and **Hazard of** on a hazard the pages it belongs to.

A page whose concept has a higher revision elsewhere shows a notice above
its text, with a link to the newer page.

# Comments on a concept

Comments on a page with a concept id stay with it when it moves within
its bundle. The same concept in another bundle only shows how many there
are, under **Also in**.

# The address of a concept

`/concept/<id>` leads to the page of a concept id. When several pages
carry it, you get a list to choose from.

# When the panel is missing

The admin can switch the profile off, as
[Extensions](../admins/extensions.md) explains. No page shows the panel
Concept then.
