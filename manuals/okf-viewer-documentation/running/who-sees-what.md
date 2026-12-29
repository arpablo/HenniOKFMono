---
type: Guide
title: Who sees what
description: Which bundles guests, users and agents see, and whether guests read comments and choose a layout.
tags: [visibility, access]
generated: { by: claude-code/2.1.358, at: "2026-12-29T11:50:00Z" }
---

# Open by default, hidden where you decide

A new bundle is seen by everyone. Whatever a source brings into the
library reaches readers at once, except a bundle from a web service, which
waits with the admins until you release it. You hide a bundle from guests or from
everyone but the admins, and decide on a second page whether guests read
comments and choose a layout. A strict viewer turns this round
([A strict viewer](#a-strict-viewer)): there a new bundle waits with the
admins until you release it.

# Who sees a bundle

Every bundle of the library has one of three levels. The gear, then
**Visibility of bundles**, lists every bundle with its level.

![The visibility of bundles, one bundle set to Admins only](../images/visibility.png)

| Level | Who sees the bundle |
| --- | --- |
| Everyone | guests, users, agents and admins |
| Signed-in accounts | users, agents and admins, not guests |
| Admins only | only admins |

A new bundle starts at **Everyone**. Choose **Signed-in accounts** or
**Admins only** for each bundle you want to hide and press **Save**. The
change applies with the next page anyone opens. A bundle that comes
later, from a new source or a new folder in a repository, starts at
Everyone too. A bundle from a web service starts at **Admins only**,
because the service adds it without asking you
([Web services](other-sources.md#a-web-service)). Users and agents always see the same bundles. As an admin
you see every bundle, whatever its level.

# A strict viewer

When nothing should reach a reader before you have looked at it, start
the viewer with the setting `OKF_VISIBILITY_STRICT=true`
([Settings](../reference/settings.md)). A new bundle then starts
at **Admins only**, and you release it to everyone or to signed-in
accounts. The page **Visibility of bundles** says when the viewer is
strict. A level you have saved stays as it is when you switch the
setting on or off. Only the bundles you have never saved change with it.

# What a hidden bundle means

For someone who may not see a bundle, it is not there. The start page,
the folders, the search, the tags, the types, the graph and the concept
pages leave it out. Its pages and files answer "not found", also when
someone types their address. An agent finds nothing of it over MCP, and
its plugins are missing. So is a plugin of another bundle that takes a
skill or a reference from it, because a plugin is one download
([Approving plugins](approving-plugins.md)). A page of another bundle that
embeds one of its pages shows the embed as unresolved.

What a reader took along before stays with them. An
[e-book](../reading/maps.md#a-map-as-an-e-book) of a map stays readable after you hide its bundle.

Comments and ratings on a hidden bundle stay stored. Nobody
who may not see the bundle sees them, and they come back when you make
the bundle visible again.

# Where it is kept

The levels stand in the file `visibility.json` in the data directory of
the viewer, next to `access.json`. It belongs in the backup with the rest
of it. A bundle keeps its level when its slug changes, since the file
names a bundle by its source and directory.

When the file cannot be read, the viewer shows every bundle to the
admins only, until the file is in order again.

# What guests may

A guest reads every bundle at the level Everyone, without signing in
([Who sees a bundle](#who-sees-a-bundle)). Two more things are
left to you. The gear, then **Viewer Configuration**, shows them in its
section **Guests**, each with a switch.

| Switch | What a guest may then |
| --- | --- |
| Read comments | see the speech bubbles, the threads of a page and the list **Comments**, without writing |
| Choose a layout | choose one of the layouts for their browser ([Your own layout](../taking-part/layout.md)) |

Both are off at first: only signed-in accounts may. The toggle of a
row lets guests do it too, or takes it back. The
change applies with the next page a guest opens.

# What stays the same

- A guest never writes or answers a comment. Open the comments to guests when
  the discussion is part of what you publish. The dialog of a place says
  "Sign in to write a comment".
- Every signed-in account sees every comment and may choose a layout for
  itself, whatever the switches say.
- When you take back the choice of a layout, a guest who chose one sees
  the layout for everyone again.

The switches stand in the file `access.json` in the data directory of
the viewer, which belongs in the backup with the rest of it.
