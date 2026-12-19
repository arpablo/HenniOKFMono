---
type: Reference
title: Embed in a cycle, first page
description: One of two pages that embed each other.
tags: [embeds]
x-okf-scp:
  id: urn:example:faulty-scp:embed-cycle-a
  revision: 1
generated: { by: claude-code/2.1.345, at: "2026-12-11T12:00:00Z" }
---

This page embeds [the second page](cycle-b.md), which embeds this one. The
reader should report `embed-cycle` once, and a viewer sets each page in
only until the circle would close.

[Embed in a cycle, second page](cycle-b.md "embed")
