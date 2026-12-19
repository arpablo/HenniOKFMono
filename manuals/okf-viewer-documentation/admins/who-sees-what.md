---
type: Guide
title: Who sees what
description: Which bundles guests, users and agents see, and whether guests read comments and choose a layout.
tags: [admins, visibility, guests, access]
generated: { by: claude-code/2.1.353, at: "2026-12-19T15:45:00Z" }
---

# Closed by default, open where you release it

A new bundle is seen by the admins only. Nothing a source brings into
the library reaches a reader before you have looked at it. You release
each bundle to everyone or to signed-in accounts, and decide on a second
page whether guests read comments and choose a layout.

# Who sees a bundle

Every bundle of the library has one of three levels. The gear, then
**Visibility of bundles**, lists every bundle with its level.

![The visibility of bundles, one bundle set to Admins only](../images/visibility.png)

| Level | Who sees the bundle |
| --- | --- |
| Everyone | guests, users, agents and admins |
| Signed-in accounts | users, agents and admins, not guests |
| Admins only | only admins |

A new bundle starts at **Admins only**. Choose **Everyone** or
**Signed-in accounts** for each bundle you want to release and press
**Save**. The change applies with the next page anyone opens. A bundle
that comes later, from a new source or a new folder in a repository,
waits at Admins only until you release it too. Users and agents always see the same bundles. As an admin
you see every bundle, whatever its level.

# What a hidden bundle means

For someone who may not see a bundle, it is not there. The start page,
the folders, the search, the tags, the types, the graph and the concept
pages leave it out. Its pages and files answer "not found", also when
someone types their address. An agent finds nothing of it over MCP, and
its skills are missing from the plugins. A page of another bundle that
embeds one of its pages shows the embed as unresolved.

Comments and ratings on a hidden bundle stay stored. Nobody
who may not see the bundle sees them, and they come back when you make
the bundle visible again.

# Where it is kept

The levels stand in the file `visibility.json` in the data directory of
the viewer, next to `access.json`. It belongs in the backup with the rest
of it. A bundle keeps its level when its slug changes, since the file
names a bundle by its source and directory.

A viewer that ran before Admins only became the start keeps its bundles
as readers knew them. At its first start with the new rule it writes the
level of each bundle it holds into the file, Everyone where you had set
nothing. Only the bundles that come after that start at Admins only.

# What guests may

A guest reads every bundle you released to everyone, without signing in
([Who sees a bundle](#who-sees-a-bundle)). Two more things are
left to you. The gear, then **Guests**, shows them, each with a switch.

| Switch | What a guest may then |
| --- | --- |
| Read comments | see the speech bubbles, the threads of a page and the list **Comments**, without writing |
| Choose a layout | choose one of the layouts for their browser ([Your own layout](../users/layout.md)) |

Both are off at first: only signed-in accounts may. **Allow guests**
switches one on, **Only signed-in accounts** switches it off again. The
change applies with the next page a guest opens.

# What stays the same

- A guest never writes or answers a comment. The dialog of a place says
  "Sign in to write a comment".
- Every signed-in account sees every comment and may choose a layout for
  itself, whatever the switches say.
- When you take back the choice of a layout, a guest who chose one sees
  the layout for everyone again.

The switches stand in the file `access.json` in the data directory of
the viewer, which belongs in the backup with the rest of it.
