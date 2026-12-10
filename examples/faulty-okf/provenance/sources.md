---
type: Note
title: Sources
description: Sources without resource, with an id twice, with usage but without window, and a footnote that names no source.
tags: [provenance, sources]
sources:
  - { id: manual, resource: "https://fina.example/service-manual.pdf", title: Service manual }
  - { id: manual, resource: "https://fina.example/service-manual-2.pdf", title: Second service manual }
  - { id: leaflet, title: A leaflet without resource }
  - { id: forum, resource: "https://forum.example/descaling", usage_count: 12 }
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

The descaling interval follows the service manual[^manual] and a forum
thread[^forum]. A third note[^nosuch] names no source.

This page should raise these findings.

* `source-id-duplicate`, because the id `manual` stands twice.
* `entry-incomplete`, because the third source has no `resource`.
* `usage-window-missing`, because the forum has a `usage_count` but no `usage_window`.
* `footnote-source`, because the footnote `nosuch` matches no `sources[].id`.

[^manual]: The service manual of the Fina S1.
[^forum]: A thread of a forum about espresso machines.
[^nosuch]: A note without a source.
