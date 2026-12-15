---
type: Guide
title: Findings
description: The page of findings of a bundle, the conformance with OKF 0.3, the findings on the status page and for agents, and the most frequent findings with their fix.
tags: [publishing, features, findings, conformance]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What a finding is

The viewer reads every bundle and never refuses one. Whatever in a bundle
does not follow OKF 0.3, or cannot be shown as it is meant, becomes a
**finding**. A finding has a code, a severity, the file, often the line,
and a sentence in the language of the reader.

| Severity | Meaning |
| --- | --- |
| error | the viewer could not read a part as OKF wants it, such as front matter it cannot parse |
| warning | something is read, but not as the author probably meant it |
| info | a hint, such as a link to a page that is not written yet |

A bundle without any finding of the codes that decide conformance is
**conformant with OKF 0.3**. Other findings do not change that.

# Where findings show

- **The page Findings of a bundle.** The bar of the bundle leads there,
  and a line above the contents counts errors, warnings and infos. The
  page says whether the bundle conforms, lists the findings by file, and
  offers chips that keep one severity or one code. The name of a file
  leads to its page.
- **On a page.** A page that has findings names their number under its
  title and leads to its own section of the list.
- **The page about the viewer.** It lists every bundle with its
  conformance and the bundles that have findings.
- **The status page**, for the admin, with the findings of the sources
  themselves, such as a repository that could not be fetched.
- **The tool `list_findings`** of the MCP server, by severity, code or
  page, so that an agent can fix a bundle for you.

![The findings of a bundle](../images/findings.png)

Readers see the findings too. A clean bundle shows them a library that
is cared for.

# Frequent findings and their fix

| Code | Means | Fix |
| --- | --- | --- |
| `front-matter` | the YAML at the top cannot be read | check quotes and indentation, and quote values with a colon |
| `index-missing` | the bundle has no `index.md` at its root | add the cover page |
| `okf-version-missing` | the cover does not declare `okf_version` | add `okf_version: "0.3"` |
| `index-front-matter` | an `index.md` below the root has front matter | remove it, only the cover has a label |
| `tags-scalar` | `tags` is a string, not a list | write `tags: [a, b]` |
| `timestamp-date-only` | a time has no time of day | write `2026-12-15T09:00:00Z` |
| `actor-malformed` | `by` names no actor that can be read | write `human:anna` or `process:assistant` |
| `superseded-not-deprecated` | a page names a successor but is not deprecated | add `status: deprecated` or remove `superseded_by` |
| `link-broken` | a link leads to a page that does not exist yet | write the page or fix the path |
| `media-missing` | an image or file is linked but missing | add the file to the bundle |
| `path-outside` | a path leaves the bundle | copy the file into the bundle |

The extensions have findings of their own, such as `map-entry` for a
map whose entry is no link or `hazard-level` for a hazard without a
level. They are reported only while the extension is on and never decide
conformance. The bundle **HenniOKFMono**, page "Finding codes", lists
every code with its rule.

# Working with findings

1. Try a bundle on your own computer before you publish it
   (`npm run viewer -- <path>`), and read its page of findings.
2. After a larger change, look at the page again, or let an agent read
   `list_findings` and propose fixes.
3. Fix the source, never the viewer. A push reaches the viewer within a
   minute, and the finding disappears.
