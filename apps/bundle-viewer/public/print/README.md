# The print view of a map

What the page `/bundles/<slug>/print/<map>` loads
(`src/lib/print-document.ts`).

| File | What it is | License | Taken from |
| --- | --- | --- | --- |
| `print.js` | starts the layout and the dialog to print | that of this repository | written here |
| `paged-1.0.0-alpha.4.js` | Paged.js, which lays the text out in pages | MIT, `paged-LICENSE.txt` with the notices of the libraries inside | npm `pagedjs` 1.0.0-alpha.4, `dist/paged.polyfill.js`, without the line that names its source map |
| `fonts/source-serif-4/` | Source Serif 4 | SIL Open Font License 1.1, `OFL.txt` | npm `@fontsource/source-serif-4` 6.0.2 |
| `fonts/inter/` | Inter | SIL Open Font License 1.1, `OFL.txt` | npm `@fontsource/inter` 6.0.1 |

Another version of Paged.js gets another file name, so no browser keeps the
old one. Its name stands in `PAGED` of `src/lib/print-document.ts`.
