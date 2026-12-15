---
type: Guide
title: Guests
description: Whether guests, who are not signed in, see the comments and choose a layout.
tags: [manual, admins, guests, comments, layout]
generated: { by: claude-code/2.1.337, at: "2026-12-13T10:00:00Z" }
---

# What guests may

A guest reads every bundle without signing in, unless you hide a bundle
from guests ([Visibility of bundles](visibility.md)). Two more things are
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
