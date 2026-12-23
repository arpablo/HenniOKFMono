---
type: Guide
title: What this bundle is for
description: The skill for writing and the three reviews this bundle gives an agent, who they are for and what they leave alone.
tags: [guide, skills, review]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:45:00Z" }
x-okf-scp:
  id: urn:uuid:60b5af3e-b40c-434f-b883-8c114c798b09
  revision: 2
---

# Writing a bundle

[Write or extend an OKF bundle](../skills/write-okf-bundle.md) turns
notes and documents into pages, or adds pages to a bundle that exists. It
writes only what the sources say and marks each page with who wrote it.
The checking of facts stays with a person.

# Three reviews of a bundle

Whoever writes an OKF bundle wants to know three things before others
read it. Does it follow the format? Does it follow the profile it
declares? Does its prose read well? This bundle gives an agent the
instructions for each of these reviews.

| Skill | What it reviews | What it reports |
| --- | --- | --- |
| [Check a bundle against OKF](../skills/check-okf-bundle.md) | the files against the rules of OKF 0.3 | findings with their code and severity, and whether the bundle is conformant |
| [Check a bundle against the Structured Concept Profile](../skills/check-scp-bundle.md) | the block `x-okf-scp` of the root and of every concept | findings of the profile with their code and severity |
| [Check a bundle against the writing rules](../skills/check-writing-rules.md) | the prose of the pages | every breach of a hard rule, and the warnings with a proposal |

The skills are written for an agent that can read the files of the
bundle. For the first two reviews an agent lets a program find the
findings where it can, the command `npm run check-bundle` of the OKF
Viewer or a viewer it is connected to, and only explains them.

# What the reviews leave alone

A review reads. It changes no file of the bundle. Each review ends with a
report, and the agent corrects something only when you ask for it after
the report.

The skills do not replace the standard. For OKF the text at
https://okf.md decides, for the profile its specification. The
checklists in the [Reference](../reference/index.md) name the rules in
short.

# Why the skills are concepts

In this bundle a skill is a page like every other. It has a concept id
and a revision, so it can be named, related, translated and commented
on. The plugin [Conformance checks](../plugins/conformance.md) links two
of the skills and names them with the relation `contains`. The OKF Viewer
turns the skills and the plugin into files an agent can install.
[Loading the plugins into an agent](loading-the-plugins.md) says how.
