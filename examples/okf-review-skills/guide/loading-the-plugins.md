---
type: Guide
title: Loading the plugins into an agent
description: The plugins a viewer makes from this bundle, where it offers them, and how Claude Code, Codex or another agent loads them.
tags: [guide, plugins, agents, claude-code, codex]
generated: { by: claude-code/2.1.347, at: "2026-12-15T10:30:00Z" }
x-okf-scp:
  id: urn:uuid:258f9a3c-16fe-43a2-bae8-fc379749a23f
  revision: 3
---

# The plugins a viewer makes

The OKF Viewer reads the types `OKF-Skill` and `OKF-Plugin`. From this bundle it makes
two plugins, anew at every request, so they are as current as the pages.

| Plugin | Made from | Skills |
| --- | --- | --- |
| `okf-review-skills` | the bundle as a whole | all three |
| `okf-review-skills-conformance` | the plugin [Conformance checks](../plugins/conformance.md) | the check against OKF and the check against the profile |

The first is named after the folder of the bundle. The second adds the
file name of its plugin concept. Each plugin holds its skills as
`skills/<name>/SKILL.md`. The pages a skill links or names with `requires` lie
beside it under `references/`. One plugin serves Claude Code and Codex.

# Where a viewer offers them

In the addresses below, `<viewer>` stands for the address of the viewer
that shows this bundle.

| Address | What it is |
| --- | --- |
| `<viewer>/plugins` | the page for people, with the commands and every plugin. The tool "Plugins" of this bundle leads there. |
| `<viewer>/plugins/install.md` | the instructions for an agent, with the addresses of the viewer filled in |
| `<viewer>/plugins/marketplace.json` | the marketplace for Claude Code |
| `<viewer>/plugins/marketplace.zip` | the marketplace as a folder in a zip file, for Codex |
| `<viewer>/plugins/<plugin>.zip` | one plugin |

All of them are open. No account and no key is needed. The page
`<viewer>/plugins` also names the marketplace, which every command
below needs as `<marketplace>`.

# Letting the agent load a plugin

The shortest way is one sentence to the agent.

```text
Read <viewer>/plugins/install.md and install the plugin okf-review-skills.
```

The page says which commands fit the harness of the agent. The agent
names each command to you before it runs it.

# Claude Code

Claude Code adds the marketplace by its address and fetches each plugin
from the viewer.

```bash
claude plugin marketplace add <viewer>/plugins/marketplace.json
claude plugin install okf-review-skills@<marketplace>
```

Run `/reload-plugins` in a running session, or start a new one. The
skills then answer to `/okf-review-skills:check-okf-bundle` and its
siblings, and Claude Code takes one by itself when its description fits
the task.

Claude Code fetches a plugin over `https` only. For a viewer on a local
address, take the zip file of the marketplace, unpack it and add the
folder with `claude plugin marketplace add <folder>`.

# Codex

Codex takes a marketplace from a folder or a Git repository, not from an
address. Fetch the zip file, unpack it and name the folder.

Open `/plugins` on your viewer and copy the Codex block into Bash.
It needs curl 7.68 or later, sha256sum or shasum, cmp and unzip. It checks the
download against the ETag and prints the new folder under your home
directory. Keep that folder while Codex uses the marketplace.

Then enter `/plugins` in Codex, choose the marketplace and install the
plugin. Start a new session before you use the skills.

# Another agent

Every skill in the zip file is a folder with a `SKILL.md` in the format
of Agent Skills. Copy the folder `plugins/<plugin>/skills/<skill>/` to
the place where the agent reads its skills.

# Updates

A plugin changes when a page of this bundle changes. Claude Code gets
the change with `claude plugin marketplace update <marketplace>` and
`claude plugin update okf-review-skills@<marketplace>`. For Codex, check
`codex plugin marketplace list` and keep the old folder. If the name
is already registered, check the new copy before switching folders.
Remove the old registration with `codex plugin marketplace remove <name>`,
then run `codex plugin marketplace add "<new folder>"`. Install the plugin
again, check `codex plugin list` and start a new session. To go back,
repeat the steps with the old folder.

The version of a plugin comes from the revisions of the profile, and a
page without the profile counts as revision 1. It has
three numbers: the revision of the plugin, the number of its skills and
the sum of their revisions.
