---
type: Guide
title: Findings
description: What the viewer notes when a bundle breaks a rule of OKF, where to read it, and how to check a bundle without the viewer.
tags: [findings, conformance, check-bundle]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What a finding is

A **finding** notes what in a bundle does not follow OKF 0.3. It has a
code, a severity (error, warning or info), the file and often the line. The
viewer never refuses a bundle and never hides a page because of a finding.
Use the findings as the to-do list for your bundle.

# Where to read them

- The page **Findings** of each bundle, from its start page. It says whether
  the bundle conforms with OKF 0.3 and lists the findings by file. The chips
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

# After a change

A push that breaks a link or a front matter shows up as a finding as soon as
the viewer has [read the change](../running/when-a-change-shows.md). Look at
the page after larger changes.

# Checking without the viewer

In a copy of the source code, this command lists the same findings before a
bundle reaches a viewer.

```bash
npm run check-bundle -- <path-to-your-bundle>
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
| 2 | nothing to check, such as a wrong path or a damaged zip file |

With `--fail-on warning` a warning counts too. `--fail-on info` counts
every finding and `--fail-on never` none. `--json` gives the findings as
JSON for another program.
