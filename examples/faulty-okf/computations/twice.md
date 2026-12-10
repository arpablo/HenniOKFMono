---
type: Attested Computation
title: Computation twice
description: The field computation and a fenced block at once.
tags: [computations]
runtime: sqlite
computation: brew-ratio.sql
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

This page names the file `brew-ratio.sql` in `computation` and has a
fenced block in its section Computation. The reader should report
`computation-twice`, and `attester-missing` because there is no attester.

## Computation

```sql
SELECT dose_g / yield_g AS ratio FROM shots;
```
