---
type: Reference
title: okf-react
description: The React components of a reading application, their words in two languages and the style sheet.
tags: [packages, reference, components, react]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-react` shows what the index gives: contents, text, search,
trust, graph and more. [Step 3](../step-3-read.md) builds a website from
it. A component takes data and asks no database.

# Modules

| Module | What it gives |
| --- | --- |
| `markdown` | `OkfMarkdown` renders the text of a page. |
| `reading-layout` | `ReadingLayout` is the page with contents, text and side column. |
| `navigation` | `Breadcrumbs` and `PageNeighbours` lead through a bundle. |
| `search-results` | `SearchHits` is the list of hits with their marks, `Paging` leads to the next ones. |
| `trust` | `ProvenancePanel` says where a page comes from. |
| `i18n` | The labels in English and German. |

# Every component

A bundle of its own describes them all: *UI components of the OKF Viewer*
in `manuals/okf-ui-components`. Read there which data a component needs and
how the style sheet is changed.
