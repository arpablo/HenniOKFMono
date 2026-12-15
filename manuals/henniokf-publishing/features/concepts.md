---
type: Guide
title: Concepts with an id
description: "The OKF Structured Concept Profile in the viewer: the panel Concept, copies, translations, relations, revisions and the address of a concept."
tags: [publishing, features, profile, concepts, translations]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What the profile is for

Plain OKF knows a page by its path. When a publisher keeps variants of
one manual, translations, or the same text in several bundles, the path
is not enough to say "this is the same thing". The **OKF Structured
Concept Profile** gives a page a lasting identity: a **concept id**, a
**revision** and a **language**, and **relations** to other concepts.
The viewer reads all of it and shows readers how pages belong together.

# Declaring the profile

The cover `index.md` declares the profile and the default language of
the bundle.

```yaml
x-okf-scp:
  profile: "0.2"
  lang: en
```

A page then carries its id, and where needed its revision, language and
relations.

```yaml
x-okf-scp:
  id: urn:uuid:36a3a3d5-0f1b-4c53-9d5e-6f0f8f2b7a11
  revision: 2
  relations:
    variant-of: [urn:uuid:5b1e2c7a-9d44-4f0e-8a61-3c2d7e9f1b20]
    has-hazard: [../safety/hazards/risk-of-scalding-from-steam.md]
```

- The id is a URN of any namespace and never changes.
- The revision rises when the meaning of the concept changes.
- A translation keeps the id and has another language.
- The relations are `contains` and `part-of`, `supersedes` and
  `superseded-by`, `variant-of` and `has-variant`, `requires` and
  `required-by`, `see-also`, and `has-hazard` and `hazard-of`. A target
  is a path or a concept id, also in another bundle.

The bundle **OKF Structured Concept Profile** is the full draft, and the
bundles in the folder SCP Samples show it with two espresso machines in
English and German.

# What readers see

In **Page details**, the panel **Concept** stands first.

| Row | What it says |
| --- | --- |
| Concept id | the id. A click lists every page that carries it |
| Revision | the revision of the concept |
| Language | the language of the page |
| Contains, Part of, Variant of and others | the relations, read in both directions |
| Also in | the same concept in another bundle, with the number of open comments there |
| Translations | the same concept in other languages |

![The panel Concept of a page](../images/concept-panel.png)

A page whose concept has a higher revision elsewhere shows a notice
above its text with a link to the newer page. The address
`/concept/<id>` leads to the page of a concept id, or to a list when
several pages carry it.

# Comments on concepts

Comments on a page with a concept id stay with the page when it moves
within its bundle. They stay in the bundle where they were written. The
same concept in another bundle shows how many there are under **Also
in**. Each field of the panel Concept is a place for a comment, such as
"this translation is outdated".

# Findings of the profile

The profile has findings of its own, with codes that begin with `scp-`.
They are reported only in a bundle whose cover declares the profile and
never decide conformance with OKF. Some need more than one bundle, such
as `scp-translation-outdated` for a translation of a lower revision, or
`scp-revision-diverged` for the same id, language and revision with
different texts.

# For agents and switching off

`find_concept` of the MCP server finds every page of a concept id, the
highest revision first, and `read_page` gives the concept with copies,
translations and relations. Under the gear, then **Extensions**, the
profile can be switched off. Then no page shows the panel Concept, and
`/concept/<id>` answers "not found".
