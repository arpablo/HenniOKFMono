---
type: OKF-Hazard
title: Hazard with an unknown level
description: A hazard whose level is none of the four, with a key no hazard has.
tags: [hazards]
x-okf-hazard:
  level: environment
  colour: green
x-okf-scp:
  id: urn:example:faulty-scp:hazard-unknown-level
  revision: 1
generated: { by: claude-code/2.1.345, at: "2026-12-11T10:00:00Z" }
---

The level `environment` is none of `danger`, `warning`, `caution` and
`notice`. The reader should report `hazard-level`. The key `colour` is no
key of a hazard and raises `hazard-block`.
