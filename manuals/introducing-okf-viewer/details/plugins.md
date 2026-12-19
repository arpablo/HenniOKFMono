---
type: Guide
title: Skills as plugins
description: How the OKF Viewer turns the skills of a bundle into plugins for Claude Code and Codex, and why an admin approves every version first.
tags: [plugins, skills, agents, claude-code, codex]
generated: { by: claude-code/2.1.353, at: "2026-12-19T15:00:00Z" }
---

# Skills and plugins in a bundle

A [skill](../glossary.md#skill) is a page of the type `OKF-Skill` with
instructions for an agent. A page of the type `OKF-Plugin` links the
skills that belong together. The type alone decides. The pages a skill
links travel with it as its references.

A bundle with at least one skill gives one plugin with all its skills,
named after the bundle. Every plugin page gives a plugin of its own.

# Approved before anyone gets it

The viewer prepares a candidate from the current bundles. An admin opens
**Settings**, **Extensions**, **Plugin releases**, reviews the files and
their checksums, and chooses **Approve and publish**. A candidate with a
finding names what to repair and cannot be approved.

The first approval is version 1.0.0. After a change of a skill or a
reference the candidate appears again, and its approval raises the third
number by one. An admin can activate an older version, block one version
or withdraw a plugin. The viewer keeps the last five versions.

# The page Plugins

![The page Plugins with two approved plugins and their skills](../images/plugins.png)

The page **Plugins** under "Explore" lists every approved plugin with its
skills, and shows the commands for Claude Code and Codex with the address
of the viewer filled in. The shortest way is to give an agent the address
`/plugins/install.md` and ask it to install a plugin.

```bash
claude plugin marketplace add https://<subdomain>.<domain>/plugins/marketplace.json
claude plugin install <plugin>@<marketplace>
```

Codex takes a marketplace from a folder. The page shows a block for Bash
that downloads it, checks it and prints the new folder.

A plugin gives an agent instructions. It holds no key and connects to
nothing. To read the bundles as well, the agent connects over
[MCP](mcp.md).

Back to [part 4](../agents-and-search.md).
