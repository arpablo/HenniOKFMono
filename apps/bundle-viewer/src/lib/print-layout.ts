/**
 * How a map looks on paper: the size of the page, its margins, the lines at
 * the top and at the bottom, and the type. Written as a style sheet for
 * Paged.js, which lays the text out in pages with it. It knows nothing of
 * bundles; `print-document.ts` makes the page around it.
 */

/** The papers, with the measures that depend on their size: margins in mm, type in pt. */
const PAPERS = {
  a4: {
    name: "A4",
    width: 210,
    height: 297,
    top: 28,
    bottom: 28,
    inner: 32,
    outer: 24,
    type: 10.8,
  },
  a5: {
    name: "A5",
    width: 148,
    height: 210,
    top: 22,
    bottom: 21,
    inner: 20,
    outer: 15,
    type: 9.4,
  },
  b5: {
    name: "B5",
    width: 176,
    height: 250,
    top: 25,
    bottom: 24,
    inner: 26,
    outer: 19,
    type: 10,
  },
  letter: {
    name: "Letter",
    width: 215.9,
    height: 279.4,
    top: 27,
    bottom: 26,
    inner: 34,
    outer: 26,
    type: 10.8,
  },
} as const;

export type Paper = keyof typeof PAPERS;
export const PAPER_IDS = Object.keys(PAPERS) as readonly Paper[];
export const paperName = (paper: Paper): string => PAPERS[paper].name;

export type PrintLayout = {
  paper: Paper;
  /** Left and right pages: the wider margin lies at the binding, the page number outside. */
  facing: boolean;
};

export const DEFAULT_PRINT_LAYOUT: PrintLayout = { paper: "a4", facing: false };

/** The layout an address asks for; what it does not say, or says wrongly, is the default. */
export function readPrintLayout(query: URLSearchParams): PrintLayout {
  const paper = query.get("paper") as Paper;
  return {
    paper: PAPER_IDS.includes(paper) ? paper : DEFAULT_PRINT_LAYOUT.paper,
    facing: query.get("facing") === "1",
  };
}

const FONTS = "/print/fonts";
const RANGES = {
  latin:
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
  "latin-ext":
    "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
} as const;

/**
 * The fonts of the pages. One file per weight: a browser writes a variable
 * font into a PDF as drawings, which other programs show less sharply.
 */
export const PRINT_FONTS = (Object.keys(RANGES) as (keyof typeof RANGES)[])
  .flatMap((subset) =>
    [
      ...[400, 600].flatMap((weight) =>
        ["normal", "italic"].map((style) => [
          "Source Serif 4",
          "source-serif-4",
          weight,
          style,
        ]),
      ),
      ...[400, 500, 600].map((weight) => ["Inter", "inter", weight, "normal"]),
    ].map(
      ([family, id, weight, style]) =>
        `@font-face{font-family:"OKF Print ${family}";src:url(${FONTS}/${id}/${id}-${subset}-${weight}-${style}.woff2) format("woff2");font-weight:${weight};font-style:${style};unicode-range:${RANGES[subset]}}`,
    ),
  )
  .join("\n");

export const SANS = '"OKF Print Inter",system-ui,sans-serif';
const SERIF = '"OKF Print Source Serif 4",Georgia,serif';

const HEAD = `font:500 6.8pt/1.2 ${SANS};letter-spacing:.07em;text-transform:uppercase;color:#6b665e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom;padding-bottom:2mm;margin-bottom:6mm;border-bottom:.4pt solid #b9b3a8`;
const FOOT = `font:500 8.2pt/1 ${SANS};font-variant-numeric:tabular-nums;color:#3a3732;vertical-align:top;padding-top:6.5mm`;

/** The rules of the pages: size, margins, and what stands above and below the text. */
function pageRules({ paper, facing }: PrintLayout): string {
  const p = PAPERS[paper];
  const mm = (...sides: number[]) => sides.map((n) => `${n}mm`).join(" ");
  const box = (place: string, content: string, look: string, align: string) =>
    `@${place}{content:${content};${look};text-align:${align}}`;
  const bare = ["top-left", "top-right", "bottom-left", "bottom-center", "bottom-right"]
    .map((place) => `@${place}{content:none;border:0}`)
    .join("");
  const size = `size:${p.width}mm ${p.height}mm`;
  if (!facing) {
    const side = (p.inner + p.outer) / 2;
    return [
      `@page{${size};margin:${mm(p.top, side, p.bottom)};`,
      box("top-left", "string(map)", HEAD, "left"),
      box("top-right", "string(chapter)", HEAD, "right"),
      box("bottom-center", "counter(page)", FOOT, "center"),
      `}`,
      `@page front{${bare}}`,
    ].join("\n");
  }
  return [
    `@page{${size};margin:${mm(p.top, p.outer, p.bottom, p.inner)}}`,
    `@page:left{margin:${mm(p.top, p.inner, p.bottom, p.outer)};`,
    box("top-left", "string(map)", HEAD, "left"),
    box("bottom-left", "counter(page)", FOOT, "left"),
    `}`,
    `@page:right{margin:${mm(p.top, p.outer, p.bottom, p.inner)};`,
    box("top-right", "string(chapter)", HEAD, "right"),
    box("bottom-right", "counter(page)", FOOT, "right"),
    `}`,
    ...["front", "front:left", "front:right"].map((name) => `@page ${name}{${bare}}`),
  ].join("\n");
}

/** The headings inside a concept stand below its own, however deep that lies. */
const INNER_HEADINGS = [2, 3, 4, 5]
  .map(
    (n) => `
.concept>h${n}~div h${n + 1}{font:600 1em/1.35 ${SANS};margin:1.5em 0 .5em}
.concept>h${n}~div h${Math.min(6, n + 2)}{font:600 .9em/1.35 ${SANS};margin:1.3em 0 .4em}`,
  )
  .join("");

const LEVELS = [
  ["danger", "#9b2423", "#ffffff"],
  ["warning", "#d05d29", "#000000"],
  ["caution", "#f9a900", "#000000"],
  ["notice", "#215e8f", "#ffffff"],
  ["environment", "#2f6b3a", "#ffffff"],
]
  .map(
    ([level, color, text]) =>
      `.okf-hazard--${level}{border-color:${color}}.okf-hazard--${level} .okf-hazard__head{background:${color};color:${text}}`,
  )
  .join("\n");

/** The style sheet of the pages. */
export function printStyles(layout: PrintLayout): string {
  const { type, height, top, bottom } = PAPERS[layout.paper];
  const text = height - top - bottom;
  return `${PRINT_FONTS}
${pageRules(layout)}
.book{font:${type}pt/1.5 ${SERIF};color:#1f1d1a;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word;orphans:2;widows:2;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.front{page:front}
.contents,.chapter{break-before:page}
a{color:inherit;text-decoration:none}
p{margin:0 0 .75em}
h1,h2,h3,h4,h5,h6{margin:0;color:#14120f;font-weight:600;line-height:1.2;hyphens:none;-webkit-hyphens:none;break-after:avoid;break-inside:avoid}
.cover{margin:0 0 12mm}
.cover img{display:block;max-width:100%;max-height:${Math.round(text * 0.5)}mm;border-radius:1mm}
.kicker{margin:0 0 1.4em;font:500 7.5pt/1.3 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:#6b665e}
.plain .kicker{margin-top:${Math.round(text * 0.22)}mm}
.title h1{font-size:2.9em;font-weight:400;line-height:1.1;letter-spacing:-.02em;string-set:map content(text)}
.title h1::after{content:"";display:block;width:14mm;border-top:1.2pt solid #14120f;margin:.55em 0}
.lead{font-size:1.3em;line-height:1.4;font-style:italic;color:#4a4640}
.about{margin-top:4em;font:400 7.2pt/1.6 ${SANS};color:#6b665e;hyphens:none;-webkit-hyphens:none;overflow-wrap:anywhere}
.about a{display:block}
.contents h1{font-size:2em;font-weight:400;margin-bottom:.4em}
.contents ol{list-style:none;margin:0;padding:0}
.contents li{margin:0}
.contents nav>ol>li{margin-top:.85em}
.contents nav>ol>li>a{font-weight:600;break-after:avoid}
.contents ol ol ol{padding-left:1.4em}
.contents a{display:flex;align-items:baseline;gap:.5em;line-height:1.62;hyphens:none;-webkit-hyphens:none;break-inside:avoid}
.contents a .dots{flex:1;min-width:1.5em;border-bottom:.5pt dotted #a8a297;transform:translateY(-.22em)}
.contents a::after{content:target-counter(attr(href url),page);font-variant-numeric:tabular-nums;font-weight:400}
.chapter>section>h2{font-size:2.3em;font-weight:400;line-height:1.1;letter-spacing:-.018em;string-set:chapter content(text);margin-bottom:.95em;padding-bottom:.42em;border-bottom:1.2pt solid #14120f}
.concept{break-before:page}
.concept.follows{break-before:auto}
.concept>:is(h3,h4,h5,h6),.group>:is(h3,h4,h5,h6){font-size:1.62em;letter-spacing:-.01em;margin-bottom:.6em}${INNER_HEADINGS}
img{max-width:100%;height:auto}
img.okf-image{display:block;width:auto;max-height:${Math.round(text * 0.7)}mm;margin:0 0 1em;border-radius:1mm;break-inside:avoid}
img.okf-image--icon{display:inline;margin:0;height:1.3em;width:auto;border-radius:0;vertical-align:middle}
ul,ol{margin:0 0 .8em;padding-left:1.25em}
ol{padding-left:1.9em}
li{margin:.16em 0;padding-left:.15em}
li:first-child{break-after:avoid}
li::marker{color:#8a8479;font-variant-numeric:tabular-nums}
table{width:100%;border-collapse:collapse;font-size:.94em;line-height:1.35;margin:.4em 0 1em}
table:not(:has(tr:nth-child(13))){break-inside:avoid}
tr{break-inside:avoid}
th,td{border-bottom:.4pt solid #d5d0c6;padding:.3em .6em .3em 0;text-align:left;vertical-align:top}
th{font-weight:600;border-bottom:.8pt solid #6b665e}
strong,b{font-weight:600}
thead:not(:has(th:not(:empty))){display:none}
code,pre{font-family:ui-monospace,Menlo,Consolas,"DejaVu Sans Mono",monospace;font-size:.84em;hyphens:none;-webkit-hyphens:none}
pre{margin:.4em 0 1em;padding:.7em .9em;background:#f5f3ee;border-radius:1mm;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
pre code{font-size:1em}
blockquote{margin:1em 0;padding-left:1.1em;border-left:1.2pt solid #b9b3a8;color:#4a4640}
hr{border:0;border-top:.4pt solid #b9b3a8;margin:1.6em 0}
.okf-alert{margin:1em 0;padding:.6em 1em .1em;border-left:2pt solid #475569;background:#f7f6f3;break-inside:avoid}
.okf-alert__title{font:600 .9em/1.35 ${SANS}}
.okf-alert--tip{border-color:#2f6b3a}
.okf-alert--warning{border-color:#d05d29}
.okf-alert--caution{border-color:#9b2423}
.okf-hazard{margin:1.2em 0;padding:0 1em .4em;border:1.2pt solid #475569;break-inside:avoid}
.okf-hazard__head{margin:0 -1em .7em;padding:.4em 1em;font:600 .95em/1.3 ${SANS};color:#fff;background:#475569}
.okf-hazard__sign{height:1.3em;width:auto;vertical-align:middle;margin-right:.4em}
.okf-hazard__symbol{display:block;height:13mm;width:auto;margin:.6em 0}
.okf-hazard__title{font-weight:600}
${LEVELS}
.footnotes{margin-top:2em;padding-top:.8em;border-top:.4pt solid #b9b3a8;font-size:.85em}
`;
}
