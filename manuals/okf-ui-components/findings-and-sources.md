---
type: Reference
title: Findings, sources and status
description: "The components that show what the reading core found in a bundle, which sources an application reads and the state of an instance, with the button that reads the bundles anew."
tags: [components, findings, sources, status, reference]
generated: { by: claude-code/2.1.353, at: "2026-12-20T15:00:00Z" }
---

# Findings

The findings come from the reading core, `@okfmono/okf/findings`. Their
text is English and stays so. The labels of their codes stand in both
label sets. All components come from `findings.tsx` and render on the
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

`filterFindings()` applies a `FindingFilterValue` to a list.
`WHOLE_BUNDLE` names the findings that concern no single file.

# Sources

**`SourceList`** (`sources.tsx`) shows the sources of an application and
what was read from each. It names the kind, where the source lies, the
layout, the ref and path of a repository, the fetched state, the bundles
and the last error. Of a token variable it shows the name and whether it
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
