---
type: Guide
title: Using the skills
description: How to ask an agent for a page or a review, what the agent needs for it and what it gives back.
tags: [guide, skills, review]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:45:00Z" }
x-okf-scp:
  id: urn:uuid:813cb43a-7970-49f7-8c34-a12f0f1b131e
  revision: 2
---

# What the agent needs

* **The skills.** Load them as a plugin
  ([Loading the plugins into an agent](loading-the-plugins.md)), or give
  the agent the page of a skill to read.
* **The bundle.** The agent needs the folder of the bundle on its disk,
  or a viewer that shows the bundle and the tools of its MCP server. For
  writing it needs the folder, since a viewer changes no bundle.
* **Nothing else.** The skills need no key and no network.

# Asking for a page or a review

Name the bundle and what you want. An agent with the plugin chooses the
skill by its description, so plain words are enough.

| You ask | The agent uses |
| --- | --- |
| "Make an OKF bundle from the notes in `notes/`." | [Write or extend an OKF bundle](../skills/write-okf-bundle.md) |
| "Does the bundle in `docs/handbook` follow OKF?" | [Check a bundle against OKF](../skills/check-okf-bundle.md) |
| "Check the concept ids and revisions of this bundle." | [Check a bundle against the Structured Concept Profile](../skills/check-scp-bundle.md) |
| "Go through the pages I changed today with the writing rules." | [Check a bundle against the writing rules](../skills/check-writing-rules.md) |

In Claude Code you can also call a skill by its name, such as
`/okf-review-skills:check-okf-bundle`.

# What comes back

After writing, the agent names the files it wrote, what the sources left
open and the findings that remain. Read the pages before you trust them.

Every review ends with a report in the same form
([The form of a report](../reference/report-format.md)): one line with
the result, then the findings by file with their line, code, severity
and a proposal. The agent changes nothing while it reviews.

After the report you decide. Ask the agent to correct some findings or
all of them, or correct them yourself. After a correction the agent runs
the review again and reports what is left.

# The order of the reviews

A bundle with the profile is still an OKF bundle. Review it against OKF
first and against the profile second. The writing rules are independent
of both. They fit best at the end, when the content stands.
