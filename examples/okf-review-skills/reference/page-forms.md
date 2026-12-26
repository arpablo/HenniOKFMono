---
type: Reference
title: The forms of a page
description: The form of every file of an OKF bundle to copy from, with the root index, the index of a folder, a concept, the log, and the types the OKF Viewer knows.
tags: [reference, okf, authoring, front-matter]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:30:00Z" }
x-okf-scp:
  id: urn:uuid:b95c33d6-97aa-40c8-818d-8a825c0292e6
  revision: 2
---

# The forms of a page

Copy a form and replace what stands in it. Leave out a key you have no
value for. Every example is invented.

## The root index

The file `index.md` in the root. It is the only index with front matter.

```markdown
---
okf_version: "0.3"
title: Our coffee corner
description: Everything about the coffee machine on the second floor.
---

# Our coffee corner

What this bundle is about, in a few sentences.

* [Daily cleaning](daily-cleaning.md) - What to do every evening.
* [Repairs](repairs/index.md) - What to do when the machine fails.
```

`okf_version` is quoted. `license` may name a licence, such as
`CC-BY-4.0`, when the user has chosen one.

## The index of a folder

The file `index.md` in every other folder. It begins with the heading and
has no front matter.

```markdown
# Repairs

* [Replacing the gasket](replacing-the-gasket.md) - When water runs past the filter holder.
```

## A concept

Every other page. The front matter begins in the first line of the file.

```markdown
---
type: Procedure
title: Daily cleaning
description: What to clean every evening, and how long it takes.
tags: [cleaning, routine]
generated: { by: claude-code/2.1.356, at: "2026-03-01T09:00:00Z" }
sources:
  - id: manual
    resource: https://example.com/manual.pdf
    title: Manual of the machine
---

# Daily cleaning

Rinse the brew group for ten seconds.[^manual]
For the gasket see [Replacing the gasket](repairs/replacing-the-gasket.md).

[^manual]: Manual of the machine
```

| Key | Rule |
| --- | --- |
| `type` | required, any text that is not empty |
| `title`, `description` | text. Put it in quotes when it holds a colon followed by a space, or looks like a number |
| `tags` | a list, also for one tag |
| `generated` | `by` is `<producer>/<version>` for a program, `human:<name>` only for what a person wrote. `at` is a time with date, time of day and zone |
| `sources` | a list. Every entry has a `resource`, an address or a path. The `id` joins it to a footnote |
| `status` | `draft`, `stable` or `deprecated`. Leave it out for a page in force |
| `superseded_by` | the path of the new page, only with `status: deprecated` |
| `stale_after` | the time from which the page has to be checked again |
| a key of your own | begins with `x-` |

A path in the front matter resolves as a link does. It starts from the
folder of the file, or with a leading `/` from the root of the bundle.

## The log

The file `log.md` in the root, without front matter. The newest date
stands first, and every heading of level 2 is a date.

```markdown
# Update Log

## 2026-03-01

* **Create**: [Daily cleaning](daily-cleaning.md), from the manual of the machine.
```

## With the Structured Concept Profile

Only in a bundle whose root `index.md` declares the profile. The block
stands in the front matter of a concept.

```yaml
x-okf-scp:
  id: urn:uuid:<fresh UUID>
  revision: 1
```

Make each UUID with a program, such as
`python3 -c 'import uuid; print(uuid.uuid4())'`.

## The types of the OKF Viewer

These types are no part of OKF. Another reader shows them as ordinary
pages. Each has the keys of a concept, and these besides.

**A hazard** is a safety message. The `level` is `danger`, `warning`,
`caution` or `notice`. Do not write the signal word, since the viewer
sets it. The body says what can happen and how to avoid it.

```yaml
type: OKF-Hazard
x-okf-hazard:
  level: caution
```

A page joins a hazard by linking it. To show its text at a step, let the
link stand alone in its paragraph, with an empty line before and after
it, and give it the title `embed`.

```markdown
[Hot surface](hazards/hot-surface.md "embed")
```

**A map** (`type: OKF-Map`) gives pages another order, such as a reading
path. Its body holds one or more lists, and every item should begin with a link.
The order of the links is the order of the path, and headings over the lists
become groups.

**A skill** (`type: OKF-Skill`) holds instructions for an agent. Its
`description` says when to use it, so begin it with "Use when". A page the
skill links travels with it.

**A plugin** (`type: OKF-Plugin`) links the skills that belong together.
