---
type: Guide
title: Maps
description: "How a map of the type OKF-Map gives a bundle a reading order beside its folders, and how a reader follows it."
tags: [extensions, maps, navigation]
generated: { by: claude-code/2.1.345, at: "2026-12-11T14:00:00Z" }
---

# What a map is

A [map](../glossary.md#map) is a page of the type `OKF-Map`. Its body
is a nested list of links to pages of its bundle, in the order a reader
should take them. A bundle may have several maps, such as one for the
first day and one for the care of a machine.

```markdown
---
type: OKF-Map
title: Your first espresso
description: The pages to read from unpacking the machine to the first cup.
---

* [Basic safety instructions](safety/basic-safety-instructions.md)
* [Unpacking and setting up](setup/index.md)
  * [Placing the machine](setup/placing-the-machine.md)
  * [Filling the water tank](setup/filling-the-water-tank.md)
```

Any OKF reader shows a map as a page with a list of working links.

![The map Your first espresso with the type OKF-Map and a nested list of links to the pages in reading order](../images/ext-map-page.png)

# Following a map

When a bundle has a map, the bar on the left offers **Contents by**,
with the folders and each map. Choose the map, and the table of
contents, the breadcrumb and **Previous** and **Next** follow it.
**Folders** leads back.

![The page First use read along the map. The bar on the left shows Contents by with the map chosen, and the table of contents follows the reading path](../images/ext-contents-by-map.png)

# Findings

A map without a list of links, an entry that leads nowhere and maps that
lead into each other in a circle become findings of the bundle.

# While it is off

A bundle offers only its folders as contents, and a map is an ordinary
page. The tool `bundle_maps` of MCP is gone.
