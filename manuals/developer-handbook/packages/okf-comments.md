---
type: Reference
title: okf-comments
description: Comments and ratings on the pages of bundles.
tags: [packages, reference, comments]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-comments` keeps comments and stars in the database of the
accounts. The bundle itself is not touched.

# Modules

| Module | What it gives |
| --- | --- |
| `comments` | `createComment()`, `listComments()` and `changeComment()` write, read and change comments. `mayComment()` and `mayAnswer()` say who may. |
| `ratings` | `rate()` sets the stars of an account, `pageRating()` gives those of a page. |
| `places` | `configurePlaces()` ties comments to the lasting identity of a page. |
| `adopt` | `adoptPlaces()` gives older comments that identity after a new index. |

# Good to know

The text of a comment is plain. Show it as text, never as HTML or Markdown.
