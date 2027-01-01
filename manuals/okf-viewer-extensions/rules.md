---
type: Specification
title: Rules of a bundle
description: "A concept of the type OKF-Rule says what the concepts of its bundle need, such as a source on every recipe. The viewer checks it and lists what is missing among the findings."
tags: [extensions, rules, findings, quality]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:00:00Z" }
x-okf-scp:
  id: urn:uuid:8d1f507e-e8fd-4810-a582-01490fba3a12
  revision: 2
---

# What a rule is

OKF asks little of a page. A bundle often needs more, such as a source on
every recipe or a review of every safety note. A **rule** is a page that says
so in a form a reader can check.

```yaml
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

A reader wants to know whose recipe this is.
```

| Part | Required | Meaning |
| --- | --- | --- |
| `title` | yes | the name of the finding, so it says what is wrong |
| `description` | no | the text of the finding. An author SHOULD write it |
| `x-okf-rule` | yes | the rule itself |
| body | no | why the rule is there and how to repair a page |

A rule is an ordinary concept. It can be linked, and it stands in the
search. It describes what holds and never runs code.

# The block

| Key | Required | Meaning |
| --- | --- | --- |
| `severity` | yes | `error`, `warning` or `info` |
| `for` | no | the concepts the rule is about. Without it, all concepts of the bundle |
| `require` | yes | a list of conditions. Each of them has to hold |

# Which concepts a rule is about

| Key in `for` | The concept |
| --- | --- |
| `type` | has this type |
| `tag` | has this tag |
| `folder` | lies in this folder or in a folder below it, counted from the root of the bundle |

* Each key takes one value. With several keys, all of them have to fit.
* Types and tags are compared without regard to case. A name and its aliases
  in the [vocabulary](vocabulary.md) count as the same.
* An `index.md` and a `log.md` are no concepts, so no rule is about them.

# What a rule can ask for

A condition names either a `field` or a type in `links-to`.

| Condition | Holds when |
| --- | --- |
| `field: description` | the front matter has the key with a value. An empty text and an empty list are no value |
| `field: generated.by` | the key inside another key has a value. In a list, the entries of all items count |
| `field: sources` with `min: 2` | the field has at least two entries. A single value counts as one |
| `field: tags` with `max: 5` | the field has at most five entries |
| `field: x-kitchen-level` with `one-of: [easy, hard]` | every entry is one of these values, in the same spelling |
| `links-to: Ingredient` | the page links to at least one concept of this type in its bundle |

`min` is 1 unless the rule says otherwise. With `min: 0` a field may be
missing. So `min: 0` with `one-of` allows a page without the field but no
other value, and `min: 0` with `max: 0` forbids the field.

```yaml
x-okf-rule:
  severity: info
  for:
    type: Recipe
    folder: desserts
  require:
    - field: x-kitchen-level
      min: 0
      one-of: [easy, hard]
    - links-to: Ingredient
```

A key OKF does not define begins with `x-`, as everywhere in OKF. A rule cannot
look at headings or at the words of the text.

# Where a rule counts

A rule counts in its own bundle, without a setting. A library MAY name one
bundle whose rules count for its other bundles too, and MAY leave single
bundles out. There the rules of the bundle itself still count. A reader who
may not see the bundle with the rules MUST NOT learn of them through a
finding.

A rule MUST NOT decide
whether a bundle conforms with OKF, also with the severity `error`. It
cannot switch a finding of the viewer off.

# What the viewer does

* The page **Findings** of the bundle lists every concept that breaks the
  rule. The finding has the title of the rule and a link to its page. Its
  text is the description, followed by the conditions that do not hold.
* The finding counts among the errors, warnings or infos of the bundle and
  of its page.
* `check-bundle` and the tool `list_findings` give it with the code
  `own:<bundle>/<page>`. The bundle in the code is the one with the rule.
* An admin chooses the rules for all bundles at **Rules** in the settings. A
  finding of them says **Rule for all bundles**.
* `check-bundle` takes them from a second bundle with `--rules <path>`.
* A concept that breaks several conditions of one rule has one finding.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `rule-invalid` | warning | the block is missing, or holds a key or a value that is not described here |

A rule with this finding is not applied at all. So a misspelt key never
leads to a check that says something else than its author meant.
