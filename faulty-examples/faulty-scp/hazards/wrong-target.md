---
type: Thing
title: Page with a hazard of another type
description: A page whose relation has-hazard names an ordinary page.
tags: [hazards]
x-okf-scp:
  id: urn:example:faulty-scp:hazard-wrong-target
  revision: 1
  relations:
    has-hazard: [../relations/new.md]
generated: { by: claude-code/2.1.345, at: "2026-12-11T10:00:00Z" }
---

The relation `has-hazard` of this page names a page that is not of the
type `OKF-Hazard`. The reader should report `scp-hazard-target`.
