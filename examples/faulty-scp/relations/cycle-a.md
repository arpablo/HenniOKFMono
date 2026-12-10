---
type: Note
title: Part of a cycle
description: A page that contains a page that contains it.
tags: [relations]
x-okf-scp:
  id: urn:example:faulty-scp:rel-cycle-a
  revision: 1
  relations:
    contains: cycle-b.md
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

The two pages of the cycle each contain the other. The reader should
report `scp-relation-cycle` once for the cycle.
