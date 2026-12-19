---
type: Guide
title: Visibility of bundles
description: The three levels of visibility of a bundle, what a hidden bundle means for guests, users and agents, and what guests may do beyond reading.
tags: [visibility, access, guests, bundles, admin]
generated: { by: claude-code/2.1.353, at: "2026-12-19T15:00:00Z" }
---

# Three levels

Every bundle of the library has a [level of visibility](../glossary.md#visibility).
An admin chooses it at `/settings/visibility`, under the gear and
"Visibility of bundles", and saves all levels with one button.

| Level | Who sees the bundle |
| --- | --- |
| Everyone | guests, users, agents and admins |
| Signed-in accounts | users, agents and admins, but no guests |
| Admins only | only admins |

![The visibility of bundles, one bundle set to Admins only](../images/visibility.png)

A new bundle starts at Admins only. Guests, users and agents see it once
an admin releases it here, at Everyone or at Signed-in accounts. Users
and agents always see the same bundles, and an admin sees every bundle.
A change applies with the next page anyone opens.

# What hidden means

For someone who may not see a bundle, it does not exist. The start page,
the folders, the search, the tags, the types, the graph and the concept
pages leave it out. Its pages and files answer "not found", also at their
address. An agent finds nothing of it over [MCP](../glossary.md#mcp), and
its skills are missing from the plugins. An embed of one of its pages in
another bundle stays unresolved.

Comments and ratings on a hidden bundle stay stored. They
come back when the bundle is visible again.

# Where the levels are kept

The levels stand in the file `visibility.json` in the data directory of
the viewer. It names a bundle by its source and directory, so a bundle
keeps its level when its slug changes. The file belongs in the backup.

A viewer from the time when Everyone was the start keeps its bundles
visible as they were: at its first start with the new rule it writes the
level of each bundle it holds into the file, Everyone where nothing was
set. Only the bundles that come later start at Admins only.

# What guests may beyond reading

Two switches at `/settings/access` decide what guests may do beyond
reading. Both are off at first.

| Switch | What a guest may then |
| --- | --- |
| Read comments | see the comments of a page and the list of comments, without writing |
| Choose a layout | choose one of the layouts for their browser |

A guest never writes or answers a comment. Every signed-in account sees
every comment and may choose a layout for itself.

Back to [part 3](../roles-and-visibility.md).
