---
type: Tutorial
title: Create a layout by hand
description: Build the layout Harbour step by step, with values, a drawing and a few rules.
tags: [tutorial, layouts, css, images]
generated: { by: claude-code/2.1.358, at: "2026-12-25T11:30:00Z" }
---

# What you build

You build Harbour, a calm layout with a deep blue header, titles in a serif
and brass on the tiles. Each step ends with something you can see.

![The start page in Harbour with a dark blue header, an anchor as its mark and a brass edge above every tile](../images/harbour-start.jpg)

# Step 1, get the viewer

Clone the repository, install it and begin a branch for your work.

```bash
git clone https://github.com/arpablo/HenniOKFMono.git
cd HenniOKFMono
npm ci
git switch -c layout-harbour
```

All commands below run in this folder.

# Step 2, begin with the template

```bash
npm run new-layout -- harbour "Harbour"
```

The first word is the identifier. Write it in lowercase, with hyphens between
words. It never changes later, because the settings remember it. The name in
quotes is what people see.

The command makes the folder `apps/bundle-viewer/layouts/harbour/` with a
`layout.json` and a `layout.css`. So far it looks like OKF.

# Step 3, set the values

Open `layout.json` and replace its content:

```json
{
  "interface": 1,
  "id": "harbour",
  "name": "Harbour",
  "description": {
    "en": "Calm like a harbour in the morning, with a deep blue header and brass on the tiles.",
    "de": "Ruhig wie ein Hafen am Morgen, mit tiefblauer Kopfzeile und Messing an den Kacheln."
  },
  "colors": {
    "canvas": "#fbfaf6",
    "surface": "#f1efe7",
    "line": "#d9d5c8",
    "ink": "#12293d",
    "accent": "#0b6478",
    "accentHover": "#084c5c",
    "accentSoft": "#dcecef",
    "header": "#12293d",
    "headerInk": "#ffffff",
    "headerMuted": "#b9c7d3",
    "headerAccent": "#e3b65b"
  },
  "fonts": {
    "heading": "georgia"
  },
  "measures": {
    "radius": 4
  },
  "presets": {
    "buttonShape": "square"
  }
}
```

The description stands on the card of the layout, so it exists in English and
in German. These are the colours you will change most:

| Key | What it colours |
| --- | --- |
| `canvas`, `surface`, `line` | the page, calm boxes, lines and frames |
| `ink` | titles, and the ground of the head of the start page |
| `accent`, `accentHover`, `accentSoft` | links and buttons, the same under the pointer, soft grounds |
| `header`, `headerInk`, `headerMuted`, `headerAccent` | the header and what stands on it |

The head of the start page carries white text, so `ink` has to be dark.
`radius` is the largest corner in pixels.

Delete `layout.css` for now. It comes back in step 6.

# Step 4, check and look

```bash
npm run layouts
OKF_STYLE=harbour npm run viewer
```

The first command checks the layout and adds it to the viewer. The second
starts the viewer with the example bundles. Open `http://localhost:3382`.
In a new browser the welcome page comes first, and **Open library** leads to
the start page.

![The start page with the values of Harbour, still with the mark and the tiles of OKF](../images/harbour-values.jpg)

Leave the viewer running and use a second terminal. After a change in
`layout.json` run `npm run layouts` again.

`OKF_STYLE` applies only as long as no admin has chosen a layout. If you still
see another one, choose Harbour in the settings under **Layout**.

## When the check says no

The check names the layout, the file and the fault. With a paler accent such
as `#5fa8b8` it says:

```text
harbour: layout.json: accent on canvas has a contrast of 2.58:1
harbour: layout.json: accent on surface has a contrast of 2.34:1
```

Text needs a contrast of at least 4.5:1, or many people cannot read it. Take a
darker colour and run the command again. A misspelt key is a fault too.

# Step 5, add a picture

The small mark in the header is a picture that you can write yourself. Make
the folder `images/` in your layout and save this as `images/mark.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <rect width="24" height="24" fill="#e3b65b" />
  <path
    d="M12 6v13M8 10h8M5 14c0 3 3 5 7 5s7-2 7-5"
    fill="none" stroke="#12293d" stroke-width="2"
  />
  <circle cx="12" cy="5" r="1.8" fill="none" stroke="#12293d" stroke-width="1.6" />
</svg>
```

A picture becomes visible when `layout.json` names it at a place. Add these
two keys. Put a comma after the bracket that stood last before them:

```json
"credits": "Drawn for this layout and free to publish.",
"images": {
  "mark": { "file": "mark.svg" }
}
```

`credits` says where your pictures come from and that you may publish them. A
layout with pictures needs it.

## Use a photo

Every other place takes a WebP file of at most 300 KB. The viewer brings a
tool that converts a photo. Put the photo into the folder of the repository first. The
number is the new width in pixels:

```bash
node -e "require('sharp')('photo.jpg').resize({ width: 1600 }).webp({ quality: 80 }).toFile('library-head.webp')"
```

If the file is too large, use a lower quality. Move the file into `images/`,
name it at its place and delete the photo. Begin with the places people see most:

| Place | Where it stands | Good size |
| --- | --- | --- |
| `library-head` | the head of the start page | twice as wide as high, 1600 pixels wide |
| `folder-tile` | every folder without an image of its own | 3:2, 960 pixels wide |
| `bundle-tile` | every bundle without a cover, below two letters of its title | 3:2, 960 pixels wide, calm at the bottom left |
| `sign-in` | behind the form for signing in | square, 2000 pixels, the subject at the bottom right |

`"focus": "70% 60%"` beside `"file"` names the point that stays in sight when
the viewer crops the picture. There are 27 places in all.

# Step 6, write a few rules

Some things are no value, such as an edge on one side only. For these there is
`layout.css`. First give the brass a name. Add this to `layout.json`, below
`colors`:

```json
"ownColors": {
  "brass": "#c9973a"
}
```

In the style sheet the colour is called `--color-okf-harbour-brass`. Now write
`layout.css`:

```css
/* A brass edge above every tile. */
:root[data-style="harbour"] .okf-tile .okf-cover {
  border-top: 4px solid var(--color-okf-harbour-brass);
}

/* The short line below a title, in brass too. */
:root[data-style="harbour"] .accent-rule {
  width: 4rem;
  background: var(--color-okf-harbour-brass);
}

/* The picture of a tile lifts under the pointer. */
@media (prefers-reduced-motion: no-preference) {
  :root[data-style="harbour"] .okf-tile .okf-cover {
    transition: transform 200ms ease-out;
  }
  :root[data-style="harbour"] .okf-tile:hover .okf-cover {
    transform: translateY(-4px);
  }
}
```

Four rules keep a layout from getting in the way of others:

- Every selector begins with `:root[data-style="harbour"]`.
- Use only classes from the list `LAYOUT_CLASSES` in
  `apps/bundle-viewer/src/lib/layouts.ts`. The viewer keeps these names.
- Load no file. Pictures come through their places.
- Put motion inside `prefers-reduced-motion: no-preference`, so that it stays
  still for people who asked for that.

Run `npm run layouts` once more and look at a page.

![A page of a manual in Harbour, with a brass line below its title and a safety message in its fixed colours](../images/harbour-page.jpg)

Pictures of this chapter were taken on a computer without Georgia, so a similar
font stands in for it.

# Go on

[Bring your own font](fonts.md) and
[Tiles, their pictures and frames](tiles-and-frames.md) take the layout further.
[Check it and bring it to your readers](check-and-publish.md) says which pages
to look at and how the layout gets to your server. To see how far a layout can
go, read the folders `playful` and `rhino` beside yours.
