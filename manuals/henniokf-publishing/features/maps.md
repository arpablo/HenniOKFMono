---
type: Guide
title: Maps
description: A second order of the pages of a bundle as a page of the type OKF-Map, and how readers follow it.
tags: [publishing, features, maps, extensions]
generated: { by: claude-code/2.1.347, at: "2026-12-15T11:00:00Z" }
---

# What a map is for

The folders of a bundle give one order. Often a reader needs another:
a path for beginners through a large manual, the chapters of a printed
edition, or the steps of a training. A **map** gives such an order
without moving a single file. A bundle can hold any number of maps.

# Writing a map

A map is a page whose `type` is `OKF-Map`. Its body is a list of links
to pages of the same bundle, nested where the map has chapters.

```markdown
---
type: OKF-Map
title: Your first espresso
description: The pages a new owner needs, in the order they need them.
tags: [reading-path]
generated: { by: "human:anna", at: "2026-12-15T09:00:00Z" }
---

# Your first espresso

* [Unpacking](setup/unpacking.md)
* [Filling the tank](operation/filling.md)
  * [Water hardness](operation/water-hardness.md)
* [Making espresso](operation/making-espresso.md)
```

- Only the `type` makes a page a map, not its title, tags or folder.
- Each list item begins with a link. Text after the link is allowed.
- A map may link another map. A loop of maps is a finding.
- The bundle needs no profile and no extra key.

The bundle **Extension types of the OKF Viewer**, page "Maps", is the
full specification.

# What readers see

When a bundle has maps, the bar on the left shows **Contents by** with
**Folders** and each map. A reader who chooses a map sees the table of
contents of the map, and the breadcrumb and **Previous** and **Next**
follow it. The address keeps the map, so a link to a page along a map
opens it along the same map.

![A page read along the map "Your first espresso"](../images/map-contents.png)

**Folders** goes back to the order of the folders. A map is also a page
of its own with its list, which readers can open from the contents.

Agents see maps with the tool `bundle_maps` of the MCP server.

# Findings of maps

| Code | When |
| --- | --- |
| `map-empty` | a map has no list in its body |
| `map-entry` | an item does not begin with a link, or its link leaves the bundle |
| `map-cycle` | following the maps that a map links leads back to it |

# Switching maps off

Under the gear, then **Extensions**, an admin can switch the maps off.
Then a bundle offers only its folders, a map is an ordinary page with its
list, and the tool `bundle_maps` is gone.
