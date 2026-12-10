---
type: Note
title: Actors and times
description: An actor and a time that cannot be read, a verification without time of day and one without time.
tags: [provenance]
generated: { by: somebody, at: "last Tuesday" }
verified:
  - { by: "mailto:service@fina.example", at: "2026-12-01" }
  - { by: "mailto:service@fina.example" }
---

This page should raise these findings.

* `actor-malformed`, because `generated.by` is `somebody`, neither `<producer>/<version>` nor `<scheme>:<id>`.
* `timestamp-malformed`, because `generated.at` is `last Tuesday`.
* `timestamp-date-only`, because the first verification has a date without time of day.
* `entry-incomplete`, because the second verification has no `at`.
