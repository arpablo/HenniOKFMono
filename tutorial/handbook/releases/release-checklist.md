---
type: Checklist
title: Release checklist
description: The steps from the last change to the new version.
tags: [release]
generated: { by: "human:team-lead", at: "2026-12-05T09:00:00Z" }
verified:
  - { by: "human:tester", at: "2026-12-06T09:00:00Z" }
---

# Steps

1. Run every test and wait for the result.
2. Write down what changed, in words a customer understands.
3. Make a backup.
4. Install the new version on the test server and try it for a day.
5. Install it for the customers before noon, never on a Friday.

When something goes wrong after step 5, follow
[Rolling back](rollback.md).
