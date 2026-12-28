---
type: Guide
title: Bring your own font
description: Add font files to a layout, name them in its values and check that every reader sees them.
tags: [layouts, fonts, licences]
generated: { by: claude-code/2.1.358, at: "2026-12-25T11:30:00Z" }
---

# When you need a file

The viewer knows a list of fonts, in `packages/okf-styles/src/fonts.ts`. Inter,
Space Grotesk and JetBrains Mono come with it, and every reader sees them. The
others on the list, such as Georgia, show only where the computer of the reader
has them. For one of these a single line is enough:

```json
"fonts": { "heading": "georgia" }
```

For any other font you put its files into your layout. The viewer then sends
them to every reader from its own address. No other server is asked.

The example here gives the layout Gallery titles in Fraunces.

# Step 1, check the licence

The file goes into a repository and to every reader. The licence of the font has
to allow both. Fonts under the SIL Open Font License do, and most fonts of
Google Fonts have it. A font that you bought often needs another licence for the
web. Ask the seller before you use it.

# Step 2, get the files

A font for the web is a WOFF2 file. Fontsource offers the fonts of Google Fonts
in this form, already cut into small parts. Work in an empty folder outside the
repository:

```bash
npm pack @fontsource-variable/fraunces
tar xf fontsource-variable-fraunces-*.tgz
ls package/files
```

You need these files:

| File | Why |
| --- | --- |
| `fraunces-latin-wght-normal.woff2` | English, German and most of Western Europe |
| `fraunces-latin-ext-wght-normal.woff2` | further letters, as in Polish, Czech or Turkish |
| `package/LICENSE` | the terms, which have to stay with the font |

`wght` says that one file holds every weight. For a font without such a file,
use the package `@fontsource/<name>` and take one file for each weight.

## From a TTF or OTF file

Convert it with the free tool fonttools. This keeps the letters of Western
Europe and makes the file small:

```bash
pip install fonttools brotli
pyftsubset Fraunces.ttf --unicodes="U+0000-00FF,U+2000-206F,U+20AC" \
  --layout-features="*" --flavor=woff2 --output-file=fraunces.woff2
```

# Step 3, put them into the layout

Make the folder `fonts/` in your layout and copy the files there. Name the
licence `OFL.txt`, or another name that ends in `.txt`.

```text
apps/bundle-viewer/layouts/gallery/
  layout.json
  fonts/
    fraunces-latin-wght-normal.woff2
    fraunces-latin-ext-wght-normal.woff2
    OFL.txt
```

# Step 4, name them

Add the font to `ownFonts` in `layout.json` and use its key in `fonts`:

```json
"fonts": {
  "heading": "fraunces"
},
"ownFonts": {
  "fraunces": {
    "name": "Fraunces",
    "kind": "serif",
    "license": "OFL.txt",
    "files": [
      { "file": "fraunces-latin-wght-normal.woff2", "weight": "100 900", "subset": "latin" },
      { "file": "fraunces-latin-ext-wght-normal.woff2", "weight": "100 900", "subset": "latin-ext" }
    ]
  }
}
```

| Key | What to write |
| --- | --- |
| `fonts` | `heading` for titles, `body` for running text, `code` for code. What you leave out stays as in OKF |
| `kind` | `serif`, `sans` or `mono`. It chooses the font that stands in while yours loads |
| `weight` | `"400"` for a file with one weight, `"100 900"` for the range of a variable font |
| `italic` | `true` for a file with slanted letters. Without one the browser slants the upright letters |
| `subset` | `latin` or `latin-ext` for the parts of Fontsource, so that a reader loads only what a page needs. Leave it out for a file that you converted yourself |

# Step 5, check and look

```bash
npm run layouts
OKF_STYLE=gallery npm run viewer
```

![The start page of the layout Gallery with titles in Fraunces](../images/gallery-picture-frame.jpg)

Look at titles with ä, ö, ü and ß, at bold words and at a page on a phone. To
see whether the file arrives, open the developer tools of the browser and look
for `woff2` under Network.

The check names what is wrong:

| It says | What to do |
| --- | --- |
| `fonts/… is missing` | Copy the file, or correct its name in `layout.json` |
| `fonts/… belongs to no font` | Name the file in `files`, or delete it |
| `… is no WOFF2 file` | Convert it as in step 2. A new ending in the name is not enough |
| `… KB, at most 200` | Take the files by `subset`, or cut the font as in step 2 |
| `no key of `fonts` names it` | Use the font in `fonts`, or remove it |
| `the catalogue has a font of this name` | The viewer knows this key already. Use it without a file, or choose another key |

# Good to know

- Use one or two fonts. Every file makes the first page slower.
- A variant that an admin makes from your layout keeps your font. The list of
  fonts in the editor does not offer it for other layouts.
- Commit the folder `fonts/` together with the layout.
