---
type: Guide
title: Skills and plugins
description: "How skills for AI agents are written as pages of an OKF bundle, and how the OKF Viewer offers them as plugins for Claude Code and Codex."
tags: [extensions, skills, plugins, agents]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What a skill and a plugin are

A [skill](../glossary.md#skill) holds instructions for an AI agent. Its
`description` tells the agent when the skill applies, and its text
tells it what to do, step by step. A plugin puts the skills that belong
together into one package, so that a team installs them in one step.

In a bundle a skill is a page of the type `OKF-Skill`. A plugin is a
page of the type `OKF-Plugin` whose text links its skills. A page that
a skill links goes along with it as a reference, so the agent reads the
same pages as people do.

```yaml
---
type: OKF-Skill
title: Check a bundle against OKF
description: Use when a bundle is to be checked against the rules of OKF 0.3.
---
```

# On the page of a skill

A skill reads like any other page. A note says in which plugins it is
offered.

![The skill Check a bundle against OKF with the type OKF-Skill and the note that it is offered in a plugin for Claude Code and Codex](../images/ext-skill-page.png)

# The page Plugins

The viewer makes one plugin of all skills of a bundle, and one more of
each page of the type `OKF-Plugin`. The page **Plugins** under
**Explore** lists them with their skills. It shows how to add the
viewer as a marketplace in Claude Code and how to install the plugins in
Codex from a zip file.

![The page Plugins with the commands for Claude Code and Codex and the plugins of the bundle Review skills for OKF bundles with their skills](../images/ext-plugins.png)

The plugins are built from the bundles as they are. A reviewed change of
a skill reaches every agent with its next update.

# While it is off

The menu has no entry **Plugins**, and the page and the downloads of the
plugins answer "not found". A skill is an ordinary page.
