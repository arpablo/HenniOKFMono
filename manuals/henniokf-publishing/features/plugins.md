---
type: Guide
title: Plugins from skills
description: How pages of the types OKF-Skill and OKF-Plugin become plugins for Claude Code and Codex, and where readers and agents get them.
tags: [publishing, features, plugins, skills, agents]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What a skill is for

A **skill** is a page of instructions for an agent, such as "how to
review an OKF bundle" or "how to descale the machine with a customer on
the phone". Agents such as Claude Code and Codex load skills from
**plugins**. The viewer makes these plugins from your bundle, so a
publisher can hand out instructions for agents the same way as pages for
people, with the same sources and the same history in Git.

# Writing skills and plugins

```yaml
---
type: OKF-Skill
title: Review a bundle
description: Use when asked to check an OKF bundle for missing front matter and broken links.
tags: [review]
generated: { by: "human:anna", at: "2026-12-15T09:00:00Z" }
---
```

- A page of the type `OKF-Skill` is a skill. Its `description` tells the
  agent when to use it, so write it as "Use when ...".
- The body holds the instructions. The pages a skill links travel with
  it as its references.
- A page of the type `OKF-Plugin` that links skills makes a plugin of
  those skills. Without such a page, a bundle with skills gives one
  plugin named after the bundle with all its skills.
- With the profile, a plugin may name its skills with `contains`, and a
  skill the pages it needs with `requires`.

The bundle **Extension types of the OKF Viewer**, page "Skills and
plugins", is the full specification. The bundle "Review skills for OKF
bundles" in the folder SCP Samples is an example with two plugins.

# Where readers get them

The page **Plugins**, under **Explore** in the header, lists every plugin
of the viewer with its skills and shows the commands with the address of
your viewer filled in. A bundle that has plugins shows the tool
**Plugins** in its bar, and the page of a skill says that it is offered
as a plugin.

![The page Plugins](../images/plugins.png)

| Address | What it is |
| --- | --- |
| `/plugins` | the page for people |
| `/plugins/install.md` | the instructions for an agent |
| `/plugins/marketplace.json` | the marketplace for Claude Code |
| `/plugins/marketplace.zip` | the marketplace as a folder, for Codex |
| `/plugins/<plugin>.zip` | one plugin |

Everything is open, without an account or key.

# Installing

The shortest way is to give an agent the address of
`/plugins/install.md` and ask it to install a plugin. The page names the
commands for its harness, and the agent names each command before it
runs it. By hand, Claude Code adds the marketplace and installs from it.

```bash
claude plugin marketplace add https://<subdomain>.<domain>/plugins/marketplace.json
claude plugin install <plugin>@<marketplace>
```

Codex takes a marketplace from a folder, the unpacked
`marketplace.zip`. Claude Code fetches plugins over `https` only, so a
viewer on your own computer offers the zip file instead.

# Updates

Every download is made from the bundles as they are at that moment. A
change to a skill in your repository reaches the next download, with no
build step. An agent that installed a plugin gets the new version when
it updates its plugins.

# Switching off

Under the gear, then **Extensions**, skills and plugins can be switched
off. Then the menu has no entry Plugins, the addresses answer "not
found", and a skill is an ordinary page.
