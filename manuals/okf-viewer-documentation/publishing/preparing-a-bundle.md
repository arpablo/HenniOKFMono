---
type: Guide
title: Preparing a bundle
description: What the viewer reads from your files, from the label of the cover page to images and links, and how findings tell you what to fix.
tags: [publishing, bundle, front-matter, findings]
generated: { by: claude-code/2.1.353, at: "2026-12-28T10:00:00Z" }
---

# A bundle that shows well

The viewer shows any bundle. A few small things make yours shine, from a
complete cover page to images that load and links that lead somewhere.

# The cover page

The `index.md` at the root of the bundle is its cover. Its front matter
is the label of the whole bundle.

```markdown
---
okf_version: "0.3"
title: Our coffee corner
description: Everything about the coffee machine on the second floor.
license: CC-BY-4.0
---

# Our coffee corner

![The machine](../images/machine.jpg)

* [Daily cleaning](daily-cleaning.md) - What to do every evening.
```

| What you write | Where the viewer shows it |
| --- | --- |
| `title` | the tile on the start page, the head of every page, the search |
| `description` | the tile on the start page, the agents' list of bundles |
| `okf_version` | the page of findings, which says whether the bundle conforms |
| `license` | the agents' list of bundles, so that they know what they may do with the text |
| the first image the cover links | the picture of the bundle's card. Without one the card has none |
| the list of links | the table of contents on the left |

The name of the bundle's folder becomes its **slug**, its part of every
address, such as `/bundles/coffee-corner`. Lowercase letters, digits and
hyphens make clean addresses. A zip file gives its name without `.zip`.
Choose the name before you share links, because a new name changes
every address.

# Folders and their index

Every folder of the bundle has an `index.md` without front matter that
lists its pages with a line of description each. The viewer builds the
table of contents and the order of **Previous** and **Next** from these
lists. A page that no index lists is still read and found by the search,
but readers do not meet it on their way through the bundle.

# The front matter of a page

| Key | What readers get from it |
| --- | --- |
| `title`, `description` | the head of the page and the hits of the search |
| `type` | the type chip, the type cloud, the colour in the graph, the filter of the search |
| `tags` | the tag cloud and the tag links of the page. Write them as a list, `[a, b]` |
| `generated` | who or what wrote the page and when. The time decides what "after the last change" means |
| `verified` | the trust badge. A person gives Human-reviewed, a process or team Machine-confirmed |
| `status` | Draft or Deprecated. With `superseded_by` a deprecated page leads to its successor |
| `stale_after` | the date after which the page is due for review |
| `sources` | the list **Sources** below the text, and footnotes that open it |

Mark pages honestly. A page an assistant wrote carries
`generated: { by: "process:assistant", ... }` until a person has read it
and adds `verified`. The badge then tells your readers exactly that.

# Images, files and links

- Put images and other files inside the bundle and link them with a
  relative path. The viewer serves them under `/media/<bundle>/<path>`.
  A link that leaves the bundle is a finding, and the file is not served.
- An image up to 64 pixels high that stands in a sentence or in a cell of a
  table is an icon and stays in the line. A larger one gets a line of its
  own. An admin can [change that height](../admins/extensions.md#the-height-of-icons).
- Link pages with ordinary Markdown links to their `.md` file. A link to
  a page that does not exist yet is allowed and noted as a finding of
  the lowest severity.
- A single Markdown file over 2 MB is not read, and a bundle reads at
  most 5000 Markdown files.

# Findings, your to-do list

The viewer reads every bundle and never refuses one. Whatever does not
follow OKF 0.3 becomes a **finding** with a code, a severity (error,
warning or info), the file and often the line. You see them

- on the page **Findings** of each bundle, with chips for one severity
  or one code,
- on the status page, which lists every bundle that has findings,
- through the tool `list_findings` of the MCP server, which an agent can
  use to fix your bundle for you.

A bundle with no finding of the kind that decides conformance counts as
conformant with OKF 0.3, and the page of findings says so. Readers see
the findings too, so a clean bundle also looks cared for. The bundle
**HenniOKFMono**, page "Finding codes", lists every code.

You can also check a bundle before it reaches a viewer. In a copy of the
source code, this command lists the same findings without starting the
viewer:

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

What readers make of each key is described in full in
[The reading page](../guests/reading.md),
[Trust and lifecycle](../guests/trust-and-lifecycle.md) and
[Findings](../guests/exploring.md).

> [!TIP]
> Try a bundle on your own computer before you publish it.
> `npm run viewer -- <path-to-your-bundle>` opens it at once
> ([Running the viewer](running-the-viewer.md)).
