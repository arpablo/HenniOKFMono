---
type: Guide
title: The concept profile
description: "What the OKF Viewer shows for a bundle that follows the OKF Structured Concept Profile, from the panel Concept to copies, translations and the address of a concept id."
tags: [extensions, profile, identity]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What the profile adds

The [OKF Structured Concept Profile](../glossary.md#okf-structured-concept-profile)
gives a page a [concept id](../glossary.md#concept-id) that stays when
the page moves, a [revision](../glossary.md#revision), a language and
[relations](../glossary.md#relation) to other concepts. It all stands in
one block `x-okf-scp` of the front matter. The
[third article](../structured-concept-profile.md) explains why.

# The panel Concept

The panel **About the page** shows the concept id, the revision and the
language of a page. Below them stand its relations, such as its
hazards and its variant, its copies in other bundles with their open
comments, and its translations.

![The panel About the page of the procedure Descaling. The section Concept shows the concept id, the revision, the language, two hazards, a variant in the Fina S2 manual, a copy and a German translation](../images/ext-concept-panel.png)

# Copies, translations and revisions

The address `/concept/<id>` leads to a concept wherever it lives. When a
copy or a translation elsewhere has a newer revision, the page says so.
Comments on a page with a concept id hang on that id, so they stay when
the page moves within its bundle.

# For agents

Over [MCP](../glossary.md#mcp), `read_page` names the id, revision,
language and relations of a page, and `find_concept` finds every page
of a concept id.

# While it is off

No page shows the panel Concept, an address `/concept/<id>` answers
"not found", and the tool `find_concept` is gone. Comments and ratings
stay on their pages.
