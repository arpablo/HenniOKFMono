---
type: Tutorial
title: Write a rule page
description: From an empty file to a rule that finds a recipe without a source, step by step and without programming.
tags: [rules, findings, tutorial]
generated: { by: claude-code/2.1.358, at: "2027-01-01T18:00:00Z" }
---

# What you build

A small cookbook with a rule. The rule says that every recipe names a source. One
recipe follows it, the other one does not, and you see the difference.

# Step 1, the cookbook

Make a folder `kitchen` with these three files.

`index.md`

```markdown
---
okf_version: "0.3"
title: Kitchen
---

# Kitchen

* [Carbonara](carbonara.md)
* [Pancakes](pancakes.md)
* [Recipe without a source](rules/no-source.md)
```

`carbonara.md`

```markdown
---
type: Recipe
title: Carbonara
sources:
  - { id: family, resource: "https://example.org/carbonara", title: The family cookbook }
---

Whisk the eggs with the cheese while the pasta cooks.
```

`pancakes.md`

```markdown
---
type: Recipe
title: Pancakes
---

Let the batter rest for half an hour.
```

# Step 2, the rule

Make the folder `rules` in it and save this as `rules/no-source.md`.

```markdown
---
type: OKF-Rule
title: Recipe without a source
description: Every recipe names at least one source.
x-okf-rule:
  severity: warning
  for:
    type: Recipe
  require:
    - field: sources
---

A reader wants to know whose recipe this is, and where to look when a step is
not clear.

Add the book, the website or the person under `sources`.
```

Read the block from top to bottom. It gives a **warning**, it is about pages of the
type **Recipe**, and it requires the field **sources**.

| Part | What a reader sees of it |
| --- | --- |
| `title` | the name of the finding. Say what is wrong, not what is right |
| `description` | the text of the finding. Say what a good page has |
| the text below | the page behind the link **Read the rule**. Say why the rule is there and how to repair a page |

# Step 3, check it

In a clone of the repository ([Set up the repository](../start/setup.md)), one
command checks the bundle.

```bash
npm run check-bundle -- <path>/kitchen
```

```text
kitchen: 4 pages, 0 errors, 1 warning, 0 info, conformant with OKF 0.3
  warning pancakes.md  own:kitchen/rules/no-source  Every recipe names at least one source. (field: sources)
```

The line names the severity, the file and the rule. The text is your description, and
the brackets hold the condition that is not met. The bundle still conforms with OKF,
because your rule asks for more than OKF does.

Without a clone, add the bundle to your viewer and open its page **Findings**. It
lists the same finding under the title of your rule.

# Step 4, repair the page

Give the pancakes a source.

```markdown
---
type: Recipe
title: Pancakes
sources:
  - { id: aunt, resource: "https://example.org/pancakes", title: A letter from my aunt }
---

Let the batter rest for half an hour.
```

Run the command again, and the warning is gone.

# Step 5, choose the severity

| Severity | Use it when |
| --- | --- |
| `error` | nobody should rely on the page before it is repaired |
| `warning` | the page is usable but lacks something it should have |
| `info` | it would be nice to have, or the rule is a list of things to do |

`check-bundle` ends with the exit code 1 on an error. An automatic check then
fails. With `--fail-on warning` it fails on a warning too.

# Let it count for other bundles

A rule counts for the bundle it stands in. To use it for the whole library, put your
rules into a bundle of their own. An admin chooses that bundle in the settings under
**Rules**. In [the desktop app](rules-in-the-desktop-app.md) you load it yourself. Try
it before with `--rules`, which takes the rules of a second bundle.

```bash
npm run check-bundle -- <path>/my-cookbook --rules <path>/my-rules
```

# Go on from here

- [Examples of rule pages](rule-page-examples.md) has a rule to copy for most wishes.
- [How a rule page is read](how-a-rule-page-is-read.md) explains each key, and what to
  do when a rule finds nothing.
