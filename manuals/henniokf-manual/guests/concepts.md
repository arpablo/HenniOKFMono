---
type: Concept
title: Concepts with an id
description: What the viewer shows for a bundle that follows the OKF Structured Concept Profile, from the panel Concept to the maps.
tags: [manual, guests, concepts, profile, maps]
generated: { by: claude-code/2.1.341, at: "2026-12-10T12:30:00Z" }
---

# What a concept id is

Some bundles follow the **OKF Structured Concept Profile**. Its draft is
the bundle of the same name in the folder Knowledge. In such a bundle a
page can carry a **concept id**, a lasting name for its matter, together
with a revision and a language. The id stays the same when the page moves
to another folder or appears in another bundle. The examples in the
folder SCP Samples show it with two espresso machines that share many
pages, each in English and in German. A German page carries the id of its
English page, so the panel Concept lists the other language as its
translation.

# The panel Concept

Open **About the page**. Under **Details** the panel **Concept** stands
first. It shows:

| Row | What it says |
| --- | --- |
| Concept id | the id of the page. A click lists every page that carries it |
| Revision | the revision of the concept. It rises when its meaning changes |
| Language | the language of the page |
| Role | **Map** for a page that orders other pages |
| Contains, Part of, Variant of and others | the relations the bundle names for this page, read in both directions |
| Also in | the same concept in another bundle, with the number of open comments there |
| Translations | the same concept in other languages |

A page whose concept has a higher revision elsewhere shows a notice above
its text, with a link to the newer page.

# Comments on a concept

Comments on a page with a concept id stay with the page when it moves
within its bundle. They stay in the bundle where they were written. The
same concept in another bundle only shows how many there are, under
**Also in**.

# Maps

A **map** is a page that puts other pages of the bundle in an order of
its own, such as a reading path for the first cup of espresso. When a
bundle has maps, the bar on the left shows **Contents by** with
**Folders** and each map. Choose a map, and the table of contents, the
breadcrumb and **Previous** and **Next** follow it. Choose **Folders** to
go back. A link in the text of a page also leads back to the folders.

# The address of a concept

`/concept/<id>` leads to the page of a concept id. With several equal
pages, such as the same text in two bundles, it shows a list to choose
from.
