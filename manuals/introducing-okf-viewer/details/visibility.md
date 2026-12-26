---
type: Guide
title: Visibility of bundles
description: The three levels of visibility of a bundle, what a hidden bundle means for guests, users and agents, and what guests may do beyond reading.
tags: [visibility, access, guests, bundles, admin]
generated: { by: claude-code/2.1.358, at: "2026-12-26T12:54:00Z" }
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

A new bundle starts at Everyone. An admin hides it here, at Signed-in
accounts or at Admins only. Users and agents always see the same
bundles, and an admin sees every bundle. A change applies with the next
page anyone opens.

With the setting `OKF_VISIBILITY_STRICT=true` the viewer is strict. A new
bundle then starts at Admins only, and guests, users and agents see it
once an admin releases it. A level an admin saved stays as it is when
the setting changes.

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

When the file cannot be read, every bundle is seen by the admins only
until it is in order again.

# What guests may beyond reading

Two switches at `/settings/access` decide what guests may do beyond
reading. Both are off at first.

| Switch | What a guest may then |
| --- | --- |
| Read comments | see the comments of a page and the list of comments, without writing |
| Choose a layout | choose one of the layouts for their browser |

A guest never writes or answers a comment. Every signed-in account sees
every comment and may choose a layout for itself.

Back to [part 4](../roles-and-visibility.md).
