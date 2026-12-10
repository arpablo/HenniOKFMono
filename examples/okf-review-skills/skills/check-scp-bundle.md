---
type: Skill
title: Check a bundle against the Structured Concept Profile
description: Use when a bundle declares the OKF Structured Concept Profile (the block x-okf-scp) and its concept ids, revisions, languages, roles, maps or relations should be checked, or when the profile is added to a bundle. Reports the findings of the profile with code and severity, without changing the bundle.
tags: [skill, profile, conformance, review]
generated: { by: claude-code/2.1.339, at: "2026-12-10T13:00:00Z" }
x-okf-scp:
  id: urn:uuid:c993d492-f73a-47c5-99dc-36137bd891c1
  revision: 1
  role: skill
  relations:
    requires:
      - ../reference/scp-checklist.md
      - ../reference/report-format.md
    see-also: check-okf-bundle.md
---

# Check a bundle against the Structured Concept Profile

You review a bundle that uses the OKF Structured Concept Profile, draft
0.1, and report what does not follow the profile. The profile adds one
block to the front matter, `x-okf-scp`, with a concept id, a revision, a
language, a role and relations. Its specification decides. The
[checklist of the profile](../reference/scp-checklist.md) names its rules
in short, each with a finding code and a severity.

## Rules of the review

* Change no file of the bundle. You read and report.
* A finding of the profile never decides whether the bundle is
  conformant with OKF. Say so when the user asks about conformance.
* A concept without a concept id is allowed. A missing id is no
  finding.
* Never propose an id you made up. A new id is a freshly generated
  UUID, such as from `python3 -c 'import uuid; print(uuid.uuid4())'`.

## 1. See whether the profile applies

Read the front matter of the root `index.md`. The bundle uses the
profile when it has the key `x-okf-scp` with a key `profile` in it.

Without that declaration the profile does not apply. A block
`x-okf-scp` on a page is then an ordinary extension key. Report that the
bundle does not declare the profile, and stop.

## 2. Take the findings of a viewer, if there is one

When an OKF Viewer shows the bundle and you have the tools of its MCP
server, call `list_findings` for the bundle and keep the codes that
start with `scp-`. The viewer also compares the bundle with the other
bundles it shows, which you cannot do from one folder. Then go on with
step 4.

## 3. Else go through the files

Without a viewer, go through the
[checklist](../reference/scp-checklist.md) in its order.

1. Check the block of the root.
2. Read the block of every page. Keep a table of id, language, revision,
   role and file as you go.
3. Look for an id that two concepts of the same language share.
4. Check every relation and its target.
5. Check every map, and the skills and plugins.
6. Compare translations in the bundle by their revisions.

Three checks need more than one folder. Copies of a concept in another
bundle, a revision that went down since an earlier reading, and
translations in a parallel bundle. Check them when the user gives you
the other bundle or the earlier state, such as a Git history. Else name
them in the report as not checked.

## 4. Report

Write the report in [the form of a report](../reference/report-format.md).
Its first line names the number of findings by severity. Add one line
that says what you could not check.

## 5. After the report

Correct something only when the user asks for it. Keep every id that
stands. Raise a revision only when the meaning of the page changes, and
never for a correction of the block alone. Add an entry to the `log.md`
of the bundle and run the review again.

The profile leaves the rules of OKF as they are. Review the bundle
against OKF as well, with the skill
[Check a bundle against OKF](check-okf-bundle.md).
