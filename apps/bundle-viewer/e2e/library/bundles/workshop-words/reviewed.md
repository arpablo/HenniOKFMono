---
type: OKF-Rule
title: Type without a review
description: Somebody has checked every type.
x-okf-rule:
  severity: error
  for:
    type: OKF-Typedef
  require:
    - field: verified
---
