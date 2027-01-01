---
type: Reference
title: Findings, sources and status
description: "The components that show what the reading core found in a bundle, which sources an application reads and the state of an instance, with the button that reads the bundles anew."
tags: [components, findings, sources, status, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-01T15:20:00Z" }
---

# Findings

The findings come from the reading core, `@okfmono/okf/findings`. Their
text is English and stays so. Every code is a rule in the register
`@okfmono/okf/rules`, which also holds its labels in English and German.
Both label sets take them from there. All components come from `findings.tsx` and render on the
server.

| Component | What it shows | Main props |
| --- | --- | --- |
| `FindingItem` | one finding with label, code, severity, file, line and text | `finding`, `showFile`, `t` |
| `FindingGroups` | the findings of one group by severity, errors first, the info findings folded | `findings`, `t` |
| `FindingsByBundle` | all findings, first those about sources, then one group per bundle | `findings`, `bundles`, `title`, `t` |
| `FindingsByFile` | the findings of one bundle by file. Each section has the ID of `findingSectionId()`, so a page can lead to its own findings. | `findings`, `fileHref`, `t` |
| `FindingFilter` | the filter as links, every severity and every code with its count | `findings`, `value`, `href`, `t` |
| `FindingCounts` | the counts per severity in one line, such as "Errors 2 · Warnings 3" | `counts`, `t` |
| `FindingSummary` | the bundles with findings as a table, each leading to its findings | `rows`, `t` |
| `CoverageBars` | how many concepts of a bundle are described, reviewed and sourced, one bar each that opens its gaps, from `coverageOf()` of `@okfmono/okf/coverage`. Gaps are no findings. | `coverage`, `fileHref`, `t` |
| `OlderVersions` | what a reader of OKF 0.1 or 0.2 would find in a bundle, from `olderNotes()` of `@okfmono/okf/older-versions`. These notes are no findings and count nowhere. | `declared`, `checked`, `notes`, `fileHref`, `t` |

`filterFindings()` applies a `FindingFilterValue` to a list.
`WHOLE_BUNDLE` names the findings that concern no single file.

# Sources

**`SourceList`** (`sources.tsx`) shows the sources of an application and
what was read from each. It names the kind, where the source lies, the
layout, the ref and path of a repository, the fetched state, the bundles
and the last error. For a web service it also names the program that
produced the bundles and the version of each bundle. Of a token variable it shows the name and whether it
is set, never its value. It takes `results`, `locale`, `tokenSet` and `t`.

The admin changes the sources with `SourceManager`
([Accounts and settings](accounts-and-settings.md)).

# Status

`status.tsx` (client) holds the parts of a status page. The page itself
belongs to the application.

| Component | What it shows | Props |
| --- | --- | --- |
| `StatusRows` | names and values as a list, with a hint in small type below a value | `rows` |
| `ReadNowButton` | "Read now", which reads the bundles and builds the index anew, then shows the result | `action`, `t` |

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## `FindingsByFile`

![FindingsByFile in the style variant OKF](../images/components/findings-by-file.png)

![FindingsByFile in the style variant Playground](../images/components/findings-by-file-playground.png)

## `FindingFilter`

![FindingFilter in the style variant OKF](../images/components/finding-filter.png)

![FindingFilter in the style variant Playground](../images/components/finding-filter-playground.png)

## `FindingCounts`

![FindingCounts in the style variant OKF](../images/components/finding-counts.png)

![FindingCounts in the style variant Playground](../images/components/finding-counts-playground.png)

## `FindingItem`

![FindingItem in the style variant OKF](../images/components/finding-item.png)

![FindingItem in the style variant Playground](../images/components/finding-item-playground.png)

## `FindingSummary`

![FindingSummary in the style variant OKF](../images/components/finding-summary.png)

![FindingSummary in the style variant Playground](../images/components/finding-summary-playground.png)

## `SourceList`

![SourceList in the style variant OKF](../images/components/source-list.png)

![SourceList in the style variant Playground](../images/components/source-list-playground.png)

## `StatusRows`

![StatusRows in the style variant OKF](../images/components/status-rows.png)

![StatusRows in the style variant Playground](../images/components/status-rows-playground.png)

## `ReadNowButton`

![ReadNowButton in the style variant OKF](../images/components/read-now-button.png)

![ReadNowButton in the style variant Playground](../images/components/read-now-button-playground.png)

`FindingGroups` is not used by the OKF Viewer. `FindingsByBundle` shows only when a source itself has findings, which the example library has not. Neither has a picture.
