---
type: OKF-Skill
title: Check a bundle against OKF
description: Use when someone asks whether a folder of Markdown pages or a bundle follows the Open Knowledge Format 0.3, or before a bundle is published or handed over. Checks the files against the rules of OKF and reports the findings with code and severity, without changing the bundle.
tags: [skill, okf, conformance, review]
generated: { by: claude-code/2.1.358, at: "2026-12-29T14:30:00Z" }
x-okf-scp:
  id: urn:uuid:85450ed9-3291-4d0f-87bb-854d4a1b42e2
  revision: 4
  relations:
    requires:
      - ../reference/okf-checklist.md
      - ../reference/report-format.md
---

# Check a bundle against OKF

You review a bundle in the Open Knowledge Format, version 0.3, and
report what does not follow the format. The standard at https://okf.md
decides. The [checklist of OKF 0.3](../reference/okf-checklist.md) names
its rules in short, each with a finding code and a severity.

## Rules of the review

* Change no file of the bundle. You read and report.
* Reject nothing. A bundle with findings is still a bundle. Whatever
  does not follow a rule becomes a finding.
* Report only what you have seen in a file. Name the file and the line.
* When a rule is unclear to you, read its section of the standard. Do
  not guess.

## 1. Find the bundle

Ask for the folder when the user has not named one. The root of a bundle
is the folder whose `index.md` has front matter. A bundle without a
root `index.md` is still a bundle. Then the folder the user names is
the root.

Leave out every file and folder whose name starts with a dot. They are
not part of the bundle.

## 2. Let a program find the findings, if there is one

A program misses less than reading does. Use the first of these two ways
that you have, then go on with step 4.

When you have a copy of the source code of the OKF Viewer with its
packages installed and Node.js 22.18 or newer, let its command check the
folder. Run it in the root of that copy.

```bash
npm run check-bundle -- <path to the bundle> --fail-on never
```

It reads the files as they are now and lists every finding with its
code, severity, file and line, by the same rules as a viewer.

When an OKF Viewer shows the bundle and you have the tools of its MCP
server, call `list_findings` for the bundle. One answer holds at most 500
findings, and `total` says how many there are. Narrow the call with
`severity`, `code` or `route` to get the rest. The viewer may show an
older state of the bundle than the folder on your disk.

In both ways leave out the codes that start with `scp-`. They belong to
the profile. Say in the report where the findings come from. Look up the
meaning of a code in the checklist.

## 3. Else go through the files

Without such a program, go through the
[checklist](../reference/okf-checklist.md) in its order.

1. List the files. Sort them into the root index, the other `index.md`
   files, the `log.md` files, the other Markdown files and the assets.
2. Check the reserved files.
3. Read the front matter of every other Markdown file and check it.
4. Check provenance, trust and lifecycle of every concept.
5. Resolve every link, image and path field.
6. Check every concept of the type `Attested Computation`.
7. Check every concept of the type `OKF-Map`, `OKF-Hazard`,
   `OKF-Typedef`, `OKF-Tagdef`, `OKF-Skill` or `OKF-Plugin`.
8. Search for links with the title `embed` and check each.

In a large bundle, work folder by folder and keep a list of findings as
you go. Do not stop at the first finding.

## 4. Report

Write the report in [the form of a report](../reference/report-format.md).
Its first line says whether the bundle is conformant with OKF 0.3. That
depends only on the findings the checklist marks as deciding. A bundle
with twenty warnings can be conformant.

## 5. After the report

Correct something only when the user asks for it. Then change as little
as possible, keep every key and value you do not correct, and add an
entry to the `log.md` of the bundle. Run the review again and report
what is left.

A bundle that declares the OKF Structured Concept Profile has more
rules. The skill "Check a bundle against the Structured Concept Profile"
of this bundle reviews them.
