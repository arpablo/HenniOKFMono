---
type: Guide
title: Skills as plugins
description: How the viewer turns the skills of a bundle into plugins for Claude Code and Codex, where it offers them and how an agent loads one.
tags: [manual, llms, plugins, skills]
generated: { by: openai:codex, at: "2026-12-15T07:04:00Z" }
---

# What a skill and a plugin are here

A bundle can hold **skills**. A skill is a page with instructions for an
agent. Its `type` is `OKF-Skill`. A **plugin** is a page of the type
`OKF-Plugin` that links the skills that belong together. The type alone
decides, and the bundle needs no profile. The bundle "Extension types of
the OKF Viewer" in the folder Knowledge describes both types.

The viewer makes plugins for Claude Code and Codex from these pages. No
one has to build or upload anything. Every download is made from the
bundles as they are at that moment.

* A bundle with at least one skill gives one plugin with all its
  skills. It is named after the bundle.
* Every plugin page of a bundle gives a plugin of its own, with the
  skills it links.
* The pages a skill links travel with it, as its references.

The bundle "Review skills for OKF bundles" in the folder SCP Samples is
an example. It gives two plugins.

# Where to find them

![The page Plugins with the commands for Claude Code and Codex](../images/plugins.png)

The page **Plugins** under "Explore" lists every plugin of the viewer
with its skills, and shows the commands with the address of your viewer
filled in. A bundle that has a plugin shows the tool "Plugins" beside
Graph, Tags, Types and Findings. The page of a skill or a plugin says
that it is offered as a plugin.

Everything is open. No account and no key is needed.

| Address | What it is |
| --- | --- |
| `/plugins` | the page for people |
| `/plugins/install.md` | the instructions for an agent |
| `/plugins/marketplace.json` | the marketplace for Claude Code |
| `/plugins/marketplace.zip` | the marketplace as a folder, for Codex |
| `/plugins/<plugin>.zip` | one plugin |

# Loading a plugin

The shortest way is to give your agent the address of
`/plugins/install.md` of your viewer and ask it to install a plugin. The
page names the commands for its harness, and the agent names each
command to you before it runs it.

**Claude Code** adds the marketplace by its address and installs from
it. The name of the marketplace stands on the page Plugins.

```bash
claude plugin marketplace add https://<subdomain>.<domain>/plugins/marketplace.json
claude plugin install <plugin>@<marketplace>
```

Then run `/reload-plugins` or start a new session. Claude Code fetches a
plugin over `https` only. For a viewer on your own computer, take the
zip file and add the unpacked folder instead.

**Codex** takes a marketplace from a folder, not from an address.

Open `/plugins` on your viewer and copy the Codex block into Bash.
It needs curl 7.68 or later, sha256sum, cmp and unzip. It checks the
download against the ETag and prints the new folder under your home
directory. Keep that folder while Codex uses the marketplace.

Then enter `/plugins` in Codex, choose the marketplace and install the
plugin.

# Updates

A plugin changes when its pages change. In Claude Code, update the
marketplace and then the plugin. For Codex, check
`codex plugin marketplace list` and keep the old folder. If the name
is already registered, check the new copy before switching folders.
Remove the old registration with `codex plugin marketplace remove <name>`,
then run `codex plugin marketplace add "<new folder>"`. Install the plugin
again, check `codex plugin list` and start a new session. To go back,
repeat the steps with the old folder.

The version of a plugin has three numbers: the revision of the plugin
page, the number of its skills and the sum of their revisions.

# What a plugin does not do

A plugin gives an agent instructions. It holds no key and connects to
nothing. To let the agent read the bundles of the viewer as well,
connect it over MCP ([Connecting an agent](connecting.md)).
