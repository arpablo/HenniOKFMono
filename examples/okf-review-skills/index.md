---
okf_version: "0.3"
title: Skills for OKF bundles
description: "Four skills for an agent that works on OKF bundles. One writes or extends a bundle. Three review one: against OKF 0.3, against the OKF Structured Concept Profile and against a set of writing rules. The OKF Viewer offers them as plugins for Claude Code and Codex."
license: CC-BY-4.0
x-okf-scp:
  profile: "0.2"
  lang: en
---

# Skills for OKF bundles

![Four steel tools on a walnut base: a magnifying glass, a caliper and a square stand in their sockets, a fountain pen is lifted above its own](images/photo-tools.jpg)

This bundle holds four skills. A skill is a page with instructions for
an agent, a language model in a harness such as Claude Code or Codex.
One skill writes or extends a bundle in the
[Open Knowledge Format](https://okf.md). The other three review a bundle
and report what they find, without changing it.

A skill is a concept of the type `OKF-Skill`, and a plugin is a concept
of the type `OKF-Plugin` that links its skills. The OKF Viewer finds both
by their type and makes plugins for Claude Code and Codex from them at
every request. A reader that does not know the types shows them as pages.

The bundle also uses the OKF Structured Concept Profile, draft 0.2, so
every page has a concept id and a revision. The skills and the plugin do
not need the profile.

Start with [What this bundle is for](guide/purpose.md). To give the
skills to an agent, read
[Loading the plugins into an agent](guide/loading-the-plugins.md).

# Folders

* [Guide](guide/index.md) - What the bundle is for, how to use the skills and how an agent loads them as a plugin.
* [Skills](skills/index.md) - The four skills, each a concept of the type OKF-Skill.
* [Plugins](plugins/index.md) - A plugin that bundles two of the reviews.
* [Reference](reference/index.md) - The checklists, the forms of a page, the writing rules and the form of a report, which the skills require.
