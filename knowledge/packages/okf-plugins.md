---
type: Package
title: "@okfmono/okf-plugins"
description: Makes plugins for Claude Code and Codex from the concepts of the types OKF-Skill and OKF-Plugin in the index, with a marketplace, a zip file without a clock and the instructions for an agent.
tags: [package, plugins, skills, agents, types]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:30:00Z" }
---

# What it is for

A bundle may hold skills, concepts of the type `OKF-Skill`, and plugins,
concepts of the type `OKF-Plugin` (`extensionType()` of
[@okfmono/okf](okf.md)). The type alone decides, with or without
[the Structured Concept Profile](../concepts/structured-concept-profile.md).
`@okfmono/okf-plugins` turns them into files an agent installs: a plugin
directory that Claude Code and Codex both read, a marketplace that lists
the plugins, and a text that tells an agent how to load one. It reads the
index of [@okfmono/okf-index](okf-index.md) and the files of the pages,
writes nothing and changes no bundle. [@okfmono/okf-next](okf-next.md)
serves what it makes.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `plugins` | which plugins the bundles give, from the index | `Plugin`, `PluginSkill`, `PluginReference`, `PluginPage`, `PluginKind`, `pluginCandidates()`, `pluginsOfBundle()`, `pluginsOf()`, `nameOfFile()`, `NAME_LENGTH` |
| `export` | the files of a plugin and of a marketplace, the commands and the instructions | `ExportContext`, `MarketplaceInfo`, `PluginAddresses`, `pluginFiles()`, `pluginArchive()`, `claudeMarketplace()`, `singlePluginMarketplace()`, `marketplaceFiles()`, `marketplaceArchive()`, `installInstructions()`, `claudeCommands()`, `codexCommands()`, `pluginDescription()`, `skillDescription()`, `rewriteLinks()`, `sha256()`, `DESCRIPTION_LENGTH` |
| `releases` | review candidates and prepare two archives in memory | `reviewReleases()`, `releaseOriginValid()`, `validVersion()`, `ReleaseFinding`, `ReleaseReview` |
| `zip` | a zip file from texts, stored and without a clock | `zipFiles()`, `isZipPath()`, `ZipFiles`, `ZipRejected` |

# Review before publication

`validVersion()` checks semantic versions for the review and the public routes.
`reviewReleases()` takes the whole indexed library, the marketplace,
the origin and an optional map of assigned versions. `releaseOriginValid()`
accepts a bare HTTPS origin, and HTTP on the loopback host for a preview
and for tests. The review uses the candidate names of `pluginCandidates()`,
without the suffix that `pluginsOf()` adds to a second plugin of the same
name. Two candidates with the same name both receive a finding.
The review also reports empty plugin concepts and reserved names.

The reviewer reads the source files, including references from other
bundles, and checks their fingerprints against the index. It checks
the files again after packaging. A missing or changed source, an
unresolved required id or a broken relative link blocks the candidate.
Each finding names the bundle and source file.

A successful result contains the plugin ZIP and a marketplace ZIP with
one entry. Both contain the same plugin files. The manifest of each
client carries the assigned version, initially 1.0.0. The result gives
a digest for each archive and a separate fingerprint of the inputs
and rendered skills that excludes the assigned version.

The review writes nothing. A successful result includes the plugin
definition, source hashes and exported texts. The Viewer can pass those
texts to `assembleMarketplace()` and stored digests to `claudeMarketplace()`
without rereading the bundles. The OKF Viewer serves approved releases
only. `pluginsOf()`, `pluginArchive()` and `marketplaceArchive()` build
the same files without a review, for an application that wants that.

# Which plugins there are

* A bundle with at least one skill gives **one plugin with every skill
  of the bundle**. Its name is the slug of the bundle, its title and
  description those of the bundle.
* Every **plugin concept** with at least one skill gives a plugin of its
  own, named `<slug>-<file name>`. Its skills are the skills its body
  links (`edgesFrom()`) and the targets of its relation `contains` of the
  profile that are skills, resolved with `pageRelations()`. So a skill
  may live in another bundle and be named by its concept id. A target
  that is no skill is left out. A plugin concept without a skill gives
  no plugin.
* A skill takes along the concepts its body links and the concepts it
  names with `requires`, as its **references**. A map, a skill or a
  plugin is no reference.

The name of a skill or a reference is the name of its file without
`.md`, as a slug, or the name of its folder for an `index.md`. Where two
names meet, the second gets `-2`. `pluginsOf()` gives the plugins of
several bundles in their order and keeps their names apart in the same
way.

The version of a plugin has three numbers: the revision of the plugin
concept (1 for the plugin of a bundle), the number of its skills and the
sum of their revisions. A page outside the profile counts as revision 1.

# The files of a plugin

One directory serves both agents.

| File | For |
| --- | --- |
| `.claude-plugin/plugin.json` | Claude Code: `name`, `description`, `homepage`, and no `version` |
| `plugin.json`, `.codex-plugin/plugin.json` | Codex: the same with `version`, the second also with `skills: "./skills/"` |
| `skills/<name>/SKILL.md` | the skill in the format of Agent Skills |
| `skills/<name>/references/<name>.md` | a concept the skill requires |
| `README.md` | where the plugin comes from, for a person |

A `SKILL.md` is the body of the page under a front matter of its own.
It names `name` and the `description` of the page, on one line and cut
at `DESCRIPTION_LENGTH` (1024) characters. Its `metadata` holds the
address of the page, the plugin, the revision, the concept id and the
language.
A skill without a `description` takes its title.

`rewriteLinks()` changes the targets of the links, images and reference
definitions of a body. A link to a reference of the skill leads to its
file in the plugin. Every other link to a page or a file of the bundle
leads to its address in the application (`pageHrefOf()`, `mediaHrefOf()`
after `ExportContext.base`), so nothing in a plugin points into the
void. Addresses with a scheme stay.

The live manifest of Claude Code carries no version on purpose. Claude Code
then takes the digest of the archive as the version, which changes with
every change of a file.

# The marketplace

`claudeMarketplace()` gives the file Claude Code adds by its address
(`claude plugin marketplace add <address>`). A marketplace added that
way has no files of its own, so every plugin is a source `archive` with
the address of its zip file and its `sha256`.

`marketplaceFiles()` gives the marketplace as a directory:
`.agents/plugins/marketplace.json` for Codex with a source `local` per
plugin, `.claude-plugin/marketplace.json` for Claude Code with relative
paths, and every plugin under `plugins/<name>/`. Codex takes a
marketplace from a directory or a Git repository only, so an agent
fetches this directory as a zip file (`marketplaceArchive()`).

`installInstructions()` writes the Markdown an agent reads: the
addresses, the commands of both agents, what to do in another harness,
and the plugins with their skills.

The Bash block from `codexCommands()` makes a new directory under
the home directory for each run. It computes the SHA-256 with `sha256sum`, or with `shasum -a 256`
where that is missing, as on macOS. It compares the SHA-256 of the download
with the strong ETag before unpacking into a folder named by the digest.
It keeps the previous copy even if registration fails.

# The zip file

`zipFiles()` writes entries without compression, sorted by path, each
with the date 1980-01-01. The same files give the same bytes, so the
digest of an archive changes exactly when its content does. It refuses a
path that is absolute or has a segment `.` or `..` (`ZipRejected`).

# Tests

`test/plugins.test.ts` reads the zip file with `yauzl` and checks the
links of a body. It checks the plugins of three bundles with a skill of
another bundle, their files and manifests, both marketplaces and the
instructions. It also makes the plugins of `examples/okf-review-skills`.

# Live data in exported skills

The exporter reads `x-okf-mcp` from each skill. Only `optional` and
`required` pass release review when the field is present. The shared
`retrievalNotice` describes consent, offline use and separate citations
in the exported instructions. The Viewer supplies the endpoint.
