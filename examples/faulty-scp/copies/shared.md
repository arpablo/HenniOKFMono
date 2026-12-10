---
type: Note
title: Descaling interval
description: A concept whose copy in faulty-scp-copy reads differently.
tags: [copies]
x-okf-scp:
  id: urn:example:faulty-scp:shared
  revision: 1
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

Descale the machine every two months.

The bundle `faulty-scp-copy` holds the same concept with the same id,
language and revision, but its text says three months. The index should
report `scp-revision-diverged` on both copies.
