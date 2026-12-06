/**
 * The catalogue of fonts from which a custom style variant chooses: the
 * three self-hosted fonts of the variant OKF and system fonts, each with its
 * stack of fallbacks. No other web font is loaded; what a device lacks
 * falls to the next entry of the stack.
 *
 * Only a stack from this file ever reaches CSS, never text of a user. A key
 * that may once have been stored is never renamed. The names of fonts are
 * proper names and stay untranslated; the kinds are named by the labels.
 *
 * This file also runs in the browser.
 */

export const FONT_KINDS = ["serif", "sans", "other"] as const;
export type FontKind = (typeof FONT_KINDS)[number];

export type Font = {
  key: string;
  name: string;
  kind: FontKind;
  stack: string;
};

const SERIF = 'Georgia, "Times New Roman", serif';
const GROTESQUE = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const SYSTEM_SANS = "ui-sans-serif, system-ui, sans-serif";

/** The fine serif of the titles of the variant Elegant; `variants.css` uses the same stack. */
export const DIDOT_STACK = `Didot, "Bodoni 72", "Bodoni MT", ${SERIF}`;

/** The system font without serif of the variant Standard; `variants.css` uses the same stack. */
export const SYSTEM_STACK = `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`;

export const FONTS = [
  // The self-hosted fonts of the variant OKF (`fonts.css`).
  { key: "inter", name: "Inter", kind: "sans", stack: `"Inter Variable", ${SYSTEM_SANS}` },
  {
    key: "space-grotesk",
    name: "Space Grotesk",
    kind: "sans",
    stack: `"Space Grotesk Variable", ${SYSTEM_SANS}`,
  },
  {
    key: "jetbrains-mono",
    name: "JetBrains Mono",
    kind: "other",
    stack: `"JetBrains Mono Variable", ui-monospace, monospace`,
  },
  // System fonts with serif.
  { key: "georgia", name: "Georgia", kind: "serif", stack: SERIF },
  {
    key: "charter",
    name: "Charter",
    kind: "serif",
    stack: `Charter, "Bitstream Charter", ${SERIF}`,
  },
  {
    key: "iowan",
    name: "Iowan Old Style",
    kind: "serif",
    stack: `"Iowan Old Style", "Palatino Linotype", ${SERIF}`,
  },
  {
    key: "palatino",
    name: "Palatino",
    kind: "serif",
    stack: `Palatino, "Palatino Linotype", "Book Antiqua", ${SERIF}`,
  },
  {
    key: "baskerville",
    name: "Baskerville",
    kind: "serif",
    stack: `Baskerville, "Baskerville Old Face", ${SERIF}`,
  },
  {
    key: "hoefler",
    name: "Hoefler Text",
    kind: "serif",
    stack: `"Hoefler Text", Garamond, ${SERIF}`,
  },
  {
    key: "times",
    name: "Times New Roman",
    kind: "serif",
    stack: `"Times New Roman", Times, serif`,
  },
  {
    key: "new-york",
    name: "New York",
    kind: "serif",
    stack: `ui-serif, "New York", ${SERIF}`,
  },
  { key: "didot", name: "Didot", kind: "serif", stack: DIDOT_STACK },
  { key: "cambria", name: "Cambria", kind: "serif", stack: `Cambria, ${SERIF}` },
  // System fonts without serif.
  { key: "system", name: "System UI", kind: "sans", stack: SYSTEM_STACK },
  {
    key: "san-francisco",
    name: "San Francisco",
    kind: "sans",
    stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", ${GROTESQUE}`,
  },
  { key: "helvetica", name: "Helvetica Neue", kind: "sans", stack: GROTESQUE },
  { key: "arial", name: "Arial", kind: "sans", stack: `Arial, Helvetica, sans-serif` },
  {
    key: "avenir",
    name: "Avenir Next",
    kind: "sans",
    stack: `"Avenir Next", Avenir, ${GROTESQUE}`,
  },
  {
    key: "futura",
    name: "Futura",
    kind: "sans",
    stack: `Futura, "Century Gothic", ${GROTESQUE}`,
  },
  {
    key: "gill-sans",
    name: "Gill Sans",
    kind: "sans",
    stack: `"Gill Sans", "Gill Sans MT", Calibri, ${GROTESQUE}`,
  },
  { key: "optima", name: "Optima", kind: "sans", stack: `Optima, Candara, ${GROTESQUE}` },
  { key: "verdana", name: "Verdana", kind: "sans", stack: `Verdana, Geneva, sans-serif` },
  {
    key: "trebuchet",
    name: "Trebuchet MS",
    kind: "sans",
    stack: `"Trebuchet MS", ${GROTESQUE}`,
  },
  { key: "segoe", name: "Segoe UI", kind: "sans", stack: `"Segoe UI", ${GROTESQUE}` },
  { key: "roboto", name: "Roboto", kind: "sans", stack: `Roboto, ${GROTESQUE}` },
  // Further system fonts.
  {
    key: "rounded",
    name: "SF Pro Rounded",
    kind: "other",
    stack: `ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", ${GROTESQUE}`,
  },
  {
    key: "typewriter",
    name: "American Typewriter",
    kind: "other",
    stack: `"American Typewriter", "Courier New", serif`,
  },
  {
    key: "menlo",
    name: "Menlo",
    kind: "other",
    stack: `ui-monospace, Menlo, Consolas, "Courier New", monospace`,
  },
] as const satisfies readonly Font[];

export type FontKey = (typeof FONTS)[number]["key"];

export const FONT_KEYS = FONTS.map((f) => f.key) as [FontKey, ...FontKey[]];

export function font(key: string): Font | null {
  return FONTS.find((f) => f.key === key) ?? null;
}
