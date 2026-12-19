---
type: Note
title: A bundle without root index
description: This bundle has no index.md in its root and so declares no OKF version.
tags: [bundle]
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:00:00Z" }
---

This bundle is broken on purpose. It has no `index.md` in its root, so the
reader should report `index-missing` and `okf-version-missing` for the
bundle as a whole. Without a version the bundle is read by the rules of
OKF 0.2 and earlier, where a path may resolve from the root of the bundle.

* [Resource from the root](paths/resource-fallback.md) - A resource that resolves only from the bundle root.
