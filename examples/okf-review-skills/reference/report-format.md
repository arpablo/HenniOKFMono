---
type: Reference
title: The form of a report
description: How a review of this bundle reports. One line with the result, then the findings by file with line, code, severity and a proposal.
tags: [reference, report, review]
generated: { by: claude-code/2.1.339, at: "2026-12-10T13:00:00Z" }
x-okf-scp:
  id: urn:uuid:5664cd43-780e-4d9c-9e2e-a31f3a8cf3c6
  revision: 1
---

# The form of a report

Every review of this bundle ends with a report in this form. One form
for all three lets a reader compare them and lets a second agent work
through the findings.

## The parts

1. **The result in one line.** What was reviewed, against what, and the
   outcome. For OKF the outcome is "conformant" or "not conformant".
   Then the number of findings by severity.
2. **Where the findings come from.** The files on the disk, or the tool
   `list_findings` of a viewer. Name what you could not check.
3. **The findings by file,** in the order of the paths. Findings that
   concern the bundle as a whole come first.
4. **What to do next,** in one or two sentences. Leave it out when there
   is no finding.

## A finding

A finding is one row with five parts.

| Part | Content |
| --- | --- |
| Line | the line of the file, or nothing when the finding concerns the whole file |
| Severity | `error`, `warning` or `info` |
| Code | the finding code of the checklist, or the name of the writing rule |
| What | what stands there, in a few words or as a short quotation |
| Proposal | what would correct it |

The severities follow OKF. An error breaks a rule that a producer must
keep. A warning breaks a rule a producer should keep. An info is a
remark.

## An example

```markdown
**Bundle `handbook` against OKF 0.3: not conformant.** 1 error, 2 warnings, 1 info.
Read from the files on the disk, 42 pages.

### log.md

| Line | Severity | Code | What | Proposal |
| --- | --- | --- | --- | --- |
| 9 | error | `log-date` | heading "## March 2026" | write the date as `## 2026-03-14` |

### setup/install.md

| Line | Severity | Code | What | Proposal |
| --- | --- | --- | --- | --- |
| 4 | warning | `tags-scalar` | `tags: setup` | write a list, `tags: [setup]` |
| 6 | warning | `timestamp-date-only` | `generated.at: 2026-03-01` | add the time of day, `"2026-03-01T09:00:00Z"` |
| 31 | info | `link-broken` | link to `upgrade.md` | write the page or remove the link |

The error in `log.md` decides conformance. Shall I correct the four findings?
```

## Rules

* Report every finding once. The same breach on ten lines is ten rows.
  From twenty rows of one code in one file, give the first five and the
  count.
* Quote at most a few words. Never quote a key, a password or a token.
* A review without findings says so in its first line and ends there.
