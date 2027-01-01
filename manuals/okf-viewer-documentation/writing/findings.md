---
type: Guide
title: Findings
description: What the viewer notes when a bundle breaks a rule of OKF, where to read it, and how to check a bundle without the viewer.
tags: [findings, conformance, completeness, rules, check-bundle]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:00:00Z" }
---

# What a finding is

A **finding** notes what in a bundle does not follow OKF. It has a
code, a severity (error, warning or info), the file and often the line. The
viewer never refuses a bundle and never hides a page because of a finding.
Use the findings as the to-do list for your bundle.

# Where to read them

- The page **Findings** of each bundle, from its start page. It says whether
  the bundle conforms with OKF, names the version, and lists the findings by file. The chips
  above the list keep one severity or one code.
- **About this viewer** at the foot of every page. It gives an overview of
  the library with the conformance of every bundle, the sources, the folders
  and the bundles that have findings.
- The page [Status](../running/status.md), for admins.
- The tool `list_findings` of the [MCP server](../agents/tools.md), with which an
  agent can check your bundle for you.

![The page About this viewer](../images/about.png)

Guests can read them too. A bundle without a finding of the kind that
decides conformance counts as conformant. The file `context/findings.md` in
the source code of the viewer lists every code.

# How complete a bundle is

OKF requires little of a page. Who wrote it, who reviewed it and which
sources it has may stay open. The section **Completeness** on the page
**Findings** shows how many concepts state this all the same.

| Bar | A concept counts when |
| --- | --- |
| **Described** | it has `title`, `description` and `generated` with `by` and `at` |
| **Reviewed** | `verified` names a review since the last change, and the date in `stale_after` has not passed |
| **Sourced** | `sources` names at least one source |

Click a bar to see the pages with gaps, sorted by the key that is missing.
The viewer reads only keys that OKF 0.3 defines. A gap is no
finding and changes nothing about the conformance.

- A concept without `stale_after` can be complete. OKF asks for no
  review date when none is known.
- A review by a program counts too. The badge on the page tells who
  reviewed it.
- A missing `status` is no gap, because OKF then reads `stable`.
- Concepts with the status `deprecated` are left out.
- The percentage is rounded down. Only a bundle without a gap reaches 100.

The three bars stand side by side and give no grade. Enter only reviews
that took place and only sources that were used. The viewer never
fills a gap itself.

# Rules of your own

Your bundle may need more than OKF asks for, such as a source on every
recipe. Write a page of the type `OKF-Rule`, and the viewer checks it.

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
```

`for` says which pages the rule is about, by `type`, `tag` or `folder`.
Without it the rule is about every page with a type. `require` lists what such
a page needs.

| You write | The page needs |
| --- | --- |
| `field: description` | a value for this key in the front matter |
| `field: generated.by` | a value for a key inside another key |
| `field: sources` and `min: 2` | at least two entries |
| `field: tags` and `max: 5` | one to five entries |
| `field: x-kitchen-level` and `one-of: [easy, hard]` | one of these values |
| `links-to: Ingredient` | a link to a page of this type |

With `min: 0` the field may also be missing. A key of your own begins with `x-`,
such as `x-kitchen-level`, because OKF does not know it.

What is missing stands on the page **Findings** under the title of your rule,
with a link **Read the rule**. Explain in the text of the rule why it is there
and how to repair a page. The finding counts like any other, but it never
decides whether the bundle conforms with OKF. The rule applies to the bundle
it stands in, and an admin can let the rules of one bundle count for [all
bundles](../running/rules.md).

![A finding of an own rule on the page Findings](../images/own-rule.png)

A rule the viewer cannot read is not applied. Its page then gets the finding
`rule-invalid`, whose text names the key to correct. The bundle
**Extension types of the OKF Viewer** describes every key.

# The version a bundle is checked against

The viewer checks every bundle against OKF 0.3, also one that declares an
earlier version. An admin can switch on **Check against the version of the
bundle** in [Viewer Configuration](../running/extensions.md). Findings and
conformance then follow the version the bundle declares.

| The bundle declares | With the switch off | With the switch on |
| --- | --- | --- |
| 0.3 | OKF 0.3 | OKF 0.3 |
| 0.1 or 0.2 | OKF 0.3 | the declared version |
| no version, or one the viewer does not know | OKF 0.3 | OKF 0.3 |

Under 0.1 and 0.2 two rules are added. Every Markdown file except `index.md`
and `log.md` needs a `type`, and the root `index.md` may have no key beside
`okf_version`. Three rules that came with 0.3 are left out. They concern the
prefix `x-` of extension keys, the leading `/` of a path from the bundle
root, and front matter in a `log.md`.

The pages of the bundle look the same either way. The command below always
checks against OKF 0.3.

# Earlier versions of OKF

Others may read your bundle with a program that knows only
OKF 0.1 or 0.2. An admin can switch on **Check against OKF 0.1 and 0.2** in
[Viewer Configuration](../running/extensions.md). The page **Findings** then
has a section **Earlier versions of OKF** below the list.

| Note | OKF 0.2 | OKF 0.1 |
| --- | --- | --- |
| the root `index.md` has keys beside `okf_version`, such as `title` | breaks a rule | breaks a rule |
| a Markdown file has no front matter or no `type` | breaks a rule | breaks a rule |
| a timestamp has no time | breaks a rule | no note |
| a review is older than the last change | counts anyway | no note |
| the last change stands in `generated.at` only | no note | the page has no date |
| a page has keys of a later version | not known, such as `superseded_by` | not known, such as `sources` or `status` |

The notes are for information. They count among no findings and change
nothing about the conformance. A key that OKF 0.3 allows can
stay, even when the section names it.

A bundle that declares 0.1 is held against 0.1 only. A version the findings
are about already is left out. When a bundle declares
0.2 and the section names keys of OKF 0.3 under that version, raise
`okf_version` to `"0.3"`.

# After a change

A push that breaks a link or a front matter shows up as a finding as soon as
the viewer has [read the change](../running/when-a-change-shows.md). Look at
the page after larger changes.

# Checking without the viewer

In a copy of the source code, this command lists the same findings before a
bundle reaches a viewer, those of its own rules included.

```bash
npm run check-bundle -- <path-to-your-bundle>
```

To check with the [rules for all bundles](../running/rules.md) too, name the
bundle that holds them:

```bash
npm run check-bundle -- <path-to-your-bundle> --rules <path-to-the-rules>
```

The path leads to a bundle, a folder of bundles or a zip file. A folder
without an `index.md` whose subfolders hold Markdown files counts as a
folder of bundles, as it does in the viewer. A
comparison of concept ids and revisions covers only the bundles at that
path, while the viewer compares its whole library. The command needs
Node.js 22.18 or newer. It fits an automatic check, because its exit code
tells the result:

| Exit code | Meaning |
| --- | --- |
| 0 | no finding is as grave as asked for |
| 1 | at least one error, or a finding of the level given with `--fail-on` |
| 2 | nothing to check, such as a wrong path or a damaged zip file, or `--rules` leads to no bundle or to several |

With `--fail-on warning` a warning counts too. `--fail-on info` counts
every finding and `--fail-on never` none. `--json` gives the findings as
JSON for another program.
