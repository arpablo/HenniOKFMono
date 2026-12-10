---
type: Guide
title: Map with bad entries
description: A map whose entries do not begin with a link or lead out of the bundle.
tags: [maps]
x-okf-scp:
  id: urn:example:faulty-scp:map-bad-entries
  revision: 1
  role: map
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

The first entry of this list has no link, and the second leads to a
website. The reader should report `scp-map-entry` for each. The third
entry is fine.

* An entry without a link
* [A website](https://fina.example/) - Leads out of the bundle.
* [Map without list](empty.md) - Leads to a page of the bundle.
