import { z } from "zod";
import { SLUG } from "@okfmono/okf/slug";
import { FONT_KEYS, font } from "./fonts";
import {
  BADGE_CASES,
  BADGE_FILLS,
  BADGE_SHAPES,
  BUTTON_SHAPES,
  HAZARD_COLLAPSIBLE,
  HAZARD_FORMS,
  HEADER_PARTS,
  LIMITS,
  NOTICE_SIGNS,
  type ShippedStyle,
} from "./style";

/**
 * The contract of a layout: what its manifest, `layout.json`, may say, and
 * how a layout takes over from the standard what it leaves out.
 *
 * The standard names every value; every other layout names only what
 * differs from it and inherits directly from the standard, never from a
 * third one. Which places for pictures there are is a matter of the
 * application, so it passes them to `layoutManifest`.
 *
 * This file also runs in the browser and therefore reads nothing from the
 * file system.
 */

/** The version of the contract a manifest is written for. */
export const LAYOUT_INTERFACE = 1;

/** The colours every layout has, from itself or the standard, each with its token. */
export const LAYOUT_COLOURS = {
  canvas: "--color-okf-canvas",
  surface: "--color-okf-surface",
  line: "--color-okf-line",
  ink: "--color-okf-ink",
  text: "--color-okf-text",
  muted: "--color-okf-muted",
  faint: "--color-okf-faint",
  accent: "--color-okf-accent",
  accentHover: "--color-okf-accent-hover",
  accentSoft: "--color-okf-accent-soft",
  code: "--color-okf-code",
  codeInk: "--color-okf-code-ink",
  human: "--color-okf-human",
  machine: "--color-okf-machine",
  unverified: "--color-okf-unverified",
  lifecycle: "--color-okf-lifecycle",
  error: "--color-okf-error",
  warning: "--color-okf-warning",
  info: "--color-okf-info",
} as const;
export type LayoutColour = keyof typeof LAYOUT_COLOURS;

/**
 * The colours of the header. Without one the header follows the page, also
 * where a layout changes the page, so the standard names none of them.
 */
export const LAYOUT_HEADER_COLOURS = {
  header: { token: "--color-okf-header", follows: "canvas" },
  headerInk: { token: "--color-okf-header-ink", follows: "ink" },
  headerMuted: { token: "--color-okf-header-muted", follows: "muted" },
  headerAccent: { token: "--color-okf-header-accent", follows: "accent" },
} as const satisfies Record<string, { token: string; follows: LayoutColour }>;
export type LayoutHeaderColour = keyof typeof LAYOUT_HEADER_COLOURS;

const HEX = /^#[0-9a-f]{6}$/;
const OKLCH = /^oklch\((\d+(?:\.\d+)?)% (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)\)$/;

/** Only forms whose contrast can be computed: `#rrggbb` or `oklch(52% 0.2 256)`. */
const Colour = z.union([z.string().regex(HEX), z.string().regex(OKLCH)], {
  error: "a colour is #rrggbb in lowercase or oklch(52% 0.2 256)",
});
const Line = z
  .string()
  .trim()
  .min(1)
  .regex(/^\P{Cc}*$/u);
const Texts = z.strictObject({ en: Line, de: Line });
const FontKey = z.enum(FONT_KEYS);
const Radius = z.number().int().min(0).max(LIMITS.radius.max);

const shapeOf = <K extends string, V extends z.ZodType>(keys: readonly K[], value: V) =>
  Object.fromEntries(keys.map((key) => [key, value])) as Record<K, V>;
const keysOf = <T extends object>(value: T) => Object.keys(value) as (keyof T & string)[];

const Colours = z
  .strictObject({
    ...shapeOf(keysOf(LAYOUT_COLOURS), Colour),
    ...shapeOf(keysOf(LAYOUT_HEADER_COLOURS), Colour),
  })
  .partial();
const Fonts = z.strictObject({ heading: FontKey, body: FontKey, code: FontKey }).partial();
const Measures = z
  .strictObject({
    /** The largest corner in pixels, from which the other two follow, or all three. */
    radius: z.union([Radius, z.strictObject({ sm: Radius, md: Radius, lg: Radius })]),
    lineHeight: z
      .number()
      .min(LIMITS.lineHeight.min / 100)
      .max(LIMITS.lineHeight.max / 100),
    /** The width of running text in rem. */
    readingWidth: z.number().min(30).max(70),
    /**
     * The weight the editor shows while a custom variant sets none. It is no
     * token: the headings of a layout get their weight from its `layout.css`.
     */
    headingWeight: z.union([z.literal(400), z.literal(600), z.literal(700)]),
  })
  .partial();
const Presets = z
  .strictObject({
    buttonShape: z.enum(BUTTON_SHAPES),
    badgeShape: z.enum(BADGE_SHAPES),
    badgeFill: z.enum(BADGE_FILLS),
    badgeCase: z.enum(BADGE_CASES),
    hazardForm: z.enum(HAZARD_FORMS),
    hazardsCollapsible: z.enum(HAZARD_COLLAPSIBLE),
    noticeSign: z.enum(NOTICE_SIGNS),
  })
  .partial();

/** A picture in a place: a file of the folder `images/`, and what stays visible when it is cropped. */
const Picture = z.strictObject({
  file: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:webp|svg)$/, {
    error: "a file is named in lowercase with hyphens and ends in .webp or .svg",
  }),
  focus: z
    .string()
    .regex(/^(?:100|\d{1,2})% (?:100|\d{1,2})%$/, { error: 'a focus is written "50% 45%"' })
    .optional(),
  alt: Texts.optional(),
});
export type LayoutPicture = z.infer<typeof Picture>;

/** The places for pictures of an application. */
export type LayoutPlaces = Readonly<
  Record<
    string,
    {
      /** Whether a picture there needs a description; elsewhere it is decoration and has none. */
      described?: boolean;
      /** Whether the place must show a picture; `null` is refused there. */
      filled?: boolean;
      /** Whether an SVG may stand there. */
      vector?: boolean;
    }
  >
>;

/** The schema of `layout.json` for the places of an application. */
export function layoutManifest<P extends LayoutPlaces>(places: P) {
  const names = Object.keys(places) as (keyof P & string)[];
  const place = (name: string) => {
    const rules = places[name];
    const picture = Picture.superRefine((p, context) => {
      const issue = (message: string) => context.addIssue({ code: "custom", message });
      if (rules.described && !p.alt) issue("a picture here needs `alt` in both languages");
      if (!rules.described && p.alt) issue("a picture here is decoration and has no `alt`");
      if (!rules.vector && p.file.endsWith(".svg")) issue("a picture here is a WebP file");
    });
    return rules.filled ? picture : picture.nullable();
  };
  return z.strictObject({
    interface: z.literal(LAYOUT_INTERFACE),
    id: z.string().regex(SLUG).max(LIMITS.id),
    name: Line.max(LIMITS.name),
    description: Texts,
    /** Where the pictures come from and that they may be published. */
    credits: Line.optional(),
    colors: Colours.optional(),
    /** Colours only the style sheet of the layout reads, as `--color-okf-<id>-<name>`. */
    ownColors: z.record(z.string().regex(SLUG), Colour).optional(),
    fonts: Fonts.optional(),
    measures: Measures.optional(),
    presets: Presets.optional(),
    images: z
      .strictObject(
        Object.fromEntries(names.map((name) => [name, place(name)])) as unknown as Record<
          keyof P & string,
          z.ZodType<LayoutPicture | null>
        >,
      )
      .partial()
      .optional(),
  });
}
export type LayoutManifest<Place extends string = string> = {
  interface: typeof LAYOUT_INTERFACE;
  id: string;
  name: string;
  description: z.infer<typeof Texts>;
  credits?: string;
  colors?: z.infer<typeof Colours>;
  ownColors?: Record<string, string>;
  fonts?: z.infer<typeof Fonts>;
  measures?: z.infer<typeof Measures>;
  presets?: z.infer<typeof Presets>;
  images?: Partial<Record<Place, LayoutPicture | null>>;
};

/** What the standard must name and leaves out, as `colors.canvas` or `images.mark`. */
export function missingInStandard(
  standard: LayoutManifest,
  places: readonly string[],
): string[] {
  const absent = (group: string, value: object | undefined, keys: readonly string[]) =>
    keys.filter((key) => !value || !(key in value)).map((key) => `${group}.${key}`);
  return [
    ...absent("colors", standard.colors, keysOf(LAYOUT_COLOURS)),
    ...absent("fonts", standard.fonts, keysOf(Fonts.shape)),
    ...absent("measures", standard.measures, keysOf(Measures.shape)),
    ...absent("presets", standard.presets, keysOf(Presets.shape)),
    ...absent("images", standard.images, places),
  ];
}

/** A layout with everything it takes over from the standard. */
export type ResolvedLayout<Place extends string = string> = {
  id: string;
  name: string;
  description: z.infer<typeof Texts>;
  colors: Record<LayoutColour | LayoutHeaderColour, string>;
  ownColors: Record<string, string>;
  fonts: Required<z.infer<typeof Fonts>>;
  measures: Required<z.infer<typeof Measures>>;
  presets: Required<z.infer<typeof Presets>>;
  /** Each picture with the layout whose folder holds its file; null leaves the place empty. */
  images: Record<Place, (LayoutPicture & { layout: string }) | null>;
};

/**
 * Fills a layout from the standard. The standard must be complete
 * (`missingInStandard`); given as its own layout it is only filled in form.
 * An inherited picture brings its focus and its description along.
 */
export function resolveLayout<Place extends string>(
  layout: LayoutManifest<Place>,
  standard: LayoutManifest<Place>,
): ResolvedLayout<Place> {
  const page = { ...standard.colors, ...layout.colors } as Record<LayoutColour, string>;
  const header = Object.fromEntries(
    keysOf(LAYOUT_HEADER_COLOURS).map((key) => [
      key,
      layout.colors?.[key] ?? page[LAYOUT_HEADER_COLOURS[key].follows],
    ]),
  ) as Record<LayoutHeaderColour, string>;
  const images = {} as ResolvedLayout<Place>["images"];
  for (const place of Object.keys(standard.images ?? {}) as Place[]) {
    const own = layout.images?.[place];
    const from = own === undefined ? standard : layout;
    const picture = from.images?.[place];
    images[place] = picture ? { ...picture, layout: from.id } : null;
  }
  return {
    id: layout.id,
    name: layout.name,
    description: layout.description,
    colors: { ...page, ...header },
    ownColors: layout.ownColors ?? {},
    fonts: { ...standard.fonts, ...layout.fonts } as ResolvedLayout["fonts"],
    measures: { ...standard.measures, ...layout.measures } as ResolvedLayout["measures"],
    presets: { ...standard.presets, ...layout.presets } as ResolvedLayout["presets"],
    images,
  };
}

/**
 * The tokens of a layout, every one of them: a sample of one layout inside
 * a page in another must not take a value from the page around it.
 */
export function layoutTokens(layout: ResolvedLayout): Record<string, string> {
  const { radius } = layout.measures;
  const corners =
    typeof radius === "number"
      ? { sm: Math.round(radius / 3), md: Math.round((radius * 2) / 3), lg: radius }
      : radius;
  const tokens: Record<string, string> = {};
  for (const key of keysOf(LAYOUT_COLOURS)) tokens[LAYOUT_COLOURS[key]] = layout.colors[key];
  for (const key of keysOf(LAYOUT_HEADER_COLOURS)) {
    tokens[LAYOUT_HEADER_COLOURS[key].token] = layout.colors[key];
  }
  for (const [name, value] of Object.entries(layout.ownColors)) {
    tokens[`--color-okf-${layout.id}-${name}`] = value;
  }
  tokens["--font-okf-display"] = font(layout.fonts.heading)!.stack;
  tokens["--font-okf-body"] = font(layout.fonts.body)!.stack;
  tokens["--font-okf-mono"] = font(layout.fonts.code)!.stack;
  tokens["--radius-okf-sm"] = `${corners.sm / 16}rem`;
  tokens["--radius-okf"] = `${corners.md / 16}rem`;
  tokens["--radius-okf-lg"] = `${corners.lg / 16}rem`;
  tokens["--leading-okf-body"] = String(layout.measures.lineHeight);
  tokens["--container-okf-prose"] = `${layout.measures.readingWidth}rem`;
  return tokens;
}

/**
 * A layout as a shipped variant (`registerStyles`). A preset equal to the
 * one without a value is left out, because it sets no attribute.
 */
export function layoutStyle(
  layout: ResolvedLayout,
  own: LayoutManifest["colors"],
): ShippedStyle {
  const { radius, headingWeight } = layout.measures;
  const { presets } = layout;
  // The keys of the header stand in the order of its parts.
  const header = HEADER_PARTS.filter((_, i) => own?.[keysOf(LAYOUT_HEADER_COLOURS)[i]]);
  return {
    id: layout.id,
    name: layout.name,
    description: layout.description,
    base: { headingWeight, radius: typeof radius === "number" ? radius : radius.lg },
    presets: {
      ...(header.length > 0 && { header }),
      ...(presets.hazardForm !== "subtle" && { hazardForm: presets.hazardForm }),
      ...(presets.hazardsCollapsible !== "no" && {
        hazardsCollapsible: presets.hazardsCollapsible,
      }),
      ...(presets.noticeSign !== "show" && { noticeSign: presets.noticeSign }),
      ...(presets.badgeShape !== "pill" && { badgeShape: presets.badgeShape }),
      ...(presets.badgeFill !== "soft" && { badgeFill: presets.badgeFill }),
      ...(presets.badgeCase !== "normal" && { badgeCase: presets.badgeCase }),
      ...(presets.buttonShape !== "radius" && { buttonShape: presets.buttonShape }),
    },
  };
}

/* --- Contrast ---------------------------------------------------------------- */

/** The least contrast of text on its ground after WCAG 2, level AA. */
export const LEAST_CONTRAST = 4.5;

/** The relative luminance of a colour of a manifest. */
function luminance(colour: string): number {
  const oklch = OKLCH.exec(colour);
  let rgb: number[];
  if (oklch) {
    // OKLCH to linear sRGB, after https://www.w3.org/TR/css-color-4/#color-conversion-code
    const [l, c, h] = [Number(oklch[1]) / 100, Number(oklch[2]), Number(oklch[3])];
    const [a, b] = [Math.cos((h * Math.PI) / 180) * c, Math.sin((h * Math.PI) / 180) * c];
    const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
    rgb = [
      4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
      -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
      -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
    ].map((channel) => Math.min(1, Math.max(0, channel)));
  } else {
    rgb = [1, 3, 5].map((i) => {
      const channel = parseInt(colour.slice(i, i + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
  }
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

/** The contrast ratio of two colours of a manifest. */
export function layoutContrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The colours that carry text on the page. `faint` is for signs beside text and left out. */
const ON_PAGE: readonly LayoutColour[] = [
  "ink",
  "text",
  "muted",
  "accent",
  "accentHover",
  "human",
  "machine",
  "unverified",
  "lifecycle",
  "error",
  "warning",
  "info",
];

/** The pairs of text and ground of a layout below the least contrast. */
export function weakContrasts(
  layout: ResolvedLayout,
): Array<{ text: string; ground: string; ratio: number }> {
  type Key = LayoutColour | LayoutHeaderColour;
  const pairs: Array<[Key, Key]> = [
    ...ON_PAGE.flatMap((text): Array<[Key, Key]> => [
      [text, "canvas"],
      [text, "surface"],
    ]),
    ["codeInk", "code"],
    ["headerInk", "header"],
    ["headerMuted", "header"],
    ["headerAccent", "header"],
  ];
  return pairs
    .map(([text, ground]) => ({
      text,
      ground,
      ratio: layoutContrast(layout.colors[text], layout.colors[ground]),
    }))
    .filter((pair) => pair.ratio < LEAST_CONTRAST);
}
