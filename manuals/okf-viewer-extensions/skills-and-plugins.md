---
type: Specification
title: Skills and plugins
description: "A skill is a concept of the type OKF-Skill with instructions for an agent. A plugin is a concept of the type OKF-Plugin that links the skills that belong together."
tags: [extensions, skills, plugins, agents]
generated: { by: claude-code/2.1.347, at: "2026-12-23T09:00:00Z" }
x-okf-scp:
  id: urn:uuid:63cd4f5d-27a6-4c64-ad46-d8c326ef4f60
  revision: 5
---

# What a skill and a plugin are

A **skill** holds instructions for an agent: when to use them and what
to do, step by step. A **plugin** bundles skills that belong together,
so that an agent or a person can take them as one piece.

Both are ordinary **concepts**, pages with front matter and a `type`. So
a skill can be linked, searched and commented on like every other
concept. A reader that does not know the types shows them as pages.

A bundle MAY hold any number of skills and plugins, or none, beside its
other concepts.

# Marking a skill

A concept is a skill when its `type` is `OKF-Skill`.

```yaml
---
type: OKF-Skill
title: Descale the machine
description: Use when the display asks for descaling or the espresso runs slower than usual.
---
```

* The **body** holds the instructions, in Markdown.
* The **`description`** of OKF says when the skill applies. An agent
  decides from it whether to use the skill, so a skill SHOULD have one.
* A concept the skill **links** in its body, such as a reference table,
  goes along with the skill as a reference. A map, a skill or a plugin
  it links does not.

# Declaring live access

A skill MAY say that its instructions rely on the current pages of the
viewer, read over MCP. It says so with the key `x-okf-mcp` in its front
matter.

```yaml
---
type: OKF-Skill
title: Check the service interval
description: Use when a reader asks whether a machine is due for service.
x-okf-mcp: optional
---
```

| Value | Meaning |
| --- | --- |
| no key | The skill works offline with the references that go along with it. |
| `optional` | The skill MAY read current pages. Without a connection it goes on with its references and says that they may be outdated. |
| `required` | The skill needs current pages. Without a connection it stops and says so. |

* The key stands on the skill, not on the plugin. A plugin can hold
  skills of all three kinds.
* Every other value is an error of the author. The key grants nothing.
  The person who installs the plugin connects the agent and holds its key.

# Marking a plugin

A concept is a plugin when its `type` is `OKF-Plugin`. Its body links
its skills.

```markdown
---
type: OKF-Plugin
title: Care of the Fina S1
description: The skills for cleaning, descaling and storing the machine.
---

* [Descale the machine](skills/descale.md)
* [Clean the brew group](skills/clean-the-brew-group.md)
```

* The **skills of a plugin** are the concepts of the type `OKF-Skill`
  that its body links, anywhere in the body. A plugin that should not
  hold a skill does not link it.
* A skill MAY stand in **several plugins**. Each plugin links it, and the
  skill exists once.
* A link of a plugin to a page that is no skill is an ordinary link.
* A plugin without a skill is an ordinary page.

# With the OKF Structured Concept Profile

A bundle that declares the profile can say the same with relations.

```yaml
x-okf-scp:
  id: urn:uuid:7d40e9b1-3a6c-4f25-8e17-c5b2a09d6f13
  revision: 1
  relations:
    contains:
      - skills/descale.md
      - urn:uuid:e9a15c27-84d0-4b6f-93a1-6f2d8c0b7e45
```

* The targets of `contains` of a plugin that are skills are its skills
  too, beside the skills it links. A target MAY be a concept id, so a
  plugin can hold a skill of **another bundle**.
* The targets of `requires` of a skill are its references too, beside the
  concepts it links.
* A skill raises its revision when its instructions change what an agent
  does. A plugin raises its revision when it adds or removes a skill. A
  new revision of one of its skills does not raise the revision of the
  plugin.

# What the OKF Viewer does

* It finds the skills and plugins of a bundle by their type.
* From a bundle with at least one skill it makes one plugin with every
  skill of the bundle, named after the bundle.
* From every plugin concept with at least one skill it makes a plugin of
  its own.
* It checks each plugin and shows it to an admin as a candidate. Two
  plugins with the same name, a skill it cannot read and a link that
  leads out of the plugin block the approval. A skill without a
  description, or with one of more than 1024 characters, gets a note and
  can be approved.
* It offers the plugins an admin approved for Claude Code and for Codex
  on the page `/plugins`, as a marketplace and as zip files.
* It assigns the version of a plugin itself. The first approval is
  1.0.0, and every later approval raises the last number by one.
* For a skill with `x-okf-mcp` it writes a notice in front of the
  instructions. The notice names the MCP address of the viewer, what a
  query sends and what the agent does without a connection. The exported
  skill carries the value as `viewer-mcp` in its metadata.
* With another value of `x-okf-mcp` the notice says that live access is
  unavailable.

# Findings

Skills and plugins have no finding of their own. A `contains` whose
target cannot be resolved is `scp-relation-target` of the profile, as
everywhere.

The viewer checks a plugin before an admin can approve it. A value of
`x-okf-mcp` other than `optional` or `required` blocks the approval
until the skill is corrected.
