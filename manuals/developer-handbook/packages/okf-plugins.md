---
type: Reference
title: okf-plugins
description: Plugins for Claude Code and Codex, made from the skills in a bundle.
tags: [packages, reference, plugins, agents]
generated: { by: claude-code/2.1.358, at: "2026-12-25T16:00:00Z" }
---

`@okfmono/okf-plugins` turns pages of the type `OKF-Skill` into plugins that
an agent can install. The tutorial does not use it directly. It comes along
with [okf-next](okf-next.md).

# Modules

| Module | What it gives |
| --- | --- |
| `plugins` | `pluginCandidates()` lists the plugins of a bundle. |
| `export` | `pluginFiles()` gives the files of a plugin, `assembleMarketplace()` those of a marketplace. |
| `releases` | `reviewReleases()` shows what a release would hold, before anything is published. |
