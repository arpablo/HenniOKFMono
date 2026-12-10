---
okf_version: "0.3"
title: Review skills for OKF bundles
description: "Three skills for an agent that reviews an OKF bundle: against OKF 0.3, against the OKF Structured Concept Profile and against a set of writing rules. A viewer that knows the profile offers them as plugins for Claude Code and Codex."
license: CC-BY-4.0
x-okf-scp:
  profile: "0.1"
  lang: en
---

# Review skills for OKF bundles

This bundle holds three skills. A skill is a page with instructions for
an agent, a language model in a harness such as Claude Code or Codex.
Each skill here reviews a bundle in the
[Open Knowledge Format](https://okf.md) and reports what it finds. None
of them changes a bundle.

The bundle uses the OKF Structured Concept Profile, draft 0.1. A skill is
a concept with `role: skill` in its block `x-okf-scp`, and a plugin is a
concept with `role: plugin` that names its skills. A reader that knows
the profile finds both by their role. The OKF Viewer makes plugins for
Claude Code and Codex from them at every request.

Start with [What this bundle is for](guide/purpose.md). To give the
skills to an agent, read
[Loading the plugins into an agent](guide/loading-the-plugins.md).

# Folders

* [Guide](guide/index.md) - What the bundle is for, how to use the skills and how an agent loads them as a plugin.
* [Skills](skills/index.md) - The three skills, each a concept with role skill.
* [Plugins](plugins/index.md) - A plugin that bundles two of the skills.
* [Reference](reference/index.md) - The checklists, the writing rules and the form of a report, which the skills require.
