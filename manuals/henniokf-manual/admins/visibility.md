---
type: Guide
title: Visibility of bundles
description: Which bundles guests, users and agents see.
tags: [manual, admins, guests, access, bundles]
generated: { by: claude-code/2.1.337, at: "2026-12-15T11:00:00Z" }
---

# Who sees a bundle

Every bundle of the library has one of three levels. The gear, then
**Visibility of bundles**, lists every bundle with its level.

| Level | Who sees the bundle |
| --- | --- |
| Everyone | guests, users, agents and admins |
| Signed-in accounts | users, agents and admins, not guests |
| Admins only | only admins |

A new bundle starts at **Everyone**. Choose a level for each bundle you
want to restrict and press **Save**. The change applies with the next page
anyone opens. Users and agents always see the same bundles. As an admin
you see every bundle, whatever its level.

# What a hidden bundle means

For someone who may not see a bundle, it is not there. The start page,
the folders, the search, the tags, the types, the graph and the concept
pages leave it out. Its pages and files answer "not found", also when
someone types their address. An agent finds nothing of it over MCP, and
its skills are missing from the plugins. A page of another bundle that
embeds one of its pages shows the embed as unresolved.

Comments, ratings and saved pages on a hidden bundle stay stored. Nobody
who may not see the bundle sees them, and they come back when you make
the bundle visible again.

# Where it is kept

The levels stand in the file `visibility.json` in the data directory of
the viewer, next to `access.json`. It belongs in the backup with the rest
of it. A bundle keeps its level when its slug changes, since the file
names a bundle by its source and directory.
