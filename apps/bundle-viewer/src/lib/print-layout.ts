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

/** How wide the margins are against those of the paper; `own` takes them in mm. */
const MARGIN_FACTORS = { narrow: 0.7, normal: 1, wide: 1.25 } as const;
export const MARGIN_IDS = ["narrow", "normal", "wide", "own"] as const;
export type Margins = (typeof MARGIN_IDS)[number];

export const SIDES = ["top", "bottom", "inner", "outer"] as const;
export type Side = (typeof SIDES)[number];

/** The space between the lines, as a factor of the type size. */
const LEADINGS = { tight: 1.35, normal: 1.5, loose: 1.65 } as const;
export type Leading = keyof typeof LEADINGS;
export const LEADING_IDS = Object.keys(LEADINGS) as readonly Leading[];

/** What a field may hold: margins in mm, the type size in pt. */
export const LIMITS = {
  margin: { min: 5, max: 60, step: 1 },
  size: { min: 7, max: 16, step: 0.2 },
} as const;

/** The parts of the book a layout can leave out. */
export const PARTS = ["head", "number", "cover", "contents"] as const;
export type Part = (typeof PARTS)[number];

export type PrintLayout = {
  paper: Paper;
  /** Left and right pages: the wider margin lies at the binding, the page number outside. */
  facing: boolean;
  margins: Margins;
  /** Millimetres, which count with `margins: "own"`. On single pages `inner` is the left. */
  own: Record<Side, number>;
  /** The type size in pt, or null for the one that suits the paper. */
  size: number | null;
  leading: Leading;
  /** Whether each concept begins on a page of its own, or only each chapter. */
  breaks: boolean;
} & Record<Part, boolean>;

export const DEFAULT_PRINT_LAYOUT: PrintLayout = {
  paper: "a4",
  facing: false,
  margins: "normal",
  own: { top: 28, bottom: 28, inner: 28, outer: 28 },
  size: null,
  leading: "normal",
  breaks: true,
  head: true,
  number: true,
  cover: true,
  contents: true,
};

const SWITCHES = ["facing", "breaks", ...PARTS] as const;

/**
 * The layout that an address, a form or a stored choice asks for. What it does
 * not say, or says wrongly, comes from `base`. A form sends `0` before the `1`
 * of a checkbox, so the last value of a name counts.
 */
export function readPrintLayout(
  query: URLSearchParams,
  base: PrintLayout = DEFAULT_PRINT_LAYOUT,
): PrintLayout {
  const last = (name: string) => query.getAll(name).at(-1);
  const one = <T extends string>(name: string, ids: readonly T[], other: T): T => {
    const value = last(name) as T;
    return ids.includes(value) ? value : other;
  };
  const measure = (name: string, { min, max }: { min: number; max: number }) => {
    const text = last(name)?.trim().replace(",", ".");
    const value = text ? Number(text) : NaN;
    return Number.isFinite(value)
      ? Math.round(Math.min(max, Math.max(min, value)) * 10) / 10
      : null;
  };
  const margin = (side: Side) => measure(side, LIMITS.margin) ?? base.own[side];
  const layout: PrintLayout = {
    ...base,
    paper: one("paper", PAPER_IDS, base.paper),
    margins: one("margins", MARGIN_IDS, base.margins),
    own: {
      top: margin("top"),
      bottom: margin("bottom"),
      inner: margin("inner"),
      outer: margin("outer"),
    },
    // An empty field is the size of the paper; a missing one says nothing.
    size: last("size") === "" ? null : (measure("size", LIMITS.size) ?? base.size),
    leading: one("leading", LEADING_IDS, base.leading),
  };
  for (const name of SWITCHES) {
    const value = last(name);
    if (value === "0" || value === "1") layout[name] = value === "1";
  }
  return layout;
}

/** The layout as an address says it, the counterpart of `readPrintLayout`. */
export function writePrintLayout(layout: PrintLayout): URLSearchParams {
  const query = new URLSearchParams({ paper: layout.paper, margins: layout.margins });
  if (layout.margins === "own") {
    for (const side of SIDES) query.set(side, String(layout.own[side]));
  }
  query.set("size", layout.size === null ? "" : String(layout.size));
  query.set("leading", layout.leading);
  for (const name of SWITCHES) query.set(name, layout[name] ? "1" : "0");
  return query;
}

/** The type size that suits a paper, in pt. */
export const paperSize = (paper: Paper): number => PAPERS[paper].type;

/** The page of a layout in numbers: millimetres, and pt for the type. */
export type Sheet = Record<Side | "width" | "height", number> & {
  type: number;
  leading: number;
};

/** What a layout comes to on its paper. On single pages both sides are equal, unless they are own. */
export function sheet(layout: PrintLayout): Sheet {
  const p = PAPERS[layout.paper];
  const { margins, facing } = layout;
  const round = (n: number) => Math.round(n * 10) / 10;
  let sides: Record<Side, number>;
  if (margins === "own") {
    sides = layout.own;
  } else {
    const f = MARGIN_FACTORS[margins];
    const even = (p.inner + p.outer) / 2;
    sides = {
      top: round(p.top * f),
      bottom: round(p.bottom * f),
      inner: round((facing ? p.inner : even) * f),
      outer: round((facing ? p.outer : even) * f),
    };
  }
  return {
    ...sides,
    width: p.width,
    height: p.height,
    type: layout.size ?? p.type,
    leading: LEADINGS[layout.leading],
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

/** The lines at the top and at the bottom keep their distance to the text while the margin has room. */
const headLook = (top: number) =>
  `font:500 6.8pt/1.2 ${SANS};letter-spacing:.07em;text-transform:uppercase;color:#6b665e;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom;padding-bottom:${Math.min(2, top * 0.1)}mm;margin-bottom:${Math.min(6, top * 0.25)}mm;border-bottom:.4pt solid #b9b3a8`;
const footLook = (bottom: number) =>
  `font:500 8.2pt/1 ${SANS};font-variant-numeric:tabular-nums;color:#3a3732;vertical-align:top;padding-top:${Math.min(6.5, bottom * 0.3)}mm`;

/** A text as a string of CSS; every sign beyond letters and digits is written as its number. */
const cssString = (text: string) =>
  `"${text.replace(/[^\p{L}\p{N} ]/gu, (c) => `\\${c.codePointAt(0)!.toString(16)} `)}"`;

/** The rules of the pages: size, margins, and what stands above and below the text. */
function pageRules(layout: PrintLayout, title: string): string {
  const p = sheet(layout);
  const mm = (...sides: number[]) => sides.map((n) => `${n}mm`).join(" ");
  const box = (place: string, content: string, look: string, align: string) =>
    `@${place}{content:${content};${look};text-align:${align}}`;
  const head = (place: string, content: string, align: string) =>
    layout.head ? box(place, content, headLook(p.top), align) : "";
  const foot = (place: string, align: string) =>
    layout.number ? box(place, "counter(page)", footLook(p.bottom), align) : "";
  const map = cssString(title);
  const bare = ["top-left", "top-right", "bottom-left", "bottom-center", "bottom-right"]
    .map((place) => `@${place}{content:none;border:0}`)
    .join("");
  const size = `size:${p.width}mm ${p.height}mm`;
  if (!layout.facing) {
    return [
      `@page{${size};margin:${mm(p.top, p.outer, p.bottom, p.inner)};`,
      head("top-left", map, "left"),
      head("top-right", "string(chapter)", "right"),
      foot("bottom-center", "center"),
      `}`,
      `@page front{${bare}}`,
    ].join("\n");
  }
  return [
    `@page{${size};margin:${mm(p.top, p.outer, p.bottom, p.inner)}}`,
    `@page:left{margin:${mm(p.top, p.inner, p.bottom, p.outer)};`,
    head("top-left", map, "left"),
    foot("bottom-left", "left"),
    `}`,
    `@page:right{margin:${mm(p.top, p.outer, p.bottom, p.inner)};`,
    head("top-right", "string(chapter)", "right"),
    foot("bottom-right", "right"),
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

/** The style sheet of the pages of a map with this title. */
export function printStyles(layout: PrintLayout, title: string): string {
  const { type, leading, height, top, bottom } = sheet(layout);
  const text = height - top - bottom;
  return `${PRINT_FONTS}
${pageRules(layout, title)}
.book{font:${type}pt/${leading} ${SERIF};color:#1f1d1a;hyphens:auto;-webkit-hyphens:auto;overflow-wrap:break-word;orphans:2;widows:2;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.front{page:front}
.contents,.chapter{break-before:page}
a{color:inherit;text-decoration:none}
p{margin:0 0 .75em}
h1,h2,h3,h4,h5,h6{margin:0;color:#14120f;font-weight:600;line-height:1.2;hyphens:none;-webkit-hyphens:none;break-after:avoid;break-inside:avoid}
.cover{margin:0 0 12mm}
.cover img{display:block;max-width:100%;max-height:${Math.round(text * 0.5)}mm;border-radius:1mm}
.kicker{margin:0 0 1.4em;font:500 7.5pt/1.3 ${SANS};letter-spacing:.14em;text-transform:uppercase;color:#6b665e}
.plain .kicker{margin-top:${Math.round(text * 0.22)}mm}
.title h1{font-size:2.9em;font-weight:400;line-height:1.1;letter-spacing:-.02em}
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
.concept{break-before:${layout.breaks ? "page" : "auto"}}${layout.breaks ? "" : ".concept:not(.follows){margin-top:2.4em}"}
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
