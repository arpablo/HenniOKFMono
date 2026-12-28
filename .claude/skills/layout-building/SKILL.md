---
name: layout-building
description: Use when making a new layout (look, theme) for the OKF Viewer or changing one in apps/bundle-viewer/layouts, its colours, fonts, pictures or rules. Not for a custom variant an admin makes in the editor, and not for the pages or components themselves.
---

# Building a layout of the OKF Viewer

The guide `manuals/developer-handbook/layouts/reference.md` holds every key, place and
rule. Read it first. It decides, not this skill. This skill gives the order
of the work and what goes wrong.

## 1. Settle what it should look like

Work from what the user said or showed. Choose the rest yourself and name
it in the report. Ask only for what you cannot make up:

- pictures, if the user speaks of their own, and whether they may be
  published. The repository is public,
- the name, if the user cares. The identifier never changes later.

A layout cannot have a dark page, because the colours of the safety
messages are fixed. If the user wants one, say so before you build, and
offer a dark header and dark heads.

## 2. Values first

```bash
npm run new-layout -- <id> "<Name>"
```

Change `layout.json`, delete every key that stays as in OKF, then:

```bash
npm run layouts
```

Mend every fault it names in the layout. Never loosen the check, never
edit `src/lib/layout-files.ts` or `src/app/layouts.css` by hand, and never
change a component for one layout.

## 3. Pictures

Without pictures of its own a layout shows those of OKF, which suit a
light, neutral ground. If the user has given none, look at what you have for
making some: your own ability, or any connected tool, such as the MCP server
of an image service. Expect no certain service. Ask before you spend money or
credits, unless the user has said how many pictures you may make. Without such
a tool say so, build the layout with the pictures of OKF and name the places
where pictures of its own would help most. Write into `credits` what made the
pictures. Begin with the places seen
most: `library-head`, `folder-tile`, `sign-in`. Bring a file to WebP under
300 KB at the size of the table in the guide, for example with `sharp`,
which is installed. Look at each file before you use it.

`bundle-tile` carries two letters at its bottom left, so keep that corner
light and calm, or turn letters and veil around in `layout.css`.

A font that is not in the catalogue comes as WOFF2 files in `fonts/` with
its licence (`ownFonts`). Take it from Fontsource with `npm pack`, and use
only a font whose licence allows a public repository.

## 4. Rules last

Write `layout.css` only for what no value can express, or delete it. A
frame around the tiles is a value (`frame`). Read
`apps/bundle-viewer/layouts/rhino/layout.css` for heads as dark stages and
`apps/bundle-viewer/layouts/playful/layout.css` for cards and motion. When
a rule needs a class that is not in `LAYOUT_CLASSES`, first look for a
class in the list that does. A new entry is a promise to every layout. Add
it only if the markup keeps the class, and say so in the report.

## 5. Look at it

The check sees no page. Start the viewer with a data directory of its own,
so that no stored choice hides `OKF_STYLE`:

```bash
OKF_STYLE=<id> OKF_DATA=<scratch>/data npm run viewer -- examples/library.json
```

Take screenshots with Playwright at 1280, 1220 and 390 pixels of the pages
the guide names at its end, and look at every one. Compare with
`OKF_STYLE=okf`. Typical faults:

- a title on `library-head` that cannot be read over the picture,
- a rule that holds at 1280 and breaks at 390 pixels,
- a selected or focused control that no longer stands out,
- a picture cropped at its subject, which `focus` mends.

Stop the server by its port.

## 6. Finish

- `npm run check`, and the browser tests with `npm run test:e2e`.
- Describe the layout in `manuals/okf-viewer-documentation/running/layout.md`
  and in `manuals/developer-handbook/interface/style-variants.md`, with `generated.at`
  and `log.md` (`AGENTS.md`, "The bundles of `manuals/`").
- Enter the status and what you chose yourself in `context/`.
- Commit the folder together with the two written files.
