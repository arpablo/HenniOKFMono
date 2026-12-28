---
type: Specification
title: Layout of a bundle
description: "A bundle names the layout it wants to be shown in with the key x-okf-viewer-layout in its root index.md."
tags: [extensions, layout, bundle]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:55:00Z" }
x-okf-scp:
  id: urn:uuid:a1b0a24d-69af-4995-94c0-5fcc7c73c56d
  revision: 1
---

# The key

A bundle MAY name a layout with the key `x-okf-viewer-layout` in the front
matter of its root `index.md`. It holds for the whole bundle.

```yaml
---
okf_version: "0.3"
title: My Cookbook
x-okf-viewer-layout: rhino
---
```

* The value is a string, the identifier of a layout of the viewer. A reader
  ignores spaces around it.
* The key names a layout and nothing else. A bundle MUST NOT expect that a
  viewer has it, and it brings no colours, fonts or rules along.
* The key on any other page has no meaning.

# What a viewer does

A viewer that has the layout SHOULD show the pages of the bundle in it, and
everything it makes from the bundle alone, such as its graph. Pages over
several bundles, such as the search, keep the layout they have.

A viewer MUST ignore the key when it does not have the layout, or when the
value is no string. That is no finding.

The layout of the bundle comes before that of a folder the bundle stands
in, before the one a reader chose, and before the general one. An operator
MAY switch the key off for the whole viewer.

# What stays as OKF says

The key is an extension key, which OKF lets every reader ignore. A bundle
with it is valid OKF, and it reads the same in any layout. So an author
SHOULD NOT write a text that needs one.
