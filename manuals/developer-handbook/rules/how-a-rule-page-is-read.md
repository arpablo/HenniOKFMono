---
type: Reference
title: How a rule page is read
description: Which pages a rule is about, how the entries of a field are counted, and why a rule is refused or finds nothing.
tags: [rules, findings, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

# The parts of the block

```yaml
x-okf-rule:
  severity: warning        # error, warning or info
  for:                     # which pages, may be missing
    type: Recipe
    tag: book
    folder: desserts
  require:                 # what they need, at least one condition
    - field: sources
      min: 1
      max: 5
      one-of: [a, b]
    - links-to: Ingredient
```

The bundle **Extension types of the OKF Viewer** holds the specification of the type on
its page "Rules of a bundle". This page explains how the viewer applies it.

# Which pages a rule is about

| Key in `for` | How it is compared |
| --- | --- |
| `type` | without regard to case. Another name from the vocabulary counts as the same type |
| `tag` | like `type`. One of the tags of the page has to fit |
| `folder` | the path from the root of the bundle, in exactly this spelling, with all folders below it. Slashes at the ends do not matter |

Each key takes one value, and all keys you write have to fit. For two types you write
two rules. A rule is about concepts only, so it never checks an `index.md` or a
`log.md`.

# How a field is counted

`field` names a key of the front matter. The viewer collects its entries and compares
their number with `min` and `max`.

| In the page | `field` | Entries |
| --- | --- | --- |
| `description: A pie` | `description` | 1 |
| `description: ""` | `description` | 0 |
| no such key | `description` | 0 |
| `tags: [soup, winter]` | `tags` | 2 |
| `tags: []` | `tags` | 0 |
| `generated: { by: anna, at: … }` | `generated.by` | 1 |
| `verified:` with two entries that have `by` | `verified.by` | 2 |
| `x-kitchen-vegan: false` | `x-kitchen-vegan` | 1 |

- `min` is 1 unless you write another number. So a plain `field` means that there has
  to be something.
- `false` and `0` are values. Only an empty text, an empty list and `null` count as
  nothing.
- A dot leads into a key inside another key. In a list it looks into every item.
- `one-of` looks at every entry. One wrong entry in a list is enough for a finding.

| You write | It means |
| --- | --- |
| `field: x` | at least one entry |
| `field: x`, `min: 2` | at least two |
| `field: x`, `max: 5` | one to five |
| `field: x`, `min: 0`, `max: 5` | none to five |
| `field: x`, `one-of: [a, b]` | required, and only `a` or `b` |
| `field: x`, `min: 0`, `one-of: [a, b]` | may be missing, else only `a` or `b` |
| `field: x`, `min: 0`, `max: 0` | must be missing |

# When a rule is refused

The viewer guesses nothing. A block with a mistake is not applied at all, and the rule
page gets the finding `rule-invalid`. Its text names every mistake.

| The mistake | The text |
| --- | --- |
| `severity: high` | severity is one of error, warning, info. |
| `require` is missing | require is a list with at least one condition. |
| `fields: sources` | x-okf-rule has the unknown key "fields"; it knows severity, for, require. |
| `for: Recipe` | for is a mapping with type, tag or folder. |
| `type: [Recipe, Menu]` in `for` | for.type names one type. |
| `field` and `links-to` in one condition | require[1] has either field or links-to. |
| `max: 0` without `min` | require[1].max is less than min, which is 1 unless it is given. |
| `one-of: easy` | require[1].one-of is a list of values. |

# When a rule finds nothing

Go through this list from top to bottom.

1. **Is the rule refused?** Look for `rule-invalid` at the rule page.
2. **Is it a rule?** The type is `OKF-Rule` and the block is `x-okf-rule`.
3. **Does `for` fit a page?** Take `for` out for a moment. The rule is then about every
   concept. If findings appear now, the type, the tag or the folder is not the one in
   your pages.
4. **Does every page follow it?** Change one page so that it breaks the rule. A rule you
   have never seen complain is not tested.
5. **Is the extension on?** An admin can switch off **Rules of a bundle** in the
   settings. `check-bundle` always applies the rules.
6. **Does it stand in another bundle?** A rule counts there only when an admin has
   shared it, and when you may see its bundle.

# Where the findings appear

- On the page **Findings** of the bundle, under the title of the rule, with a link to
  it. They count among its errors, warnings and infos.
- In `check-bundle`, with the code `own:<bundle>/<page>`.
- For an agent in the tool `list_findings`, with the address of the rule.

The viewer computes them each time it shows them. So another choice of shared rules
counts at once, without reading the bundles again. Whether a bundle conforms with OKF
never depends on them.
