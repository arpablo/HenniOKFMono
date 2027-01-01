---
type: Guide
title: Tiles, their pictures and frames
description: Give folders and bundles a standard picture and put a picture frame around the tiles.
tags: [layouts, tiles, images, frames]
generated: { by: claude-code/2.1.358, at: "2027-01-01T12:00:00Z" }
---

# The standard pictures

A folder or a bundle without an image of its own shows the picture of the
layout. There is one for each:

```json
"credits": "Made for this layout and free to publish.",
"images": {
  "folder-tile": { "file": "folder.webp" },
  "bundle-tile": { "file": "bundle.webp" }
}
```

Both are WebP files of the form 3:2, 720 pixels wide or more. How to make one is
told in step 5 of [Create a layout by hand](by-hand.md).

An image that belongs to the folder or the bundle always wins, in every layout.

## Letters over the picture of a bundle

Two letters from the title stand at the bottom left of `bundle-tile`, so that
bundles stay easy to tell apart. Choose a picture that is light and calm there. The
letters have the colour of a title, and a soft veil lies behind them.

For a dark picture turn both around in `layout.css`:

```css
:root[data-style="gallery"] .okf-cover__art > .okf-picture + span {
  color: #ffffff;
  background: linear-gradient(to top right, #000000b0, transparent 60%);
}
```

With `"bundle-tile": null` a bundle shows a coloured ground with its letters
instead, as in Playground. The same picture stands large on the start
page of the bundle.

# A frame around the tiles

`frame` in `layout.json` puts a frame around every tile of the start page, of a
folder and of the settings. In the settings it takes the place of the fine
lines.

```json
"frame": {
  "around": "picture",
  "width": 10,
  "color": "#23272e",
  "mat": 14,
  "matColor": "#ffffff",
  "radius": 2,
  "shadow": "deep"
}
```

![Tiles with a dark frame and a white mat around each picture, the text below](../images/gallery-picture-frame.jpg)

With `"around": "tile"` the frame holds the text too:

![The same tiles with the frame around picture and text together](../images/gallery-tile-frame.jpg)

`mat` is the space between the frame and the picture. `around`, `width` and
`color` are needed, everything else can stay out. Without `frame` the tiles stay
as in OKF. The limits of each key stand in
[All keys, places and rules](reference.md#the-frame-of-the-tiles).

Three looks to begin with:

| Look | Values |
| --- | --- |
| Gallery | the example above |
| Thin metal | `width` 2, `color` `#9aa3ad`, `mat` 10, `shadow` `soft` |
| Walnut | `width` 14, `color` `#5a3b28`, `mat` 0, `shadow` `deep` |

Text in a frame around the whole tile stands on `matColor`, so the check
computes its contrast there. For more, such as wood grain or two lines, write
rules in `layout.css` for `.okf-tile`, `.okf-cover`, `.okf-settings-tile` and
`.okf-settings-tile__picture`.

# Small tiles

A visitor makes the tiles smaller with the slider of the start page. At the
full size only the rules of the layout count. Below it `home.css` of the
viewer sets the gap and the size of the text. Each tile then stands in a
container named `okf-tile`, and a layout can give a small tile less room
around its text:

```css
@container okf-tile (width < 12.5rem) {
  :root[data-style="harbour"] .okf-tile {
    padding: 0.45rem;
  }
}
```

Playground and Cortex do so. Look at a new layout with the slider at both ends.
