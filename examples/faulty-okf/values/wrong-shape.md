---
type: Note
title: Values of the wrong shape
description: Tags as a string, a status outside its vocabulary and a replacement without deprecation.
tags: values
status: obsolete
superseded_by: /values/other-keys.md
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

This page should raise three findings.

* `tags-scalar`, because `tags` is a string and not a list.
* `value-unknown`, because `status` is `obsolete`, which is not draft, stable or deprecated.
* `superseded-not-deprecated`, because `superseded_by` is set while the status is not deprecated.
