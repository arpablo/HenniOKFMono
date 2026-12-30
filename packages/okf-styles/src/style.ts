import { z } from "zod";
import { SLUG } from "@okfmono/okf/slug";
import { FONT_KEYS, font } from "./fonts";

/**
 * The style variants of an application. Exactly one applies at a time, for
 * the whole application.
 *
 * This package ships one, OKF: the state of the tokens of the components
 * (`--color-okf-*`, `--font-okf-*`, `--radius-okf*`) without anything set.
 * An application brings further ones with `registerStyles` and the token
 * block `[data-style="<id>"]` of each in its style sheet. A custom variant
 * is a base (a shipped one) and the values that differ from it; it acts as
 * variables and attributes on the element `html`.
 *
 * This file also runs in the browser and therefore reads nothing from the
 * file system.
 */

/* --- Shipped variants ----------------------------------------------------- */

/** The parts of the header whose colours a variant sets (`--color-okf-header*`). */
export const HEADER_PARTS = ["ground", "text", "muted", "accent"] as const;
export type HeaderPart = (typeof HEADER_PARTS)[number];

/** A variant that comes with the application: plain data, so that a page hands it to the browser. */
export type ShippedStyle = {
  id: string;
  /** Identifiers it had before; a stored choice under one of them still means it. */
  formerIds?: readonly string[];
  name: string;
  /** One sentence for the card of the choice. */
  description: { en: string; de: string };
  /** What the variant fixes and a custom one can change; the editor shows it while nothing is set. */
  base: { headingWeight: (typeof WEIGHTS)[number]; radius: number };
  /** What the variant presets beyond its tokens; a custom variant inherits it. */
  presets: {
    /** The parts of the header the variant colours through its `--color-okf-header*` tokens. */
    header?: readonly HeaderPart[];
    /** The form of the safety messages; without it `subtle`. */
    hazardForm?: HazardForm;
    /** Whether a reader folds a safety message; without it `no`. */
    hazardsCollapsible?: HazardCollapsible;
    /** The sign of a notice; without it `show`. */
    noticeSign?: NoticeSign;
    /** The form of badges, their fill and their lettering; without them `pill`, `soft`, `normal`. */
    badgeShape?: BadgeShape;
    badgeFill?: BadgeFill;
    badgeCase?: BadgeCase;
    /** The form of buttons; without it `radius`, the corner radius of the variant. */
    buttonShape?: ButtonShape;
    /** A frame around the tiles, whose measures are tokens `--okf-frame-*`; without it none. */
    tileFrame?: TileFrame;
  };
};

/** The identifier of a shipped variant. */
export type StyleId = string;

/**
 * The state of the tokens without anything set: it applies without
 * JavaScript, and while the admin has chosen nothing and the environment
 * names nothing known.
 */
export const DEFAULT_STYLE = "okf";

/** The variant this package ships. */
export const OKF_STYLE: ShippedStyle = {
  id: DEFAULT_STYLE,
  name: "OKF",
  description: {
    en: "Light and technical with one blue accent, in the manner of okf.md. The default.",
    de: "Hell und technisch mit einem blauen Akzent, in der Art von okf.md. Die Vorgabe.",
  },
  base: { headingWeight: 600, radius: 12 },
  presets: {},
};

// On `globalThis`, so that every bundle of a framework sees the same.
const KEY = Symbol.for("okfmono.styles.shipped");
const slot = globalThis as unknown as Record<symbol, readonly ShippedStyle[] | undefined>;

/**
 * Names the shipped variants of the application, in the order of the choice.
 * The default must be among them. The server calls it before it reads a
 * stored variant, the browser with what the page brings along.
 */
export function registerStyles(styles: readonly ShippedStyle[]): void {
  if (!styles.some((s) => s.id === DEFAULT_STYLE)) {
    throw new Error(`The style variants must include ${DEFAULT_STYLE}.`);
  }
  slot[KEY] = styles;
}

/** Every shipped variant; without a registration OKF alone. */
export function shippedStyles(): readonly ShippedStyle[] {
  return slot[KEY] ?? [OKF_STYLE];
}

/**
 * The identifier a variant has today for one it had before (`formerIds`);
 * any other comes back as it is. Whoever reads an identifier from a file, a
 * cookie, the environment or a bundle sends it through here.
 */
export function currentStyleId(id: string): string {
  return shippedStyles().find((s) => s.formerIds?.includes(id))?.id ?? id;
}

export function isStyle(value: unknown): value is StyleId {
  return shippedStyles().some((s) => s.id === value);
}

/** A shipped variant; an unknown identifier gives the default. */
export function shippedStyle(id: StyleId): ShippedStyle {
  const styles = shippedStyles();
  return styles.find((s) => s.id === id) ?? styles.find((s) => s.id === DEFAULT_STYLE)!;
}

/* --- Parameters of a custom variant ----------------------------------------- */

/**
 * The colours by group. `tokens` are the tokens a value sets; the editor
 * reads the value of the base from the first. "Text" sets text primary and
 * secondary at once, because running text uses the secondary one; "accent"
 * also sets the colour of machine-confirmed pages, which follows it.
 * `contrast`: whether the editor names the contrast on the ground.
 */
export const COLOUR_GROUPS = [
  {
    group: "areas",
    colours: [
      { key: "canvas", tokens: ["--color-okf-canvas"], contrast: false },
      { key: "surface", tokens: ["--color-okf-surface"], contrast: false },
      { key: "line", tokens: ["--color-okf-line"], contrast: false },
    ],
  },
  {
    group: "text",
    colours: [
      { key: "ink", tokens: ["--color-okf-ink", "--color-okf-text"], contrast: true },
      { key: "muted", tokens: ["--color-okf-muted"], contrast: true },
    ],
  },
  {
    group: "accents",
    colours: [
      { key: "accent", tokens: ["--color-okf-accent", "--color-okf-machine"], contrast: true },
      { key: "accentHover", tokens: ["--color-okf-accent-hover"], contrast: false },
    ],
  },
] as const;

export const COLOURS = COLOUR_GROUPS.flatMap((g) => [...g.colours]);
export type ColourKey = (typeof COLOURS)[number]["key"];

/**
 * The colours of the header. Each acts only where its part is named in
 * `data-header` on `html`; the rules stand in `variants.css` and apply to
 * the element with the class `okf-shell-header`.
 */
export const HEADER_COLOURS = [
  { key: "headerGround", token: "--color-okf-header", part: "ground", contrast: false },
  { key: "headerText", token: "--color-okf-header-ink", part: "text", contrast: true },
  { key: "headerMuted", token: "--color-okf-header-muted", part: "muted", contrast: true },
  { key: "headerAccent", token: "--color-okf-header-accent", part: "accent", contrast: true },
] as const;
export type HeaderColourKey = (typeof HEADER_COLOURS)[number]["key"];

/**
 * The colours of trust and lifecycle: the badges and markers of the pages
 * and the trust panel read them. Machine-confirmed follows the
 * accent until it has a value of its own; `styleCss` sets these after the
 * colours of `COLOURS`, so its value wins.
 */
export const BADGE_COLOURS = [
  { key: "human", token: "--color-okf-human" },
  { key: "machine", token: "--color-okf-machine" },
  { key: "unverified", token: "--color-okf-unverified" },
  { key: "lifecycle", token: "--color-okf-lifecycle" },
] as const;
export type BadgeColourKey = (typeof BADGE_COLOURS)[number]["key"];

/**
 * The form of badges (`.okf-badge`), tags of a page and chips: `pill`, the
 * default, `rounded` or `square`. It stands as `data-badge-shape` on `html`;
 * `pill` sets no attribute.
 */
export const BADGE_SHAPES = ["pill", "rounded", "square"] as const;
export type BadgeShape = (typeof BADGE_SHAPES)[number];

/**
 * The fill of a badge of trust or lifecycle: `soft`, the default, a light
 * ground with the text in its colour, `solid`, its colour as ground with the
 * text in the page ground, or `outline`, only a frame in its colour. It
 * stands as `data-badge-fill` on `html`; `soft` sets no attribute.
 */
export const BADGE_FILLS = ["soft", "solid", "outline"] as const;
export type BadgeFill = (typeof BADGE_FILLS)[number];

/** The lettering of badges: `normal` or `upper`, as `data-badge-case` on `html`. */
export const BADGE_CASES = ["normal", "upper"] as const;
export type BadgeCase = (typeof BADGE_CASES)[number];

/**
 * The form of buttons (`.okf-button`): `radius`, the corner radius of the
 * variant, `pill` or `square`. It stands as `data-button-shape` on `html`,
 * unless it is `radius` on a base that presets nothing else.
 */
export const BUTTON_SHAPES = ["radius", "pill", "square"] as const;
export type ButtonShape = (typeof BUTTON_SHAPES)[number];
/** What a frame of the tiles holds: the picture alone, or the whole tile. Only a layout sets it. */
export const TILE_FRAMES = ["picture", "tile"] as const;
export type TileFrame = (typeof TILE_FRAMES)[number];

/**
 * The texts of the shell a custom variant can replace: the name in the
 * header and the text of the footer. `slot` is the value of `data-shell` on
 * the element that carries the text. Without a value the labels of the
 * application apply.
 */
export const SHELL_TEXTS = [
  { key: "title", slot: "title", length: 40, empty: false },
  { key: "footer", slot: "footer", length: 160, empty: true },
] as const;
export type ShellTextKey = (typeof SHELL_TEXTS)[number]["key"];
export type ShellTexts = Record<ShellTextKey, string>;

/** The attribute of the elements that carry a text of the shell. */
export const SHELL_ATTRIBUTE = "data-shell";

/** The two fonts: running text and controls (`--font-okf-body`), headings (`--font-okf-display`). */
export const FONT_ROLES = [
  { key: "bodyFont", token: "--font-okf-body" },
  { key: "headingFont", token: "--font-okf-display" },
] as const;
export type FontRole = (typeof FONT_ROLES)[number]["key"];

export const WEIGHTS = [400, 600, 700] as const;

export const READING_WIDTHS = [
  { value: "narrow", measure: "40rem" },
  { value: "normal", measure: "48rem" },
  { value: "wide", measure: "56rem" },
] as const;

/**
 * The form of a safety message. `subtle` is the quiet box with the level as
 * its left edge, `iso` the signal word panel in a thin frame (after
 * ISO 3864), `ansi` the panel without a frame (after ANSI Z535.6). It stands
 * as `data-hazard-form` on `html`; `subtle` sets no attribute.
 */
export const HAZARD_FORMS = ["subtle", "iso", "ansi"] as const;
export type HazardForm = (typeof HAZARD_FORMS)[number];

/**
 * Whether a reader folds a safety message: `no`, or the signal word panel
 * is a switch and the message is `open` or `closed` when the page loads.
 * It stands as `data-hazards-collapsible` on `html`; `no` sets no attribute.
 */
export const HAZARD_COLLAPSIBLE = ["no", "open", "closed"] as const;
export type HazardCollapsible = (typeof HAZARD_COLLAPSIBLE)[number];

/**
 * The safety alert sign of a notice, which warns of damage to things:
 * `show`, or `hide` as ANSI Z535.6 provides. `hide` stands as
 * `data-notice-sign` on `html`.
 */
export const NOTICE_SIGNS = ["show", "hide"] as const;
export type NoticeSign = (typeof NOTICE_SIGNS)[number];

export const LIMITS = {
  /** In percent of the font size of the browser. */
  fontSize: { min: 90, max: 125, step: 5, base: 100 },
  /** In hundredths: 180 is a line height of 1.80. */
  lineHeight: { min: 130, max: 220, step: 5 },
  radius: { min: 0, max: 24, step: 1 },
  id: 40,
  name: 60,
  count: 50,
} as const;

export const COLOUR = /^#[0-9a-f]{6}$/;

const Colour = z.string().regex(COLOUR);
/** A text of the shell: one line without control characters. It never becomes CSS or HTML. */
const line = (length: number, empty: boolean) =>
  z
    .string()
    .trim()
    .min(empty ? 0 : 1)
    .max(length)
    .regex(/^\P{Cc}*$/u);
const Font = z.enum(FONT_KEYS);

/** Only the differences from the base; what is missing follows it. */
export const StyleValues = z
  .object({
    canvas: Colour,
    surface: Colour,
    line: Colour,
    ink: Colour,
    muted: Colour,
    accent: Colour,
    accentHover: Colour,
    headerGround: Colour,
    headerText: Colour,
    headerMuted: Colour,
    headerAccent: Colour,
    human: Colour,
    machine: Colour,
    unverified: Colour,
    lifecycle: Colour,
    title: line(40, false),
    footer: line(160, true),
    bodyFont: Font,
    headingFont: Font,
    headingWeight: z.union([z.literal(400), z.literal(600), z.literal(700)]),
    fontSize: z.number().int().min(LIMITS.fontSize.min).max(LIMITS.fontSize.max),
    lineHeight: z
      .number()
      .int()
      .min(LIMITS.lineHeight.min)
      .max(LIMITS.lineHeight.max)
      .multipleOf(LIMITS.lineHeight.step),
    radius: z.number().int().min(LIMITS.radius.min).max(LIMITS.radius.max),
    readingWidth: z.enum(["narrow", "normal", "wide"]),
    hazardForm: z.enum(HAZARD_FORMS),
    hazardsCollapsible: z.enum(HAZARD_COLLAPSIBLE),
    noticeSign: z.enum(NOTICE_SIGNS),
    badgeShape: z.enum(BADGE_SHAPES),
    badgeFill: z.enum(BADGE_FILLS),
    badgeCase: z.enum(BADGE_CASES),
    buttonShape: z.enum(BUTTON_SHAPES),
  })
  .partial()
  .strict();
export type StyleValues = z.infer<typeof StyleValues>;

const Name = z
  .string()
  .trim()
  .min(1)
  .max(LIMITS.name)
  .regex(/^\P{Cc}*$/u);

/** The base of a custom variant. Read at the check, so that a later registration counts. */
const Base = z
  .string()
  .overwrite(currentStyleId)
  .refine(isStyle, { error: "no shipped variant" });

/** What comes when saving: name, base, values. The identifier stands in the address. */
export const StyleInput = z.object({ name: Name, base: Base, values: StyleValues }).strict();

/** A custom variant as it is stored, `<id>.json`. */
export const CustomStyle = z
  .object({
    id: z.string().regex(SLUG).max(LIMITS.id),
    name: Name,
    // A variant stored on a base that is no longer shipped stands on the default.
    base: Base.catch(DEFAULT_STYLE),
    values: StyleValues,
  })
  .strict();
export type CustomStyle = z.infer<typeof CustomStyle>;

/** An identifier under which a custom variant may be stored: none a shipped variant has or had. */
export function isCustomId(value: string): boolean {
  return SLUG.test(value) && value.length <= LIMITS.id && !isStyle(currentStyleId(value));
}

/* --- From the values to CSS --------------------------------------------------- */

/**
 * Every property a custom variant can set on the element `html`. On a change
 * exactly these are removed again.
 */
export const PROPERTIES = [
  ...new Set([
    ...COLOURS.flatMap((c) => [...c.tokens]),
    "--color-okf-accent-soft",
    ...HEADER_COLOURS.map((c) => c.token),
    ...BADGE_COLOURS.map((c) => c.token),
    ...FONT_ROLES.map((f) => f.token),
    "--okf-heading-weight",
    "--radius-okf-sm",
    "--radius-okf",
    "--radius-okf-lg",
    "--leading-okf-body",
    "--container-okf-prose",
    "font-size",
  ]),
] as const;

/**
 * The values of a custom variant as CSS properties. Only hex colours, stacks
 * from the font catalogue and numbers within their limits get in; the input
 * must have passed `StyleValues`.
 */
export function styleCss(values: StyleValues): Record<string, string> {
  const css: Record<string, string> = {};
  for (const c of COLOURS) {
    const value = values[c.key];
    if (value) for (const token of c.tokens) css[token] = value;
  }
  // The ground of badges and of the current entry follows the accent.
  if (values.accent) {
    css["--color-okf-accent-soft"] =
      `color-mix(in oklab, ${values.accent} 12%, var(--color-okf-canvas))`;
  }
  for (const c of [...HEADER_COLOURS, ...BADGE_COLOURS]) {
    const value = values[c.key];
    if (value) css[c.token] = value;
  }
  for (const f of FONT_ROLES) {
    const key = values[f.key];
    const stack = key ? font(key)?.stack : null;
    if (stack) css[f.token] = stack;
  }
  if (values.headingWeight) css["--okf-heading-weight"] = String(values.headingWeight);
  if (values.radius !== undefined) {
    const r = values.radius;
    css["--radius-okf-sm"] = `${Math.round(r / 3)}px`;
    css["--radius-okf"] = `${Math.round((r * 2) / 3)}px`;
    css["--radius-okf-lg"] = `${r}px`;
  }
  if (values.lineHeight) css["--leading-okf-body"] = (values.lineHeight / 100).toFixed(2);
  if (values.readingWidth) {
    css["--container-okf-prose"] = READING_WIDTHS.find(
      (w) => w.value === values.readingWidth,
    )!.measure;
  }
  if (values.fontSize && values.fontSize !== LIMITS.fontSize.base) {
    css["font-size"] = `${values.fontSize}%`;
  }
  return css;
}

/** Every attribute a variant can set on the element `html`. The rules stand in `variants.css`. */
export const ATTRIBUTES = [
  "data-header",
  "data-heading-weight",
  "data-hazard-form",
  "data-hazards-collapsible",
  "data-notice-sign",
  "data-badge-shape",
  "data-badge-fill",
  "data-badge-case",
  "data-button-shape",
  "data-tile-frame",
] as const;

/**
 * The settings that act as attributes: the presets of the base, extended by
 * the values of the custom variant. The defaults set no attribute.
 */
export function styleAttributes(
  base: StyleId,
  values: StyleValues = {},
): Record<string, string> {
  const presets = shippedStyle(base).presets;
  const attributes: Record<string, string> = {};
  // The parts of the header that have a colour of their own: those of the base
  // and those the custom variant sets. Only for these the rules apply.
  const parts = new Set<HeaderPart>(presets.header ?? []);
  for (const c of HEADER_COLOURS) if (values[c.key]) parts.add(c.part);
  if (parts.size > 0) {
    attributes["data-header"] = HEADER_PARTS.filter((p) => parts.has(p)).join(" ");
  }
  if (values.headingWeight) attributes["data-heading-weight"] = "";
  const form = values.hazardForm ?? presets.hazardForm;
  if (form && form !== "subtle") attributes["data-hazard-form"] = form;
  const collapsible = values.hazardsCollapsible ?? presets.hazardsCollapsible;
  if (collapsible && collapsible !== "no") {
    attributes["data-hazards-collapsible"] = collapsible;
  }
  if ((values.noticeSign ?? presets.noticeSign) === "hide") {
    attributes["data-notice-sign"] = "hide";
  }
  const shape = values.badgeShape ?? presets.badgeShape;
  if (shape && shape !== "pill") attributes["data-badge-shape"] = shape;
  const fill = values.badgeFill ?? presets.badgeFill;
  if (fill && fill !== "soft") attributes["data-badge-fill"] = fill;
  if ((values.badgeCase ?? presets.badgeCase) === "upper") {
    attributes["data-badge-case"] = "upper";
  }
  // A base with buttons of its own form needs the attribute for `radius` too,
  // so that the rule of the attribute wins over the rule of the base.
  const button = values.buttonShape ?? presets.buttonShape;
  if (button && (button !== "radius" || presets.buttonShape)) {
    attributes["data-button-shape"] = button;
  }
  if (presets.tileFrame) attributes["data-tile-frame"] = presets.tileFrame;
  return attributes;
}

/** The texts of the shell as they apply with these values: set, or the defaults. */
export function shellTexts(values: StyleValues, defaults: ShellTexts): ShellTexts {
  return {
    title: values.title ?? defaults.title,
    footer: values.footer ?? defaults.footer,
  };
}

/** Sets the texts of the shell into the page, only as text. Only in the browser. */
export function applyShellTexts(texts: ShellTexts): void {
  for (const t of SHELL_TEXTS) {
    for (const place of document.querySelectorAll(`[${SHELL_ATTRIBUTE}="${t.slot}"]`)) {
      place.textContent = texts[t.key];
    }
  }
}

/** Sets a variant on an element, as a rule `html`. Only in the browser. */
export function applyStyle(
  element: HTMLElement,
  base: StyleId,
  custom: { id: string; values: StyleValues } | null,
): void {
  for (const p of PROPERTIES) element.style.removeProperty(p);
  for (const a of ATTRIBUTES) element.removeAttribute(a);
  element.setAttribute("data-style", base);
  for (const [name, value] of Object.entries(styleAttributes(base, custom?.values))) {
    element.setAttribute(name, value);
  }
  if (!custom) {
    element.removeAttribute("data-style-custom");
    return;
  }
  element.setAttribute("data-style-custom", custom.id);
  for (const [name, value] of Object.entries(styleCss(custom.values))) {
    element.style.setProperty(name, value);
  }
}

/* --- The script ------------------------------------------------------------ */

/**
 * The cookie with the style variant a visitor chose for himself. It holds
 * the identifier only; whether it applies decides the server.
 */
export const PERSONAL_STYLE_COOKIE = "okf-style";

/**
 * The script behind `/style.js`: sets the variant that applies, for
 * everyone or as the visitor chose it, on the element `html`, before the
 * page is painted. It holds only the identifier of a known variant,
 * attributes and checked values, never a value from the request as sent,
 * never a name or a text of a variant. The texts of the shell come from the
 * server with the page.
 */
export function styleScript(applied: StyleId | CustomStyle): string {
  const custom = typeof applied === "string" ? null : applied;
  const base = custom ? custom.base : (applied as StyleId);
  const data = {
    s: base,
    k: custom ? custom.id : null,
    a: styleAttributes(base, custom?.values),
    c: custom ? styleCss(custom.values) : {},
  };
  return (
    `(function(){var v=${JSON.stringify(data)},d=document.documentElement,n;` +
    `d.setAttribute("data-style",v.s);if(v.k)d.setAttribute("data-style-custom",v.k);` +
    `for(n in v.a)d.setAttribute(n,v.a[n]);for(n in v.c)d.style.setProperty(n,v.c[n])})();\n`
  );
}

/* --- Contrast ---------------------------------------------------------------- */

function luminance(hex: string): number {
  const channel = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channel[0] + 0.7152 * channel[1] + 0.0722 * channel[2];
}

/** The contrast ratio of two hex colours after WCAG, or null for another format. */
export function contrast(a: string, b: string): number | null {
  if (!COLOUR.test(a) || !COLOUR.test(b)) return null;
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}
