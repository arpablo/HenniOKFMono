---
type: Reference
title: What a rule and its check hold
description: Every field of a rule in code, what a check sees of a bundle and its pages, and when the rules are checked.
tags: [rules, findings, reference, packages]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

# A rule

`packages/okf/src/rules/module.ts` holds the types `Rule` and `RuleModule`.

| Field of a rule | Meaning |
| --- | --- |
| `code` | the code of its findings, lowercase with hyphens. No other rule has it |
| `severity` | `error`, `warning` or `info` |
| `source` | the section of OKF, or `application` for a rule that is not from OKF |
| `label` | the name of the finding in English (`en`) and German (`de`) |
| `conformance` | `true` when a finding means that the bundle does not conform with OKF. Only for a rule of OKF |
| `versions` | the versions of OKF that have the rule. Leave it out when all have it |
| `replaces` | the code of the rule in whose place this one stands in its versions |

| Field of a module | Meaning |
| --- | --- |
| `id` | the name of the file |
| `at` | when the rules are checked |
| `extension` | the extension they belong to. While an admin has switched it off, the check does not run |
| `rules` | the list of rules |

The codes of an extension begin with its prefix, such as `map-`, `hazard-`, `embed-`,
`vocabulary-`, `rule-` or `scp-`. Give no other rule a code that begins like that.

# When rules are checked

| `at` | When | Where the check is |
| --- | --- | --- |
| `reading` | while a page is taken apart | in the reader, `bundle.ts` and `metadata.ts` |
| `bundle` | when all pages of a bundle are read | a file in `checks/` |
| `library` | when all bundles are read | in `@okfmono/okf-index` and `@okfmono/okf-sources` |
| `now` | each time the findings are shown | in `@okfmono/okf-index`, for what depends on the time |
| `source` | while the sources are fetched | in `@okfmono/okf-sources` |

A new rule is nearly always `bundle`. Only this kind has a function of its own that you
add to a list. The others mean a change in the code that is named.

# What a check gets

`packages/okf/src/checks/module.ts` holds the types.

| Field of the bundle | Content |
| --- | --- |
| `pages` | all pages that were read, also each `index.md` and `log.md` |
| `root` | the front matter of the `index.md` at the top |
| `list` | every path of the bundle, in `markdown`, `assets` and `dirs` |
| `files` | the files against which links are resolved |
| `version` | the version of OKF the bundle is checked against |
| `extensions` | the extensions that are on |

| Field of a page | Content |
| --- | --- |
| `file` | the path from the root of the bundle |
| `kind` | `concept`, `index`, `log` or `other` |
| `title` | the title a reader sees |
| `frontMatter` | the front matter as the author wrote it, or `null` |
| `hasFrontMatter` | whether the file begins with one, readable or not |
| `body`, `bodyLine` | the text in Markdown, and the line on which it begins |
| `facts` | what stands in the text, see below |
| `links` | each link with its line and the decision where it leads |
| `images` | each picture with its line and what its address is |
| `citations` | the footnotes of a concept with the source each one names |
| `supersededBy` | the page that replaces this one, or `null` |

| Field of `facts` | Content |
| --- | --- |
| `firstHeading` | the first heading with one `#` |
| `level2` | the headings with `##`, with their lines |
| `links`, `images` | the addresses as they are written. A picture has its alternative text in `alt` |
| `footnoteRefs`, `footnoteDefs` | the footnotes in the text and below it |
| `text` | the text without Markdown and without code |
| `code` | the content of the code blocks |

# What a check reports

```text
report(code, file, text, line)
```

- `file` is `null` when the finding concerns the whole bundle.
- `text` is English. It names what was found, so that an author can search for it.
- `line` may be missing. It counts from the first line of the file, with the front matter.

`checkModule(rules, check, also)` joins rules and check. `also` names codes of other
modules the check reports too.

# A rule outside the repository

A check of your own application can go to `readBundle()` in its option `modules`. Its
code has to stand in the register all the same, because labels and severities come from
there. So an application with rules in code works in a clone. Without a clone, use
[a rule page](write-a-rule-page.md).
