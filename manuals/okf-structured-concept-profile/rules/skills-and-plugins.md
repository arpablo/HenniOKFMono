---
type: Specification
title: Skills and plugins
description: "A skill is a concept with instructions for an agent, marked with role skill. A plugin is a concept marked with role plugin that names its skills with the relation contains. Both have any type, an id and a revision."
tags: [profile, skills, plugins, agents, roles]
generated: { by: claude-code/2.1.339, at: "2026-12-10T09:45:00Z" }
x-okf-scp:
  id: urn:uuid:63cd4f5d-27a6-4c64-ad46-d8c326ef4f60
  revision: 1
---

# What a skill and a plugin are

A **skill** holds instructions for an agent: when to use them and what
to do, step by step. A **plugin** bundles skills that belong together,
so that an agent or a person can take them as one piece.

Both are ordinary **concepts**, as a [map](maps.md) is: pages with front
matter and a `type`, with a concept id, a revision and a language of
their own. So a skill can be named, translated, revised, related and
commented on like every other concept. A reader that does not know the
profile shows them as pages.

A bundle MAY hold any number of skills and plugins, or none, beside its
other concepts.

# Marking a skill

A concept is a skill when its block `x-okf-scp` has the key `role` with
the value `skill`:

```yaml
---
type: Skill
title: Descale the machine
description: Use when the display asks for descaling or the espresso runs slower than usual.
x-okf-scp:
  id: urn:uuid:2b7e0c4a-5f31-4d8e-a6b2-91c0d7e3f458
  revision: 1
  role: skill
---
```

* The **body** holds the instructions, in Markdown. Links in it lead to
  concepts the skill relies on, as in every page.
* The **`description`** of OKF says when the skill applies. An agent
  decides from it whether to use the skill, so a skill SHOULD have one.
* The profile defines **no type** for skills. The author chooses the
  `type`, such as `Skill`, `Procedure` or `Checklist`. Only `role: skill`
  makes a concept a skill. A reader MUST NOT take a concept for a skill
  because of its `type` or its title.
* A skill that needs other concepts to do its work, such as a reference
  table, names them with the [relation](relations.md) `requires`.

# Marking a plugin

A concept is a plugin when its block `x-okf-scp` has the key `role` with
the value `plugin`. It names its skills with the relation `contains`:

```yaml
---
type: Plugin
title: Care of the Fina S1
description: The skills for cleaning, descaling and storing the machine.
x-okf-scp:
  id: urn:uuid:7d40e9b1-3a6c-4f25-8e17-c5b2a09d6f13
  revision: 1
  role: plugin
  relations:
    contains:
      - skills/descale.md
      - skills/clean-the-brew-group.md
      - urn:uuid:e9a15c27-84d0-4b6f-93a1-6f2d8c0b7e45
---
```

* The **skills of a plugin** are the targets of its `contains` that are
  skills. A target MAY be a path in the bundle or a concept id, as for
  every relation.
* A skill MAY stand in **several plugins**. Each plugin names it, and
  the skill exists once. Its inverse relation `part-of` names the
  plugins it belongs to.
* A plugin MAY contain concepts that are no skills, such as a page that
  explains the plugin. A reader keeps them as ordinary contents of the
  plugin.
* The body of a plugin describes it for people. It holds no structure
  that a reader reads, unlike the body of a map.
* The profile defines **no type** for plugins, as for skills and maps.

# Revisions

A skill and a plugin follow the rules of the [revision](revision.md).

* A skill raises its revision when its instructions change what an
  agent does. A new wording alone does not raise it.
* A plugin raises its revision when it adds or removes a skill. A new
  revision of one of its skills does not raise the revision of the
  plugin, since the plugin names the skill and not one revision of it.

So a reader that saw a skill or a plugin before can tell an agent that a
newer revision exists, as for every concept with an id.

# What a reader that knows the profile does

* It finds the skills and plugins of a bundle by their `role`.
* For a plugin it lists its skills from its `contains`, resolved as
  relations are resolved, across bundles where the target is a concept
  id.
* It MAY offer a plugin with its skills to an agent as one piece, for
  example to install it. How a reader does that is not part of the
  profile.

# Findings

The profile defines no finding of its own for skills and plugins. A
`contains` whose target cannot be resolved is `scp-relation-target`, a
value of `role` the version of the profile does not know is
`scp-role-unknown`, as everywhere.
