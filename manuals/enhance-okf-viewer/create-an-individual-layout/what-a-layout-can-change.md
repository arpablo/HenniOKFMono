---
type: Guide
title: What a layout can change
description: The parts of a layout, what it takes from OKF, and when the editor in the browser is enough.
tags: [layouts, theming, getting-started]
generated: { by: claude-code/2.1.358, at: "2026-12-25T11:30:00Z" }
---

# Do you need a layout?

The viewer has two ways to a look of your own. Try the easier one first.

| You want | Take |
| --- | --- |
| other colours, fonts, corners and badges, your name in the header | the editor in the browser |
| pictures and font files of your own, a frame around the tiles, or heads in another form | a layout in the code |

An admin finds the editor behind the gear, under **Layout** and then
**Customize the layout**. It needs no code. The rest of this section is about
the second way.

# What a layout is made of

A layout is a folder in `apps/bundle-viewer/layouts/`. Its name is the
identifier of the layout.

```text
apps/bundle-viewer/layouts/harbour/
  layout.json     the name, the colours, the fonts and the measures
  layout.css      rules for what a value cannot express
  images/         the pictures
  fonts/          font files, if the layout brings its own
```

Only `layout.json` is needed. A layout holds no program code, so it cannot
break a function of the viewer.

# OKF is the ground

The layout OKF names every value and every picture that the viewer needs. Your
layout names only what is different. The rest comes from OKF, now and after
every update of the viewer.

![The start page in the layout OKF, with a white header and a photo of steel folders](../images/start-okf.jpg)

This is why a layout can begin very small. One with nothing but a name looks
like OKF, and one with a single new colour works too.

# What stays as it is

- **The content.** A layout never hides or changes what a page says.
- **The safety messages.** Their colours are fixed, so that a warning looks
  like a warning everywhere. They need a light ground, and therefore a layout
  with dark pages is not possible. A dark header is.
- **The images of folders and bundles.** The image that someone set for a
  folder, and the cover of a bundle, win over the pictures of the layout.

# Fonts and tiles

A layout can bring any font whose licence allows it, as
[Bring your own font](fonts.md) shows. Its standard pictures for folders and bundles and a frame
around the tiles are told in
[Tiles, their pictures and frames](tiles-and-frames.md).

# Choose your way

By hand you learn what each part does, and small changes are quick. An agent
is faster when you want a whole look with pictures. Both ways end with the
same folder and the same check, so you can begin with one and go on with the
other.

- [Create a layout by hand](by-hand.md)
- [Create a layout with AI](with-ai.md)

The complete list of keys, places and rules is on the page Making a layout of
the bundle UI components of the OKF Viewer. In the repository it is the file
`manuals/okf-ui-components/layouts.md`.
