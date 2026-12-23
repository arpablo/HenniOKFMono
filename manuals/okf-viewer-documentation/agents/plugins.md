---
type: Guide
title: Skills as plugins
description: How the skills of a bundle become plugins for Claude Code and Codex, how an admin approves them, and how an agent loads one or takes the skills over MCP.
tags: [agents, plugins, skills, claude-code, codex]
generated: { by: claude-code/2.1.353, at: "2026-12-23T09:50:00Z" }
---

# Instructions that travel

A bundle can teach an agent how to do something, such as reviewing a
bundle. The viewer packs those instructions as plugins for Claude Code
and Codex, ready to install.

# What a skill and a plugin are here

A bundle can hold **skills**. A skill is a page with instructions for an
agent. Its `type` is `OKF-Skill`. A **plugin** is a page of the type
`OKF-Plugin` that links the skills that belong together. The type alone
decides, and the bundle needs no profile. The bundle "Extension types of
the OKF Viewer" in this library describes both types.

The viewer makes plugins for Claude Code and Codex from these pages. No
one has to build or upload anything. The viewer prepares a candidate from
the current bundles, and an admin approves it. Only approved versions
appear on the Plugins page.

* A bundle with at least one skill gives one plugin with all its
  skills. It is named after the bundle.
* Every plugin page of a bundle gives a plugin of its own, with the
  skills it links.
* The pages a skill links travel with it, as its references.

The bundle "Review skills for OKF bundles" in the folder SCP Samples is
an example. It gives two plugins.

# Where to find them

![The page Plugins with the commands for Claude Code and Codex](../images/plugins.png)

The page **Plugins** under "Explore" lists every approved plugin of the
viewer with its skills, and shows the commands with the address of your
viewer filled in. A bundle with an approved plugin shows the tool
"Plugins" beside Graph, Tags, Types and Findings. The page of a skill or
a plugin says that it is offered as a plugin. Before the first approval
the page says that no plugin is released yet, and the file addresses
below answer 404.

Every approved plugin is open. No account and no key is needed. The
exception is a plugin with files from a bundle you hid. It is missing for
everyone who may not see that bundle, also when only one skill or one
reference comes from there. Make the bundle visible, or approve a version
without that part. The plugin stays missing when you remove the hidden
bundle from the library. A plugin from a visible bundle stays on offer
until you withdraw it.

| Address | What it is |
| --- | --- |
| `/plugins` | the page for people |
| `/plugins/install.md` | the instructions for an agent |
| `/plugins/marketplace.json` | the marketplace for Claude Code |
| `/plugins/marketplace.zip` | the marketplace as a folder, for Codex |
| `/plugins/<plugin>.zip` | one plugin |

# Approving a plugin

Only an admin approves. Open **Settings** and there the tile
**Plugin releases** in the area **Extensions**. The page lists every
candidate with the pages it is made from. The title of a candidate leads
to its plugin page or its bundle, and each skill to its page. A
published plugin leads to its own page under `/plugins`. A candidate with a finding names what to repair in the bundle
and cannot be approved. A note at a candidate names a skill that has no
description, or one of more than 1024 characters. An agent chooses a
skill by its description. Without one it gets the title, and a longer one
is cut. You can approve such a candidate, but a better description in the
bundle helps more.

1. Open **Review files and checksums** and read the files of the candidate. They are exactly
   what a reader will download.
2. Choose **Approve and publish**. The plugin appears on the page Plugins
   with the version 1.0.0.
3. After a change of a skill or a reference the candidate appears again.
   Approve it to publish the next version.

Under **Release status** an admin activates an older version, blocks one
version, names a successor or withdraws a plugin. A blocked version and
a withdrawn plugin cannot be brought back. The viewer keeps the last
five versions of a plugin.

# Sharing one approved plugin

Open the title of a plugin and share the address
`/plugins/<id>`. The page shows the publisher, version, skills and two
downloads. Opening it does not install anything.

Choose **Copy link** to share the page. If the browser blocks copying,
copy the selected address by hand. The page follows the current approval.
Use **Files in the plugin ZIP** to inspect the approved text. A note marks
a shortened preview.

Choose **Claude Code** or **Codex** under Installation. Download the
marketplace ZIP for this plugin. Verify its length and SHA-256, check
the paths and extract it into a new folder. Keep the previous folder.
In Bash, open the folder that contains `.agents` and `.claude-plugin`.
Run the registration command shown on the page. The shell expands
`"$PWD"` to the full path of that folder. Then run the separate install
command and check the version. For another client, check the supported
formats before using the files.

To switch versions, check the replacement first. Follow **Update or
restore a version** to remove only this plugin and its own marketplace
registration. Repeat registration and installation from the new folder.
Use the previous folder to go back.

Use `install.json` on that page to check the identity, size in bytes and
SHA-256 of each download. The link to `install.md` gives instructions for
this plugin. For Codex, the marketplace ZIP on this page holds one plugin.
The ZIP on the main Plugins page holds the whole marketplace, even when
the list shows one bundle.

Use the versioned address for a repeat download. The shortcut
`/plugins/<id>/latest/plugin.zip` follows the current approval. A withdrawn
plugin is unavailable at all its addresses. Copies already on your device
remain there.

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

Then run `/reload-plugins` or start a new session. This way is not yet
tested against a public viewer. Claude Code fetches a plugin over
`https` only. For a viewer on your own computer, take the
zip file and add the unpacked folder instead.

**Codex** takes a marketplace from a folder, not from an address.

Open `/plugins` on your viewer and copy the Codex block into Bash.
It needs curl 7.68 or later, sha256sum or shasum, cmp and unzip. It checks the
download against the ETag and prints the new folder under your home
directory. Keep that folder while Codex uses the marketplace.

Then enter `/plugins` in Codex, choose the marketplace and install the
plugin.

# Skills over MCP

An agent that is connected over MCP ([Connecting an agent](connecting.md))
can do without the plugin. The viewer offers the skills of the approved
plugins there, with their references, beside its own skill `okf-reading`.
It names every way to them, and the agent takes the one that fits its
program best.

| Way | What the agent does | Fits |
| --- | --- | --- |
| skills of the program | nothing, the program lists them beside its own | a program that knows the MCP extension `io.modelcontextprotocol/skills` |
| resources | reads `skill://plugins/<plugin>/<skill>/SKILL.md` and the references beside it | a program that reads resources of an MCP server |
| the tool `read_skill` | asks for the list, then for one skill | every program with tools |
| the plugin | installs it, after asking you | skills that stay without the server |

Claude Code takes the first way from version 2.1.331 on, according to
[its documentation](https://code.claude.com/docs/en/skills). This is
tested with the client of the MCP SDK and not yet with Claude Code. Codex
0.179.0 does not list the skills beside its own. It reads them as
resources and with the tool, which was tried without a conversation.

* Only approved versions are offered. A new approval replaces the old
  version, and a withdrawn plugin takes its skills along.
* A plugin with a successor is left out, because the successor is offered.
* A skill that stands in several plugins comes once, from the plugin
  approved last.
* The agent gets the skills of the bundles its account may see. With
  `OKF_MCP_PUBLIC=true` an agent without a key gets those a guest may see.

With the plugin and MCP together the agent may list a skill twice.

# Updates

A change becomes public when an admin approves it. In Claude Code,
update the marketplace and then the plugin. For Codex, check
`codex plugin marketplace list` and keep the old folder. If the name
is already registered, check the new copy before switching folders.
Remove the old registration with `codex plugin marketplace remove <name>`,
then run `codex plugin marketplace add "<new folder>"`. Install the plugin
again, check `codex plugin list` and start a new session. To go back,
repeat the steps with the old folder.

Approved releases start at 1.0.0. Each new approval increases the third
number by one.

# What a plugin does not do

A plugin gives an agent instructions. It holds no key and connects to
nothing. To let the agent read the bundles of the viewer as well,
connect it over MCP ([Connecting an agent](connecting.md)).

# When a skill needs current pages

Check the plugin page before downloading. A skill with optional MCP can
use the bundled references offline. Ask the agent to mark them as
possibly outdated. A skill with required MCP must stop if it cannot
check the current pages. Skills without either label need no connection.

The author of a skill sets the label with the key `x-okf-mcp` in its
front matter, with the value `optional` or `required`. The page
"Skills and plugins" of the bundle OKF Viewer Extensions describes it.

Only approve the displayed Viewer address if you trust it. Keep the
agent key in your client. A search sends search terms. Reading a page
sends the bundle and page path. Ask for the page address and date of
the last change when available. For bundled material ask for the plugin
version and file path. Revoking the key stops future queries. Copies
already downloaded remain available.
