---
type: OKF-Rule
title: Task without a duration
description: Every task says how many minutes it takes.
x-okf-rule:
  severity: warning
  for:
    type: Task
  require:
    - field: x-workshop-minutes
---

![A lamp far away](https://images.example/lamp.svg)
