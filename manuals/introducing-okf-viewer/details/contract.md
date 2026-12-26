---
type: Guide
title: OKF as a contract
description: What a producer promises when it hands over an OKF bundle, what the OKF Viewer adds on its side, and the two ways a converted bundle reaches the library.
tags: [okf, contract, converters, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
---

# Two sides

A [producer](../glossary.md#producer) makes a bundle. A
[consumer](../glossary.md#consumer) reads it. Neither needs to know the
other, because both know OKF.

![Producers such as a table, an Obsidian vault or a tool of your own hand over an OKF bundle, and consumers such as the OKF Viewer read it](../images/infographic-contract.png)

| The producer brings | The viewer adds |
| --- | --- |
| Markdown pages with a type, a title and a description | a website with contents, breadcrumbs and a start page |
| links between the pages | the graph and the list of pages that link here |
| tags and types | the clouds and the filters of the search |
| who wrote and checked a page | the trust badge |
| a status and a successor | the notice on a deprecated page |

Search, comments, visibility and the access for AI agents come without any
work of the producer.

# What the viewer does with a mistake

A bundle that breaks a rule is still shown. The viewer lists each problem
as a [finding](../glossary.md#finding), so the author of a converter sees
what is missing. The command `npm run check-bundle -- <path>` shows the
same list before anybody else sees the bundle.

# Two ways into the library

| | Into a Git repository | As a web service |
| --- | --- | --- |
| Command | `publish` | `serve` |
| Runs | once for each update | all the time |
| The viewer must reach | the repository | the converter |
| Earlier states | stay as commits | are not kept |

A viewer on a server cannot reach a laptop at home, so a repository is the
simpler way there. On one computer or in one network the service saves the
extra step.

The admin adds either one in the settings under **Sources**. A new bundle
from a web service is visible to admins only, until an admin releases it.

# What makes a good converter

- It says when something changed, so that the viewer fetches only news.
- It keeps the address of a page, since links and comments depend on it.
- It names what it left out.
- It invents nothing. A page names an author only when the source knows
  one.

The bundle **Connect Your Knowledge Sources** in the same library shows how
to write a converter or a service of your own.

Back to [part 3](../okf-as-a-contract.md).
