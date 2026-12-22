---
type: Reference
title: okf-plugins
description: Plugins for Claude Code and Codex, made from the skills in a bundle.
tags: [packages, reference, plugins, agents]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:48:00Z" }
---

`@okfmono/okf-plugins` turns pages of the type `OKF-Skill` into plugins that
an agent can install. The tutorial does not use it directly. It comes along
with [okf-next](okf-next.md).

# Modules

| Module | What it gives |
| --- | --- |
| `plugins` | `pluginCandidates()` lists the plugins of a bundle. |
| `export` | `pluginFiles()` gives the files of a plugin, `assembleMarketplace()` those of a marketplace. |
| `zip` | `zipFiles()` packs them. The same files always give the same bytes. |
| `releases` | `reviewReleases()` shows what a release would hold, before anything is published. |
