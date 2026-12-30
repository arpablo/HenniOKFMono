import { z } from "zod";
import { SLUG } from "@okfmono/okf/slug";
import { font } from "./fonts";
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
  TILE_FRAMES,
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
/** A key of the catalogue in `fonts.ts` or of `ownFonts`; `layoutManifest` checks which there are. */
const FontName = z.string().regex(SLUG);
const Fonts = z.strictObject({ heading: FontName, body: FontName, code: FontName }).partial();

/** The characters of a file that holds only part of a font, as Google Fonts and Fontsource cut them. */
export const FONT_SUBSETS = {
  latin:
    "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
  "latin-ext":
    "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
} as const;

/** What stands in while a font of a layout loads, or for a character it lacks. */
const FALLBACKS = {
  serif: 'Georgia, "Times New Roman", serif',
  sans: "ui-sans-serif, system-ui, sans-serif",
  mono: "ui-monospace, monospace",
} as const;

/** A font a layout brings along in its folder `fonts/`. */
const OwnFont = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(LIMITS.name)
    .regex(/^\P{Cc}*$/u),
  kind: z.enum(["serif", "sans", "mono"]),
  /** The file with the terms under which the font may be passed on. */
  license: z.string().regex(/^[A-Za-z0-9]+(?:[-.][A-Za-z0-9]+)*\.txt$/, {
    error: "a licence is a .txt file",
  }),
  files: z
    .array(
      z.strictObject({
        file: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*\.woff2$/, {
          error: "a file is named in lowercase with hyphens and ends in .woff2",
        }),
        /** One weight, or for a variable font the least and the greatest. */
        weight: z.string().regex(/^[1-9]\d{0,2}(?: [1-9]\d{0,2})?$/, {
          error: 'a weight is "400" or "300 900"',
        }),
        italic: z.boolean().optional(),
        subset: z.enum(["latin", "latin-ext"]).optional(),
      }),
    )
    .min(1),
});
export type LayoutFont = z.infer<typeof OwnFont>;

/** The family under which the style sheet knows an own font. No other layout can have the same. */
export const layoutFontFamily = (id: string, key: string) => `okf-${id}-${key}`;

/** How dark the shadow below a frame is. */
const FRAME_SHADOWS = {
  none: "none",
  soft: "0 1px 2px #0000001f, 0 8px 20px -10px #00000047",
  deep: "0 1px 2px #00000033, 0 16px 30px -12px #00000070",
} as const;

/** A frame around the tiles of the start page, of a folder and of the settings. */
const Frame = z.strictObject({
  /** Whether it holds the picture alone or the whole tile with its text. */
  around: z.enum(TILE_FRAMES),
  /** The moulding in pixels. */
  width: z.number().int().min(1).max(24),
  color: Colour,
  /** The mat between moulding and picture in pixels, and its colour; without one the page's. */
  mat: z.number().int().min(0).max(32).optional(),
  matColor: Colour.optional(),
  radius: Radius.optional(),
  shadow: z.enum(["none", "soft", "deep"]).optional(),
});
export type LayoutFrame = z.infer<typeof Frame>;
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
  const manifest = z.strictObject({
    interface: z.literal(LAYOUT_INTERFACE),
    id: z.string().regex(SLUG).max(LIMITS.id),
    /** Identifiers from before a renaming, which stored choices and bundles may still name. */
    formerIds: z.array(z.string().regex(SLUG).max(LIMITS.id)).min(1).optional(),
    name: Line.max(LIMITS.name),
    description: Texts,
    /** Where the pictures come from and that they may be published. */
    credits: Line.optional(),
    colors: Colours.optional(),
    /** Colours only the style sheet of the layout reads, as `--color-okf-<id>-<name>`. */
    ownColors: z.record(z.string().regex(SLUG), Colour).optional(),
    fonts: Fonts.optional(),
    /** Fonts the layout brings along, by the key `fonts` names them with. */
    ownFonts: z.record(z.string().regex(SLUG).max(LIMITS.id), OwnFont).optional(),
    measures: Measures.optional(),
    presets: Presets.optional(),
    frame: Frame.optional(),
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
  return manifest.superRefine(({ fonts = {}, ownFonts = {} }, context) => {
    const issue = (path: string[], message: string) =>
      context.addIssue({ code: "custom", path, message });
    for (const [role, key] of Object.entries(fonts)) {
      if (key && !font(key) && !Object.hasOwn(ownFonts, key)) {
        issue(["fonts", role], `${key} is neither in the catalogue nor in \`ownFonts\``);
      }
    }
    for (const key of Object.keys(ownFonts)) {
      if (font(key)) issue(["ownFonts", key], "the catalogue has a font of this name");
      else if (!Object.values(fonts).includes(key)) {
        issue(["ownFonts", key], "no key of `fonts` names it");
      }
    }
  });
}
export type LayoutManifest<Place extends string = string> = {
  interface: typeof LAYOUT_INTERFACE;
  id: string;
  formerIds?: string[];
  name: string;
  description: z.infer<typeof Texts>;
  credits?: string;
  colors?: z.infer<typeof Colours>;
  ownColors?: Record<string, string>;
  fonts?: z.infer<typeof Fonts>;
  ownFonts?: Record<string, LayoutFont>;
  measures?: z.infer<typeof Measures>;
  presets?: z.infer<typeof Presets>;
  frame?: LayoutFrame;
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
  formerIds: string[];
  name: string;
  description: z.infer<typeof Texts>;
  colors: Record<LayoutColour | LayoutHeaderColour, string>;
  ownColors: Record<string, string>;
  /** The stack of each role, from the catalogue or a font of the layout. */
  fonts: Record<keyof z.infer<typeof Fonts>, string>;
  measures: Required<z.infer<typeof Measures>>;
  presets: Required<z.infer<typeof Presets>>;
  /** Null without a frame. */
  frame: LayoutFrame | null;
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
  const stackOf = (role: keyof z.infer<typeof Fonts>) => {
    const from = layout.fonts?.[role] ? layout : standard;
    const key = from.fonts![role]!;
    const own = from.ownFonts?.[key];
    return own
      ? `"${layoutFontFamily(from.id, key)}", ${FALLBACKS[own.kind]}`
      : font(key)!.stack;
  };
  return {
    id: layout.id,
    formerIds: layout.formerIds ?? [],
    name: layout.name,
    description: layout.description,
    colors: { ...page, ...header },
    ownColors: layout.ownColors ?? {},
    fonts: { heading: stackOf("heading"), body: stackOf("body"), code: stackOf("code") },
    measures: { ...standard.measures, ...layout.measures } as ResolvedLayout["measures"],
    presets: { ...standard.presets, ...layout.presets } as ResolvedLayout["presets"],
    frame: layout.frame ?? standard.frame ?? null,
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
  tokens["--font-okf-display"] = layout.fonts.heading;
  tokens["--font-okf-body"] = layout.fonts.body;
  tokens["--font-okf-mono"] = layout.fonts.code;
  tokens["--radius-okf-sm"] = `${corners.sm / 16}rem`;
  tokens["--radius-okf"] = `${corners.md / 16}rem`;
  tokens["--radius-okf-lg"] = `${corners.lg / 16}rem`;
  tokens["--leading-okf-body"] = String(layout.measures.lineHeight);
  tokens["--container-okf-prose"] = `${layout.measures.readingWidth}rem`;
  if (layout.frame) {
    const { width, color, mat = 0, matColor, radius = 0, shadow = "none" } = layout.frame;
    tokens["--okf-frame-width"] = `${width}px`;
    tokens["--okf-frame-color"] = color;
    tokens["--okf-frame-mat"] = `${mat}px`;
    tokens["--okf-frame-mat-color"] = matColor ?? "var(--color-okf-canvas)";
    tokens["--okf-frame-radius"] = `${radius}px`;
    tokens["--okf-frame-shadow"] = FRAME_SHADOWS[shadow];
  }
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
    ...(layout.formerIds.length > 0 && { formerIds: layout.formerIds }),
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
      ...(layout.frame && { tileFrame: layout.frame.around }),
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
  // In a frame around a whole tile its text stands on the mat.
  const mat = layout.frame?.around === "tile" ? layout.frame.matColor : undefined;
  return [
    ...pairs.map(([text, ground]) => ({ text, ground: ground as string })),
    ...(mat
      ? (["ink", "text", "muted", "accent"] as const).map((text) => ({
          text,
          ground: "frame.matColor",
        }))
      : []),
  ]
    .map(({ text, ground }) => ({
      text,
      ground,
      ratio: layoutContrast(
        layout.colors[text],
        ground === "frame.matColor" ? mat! : layout.colors[ground as Key],
      ),
    }))
    .filter((pair) => pair.ratio < LEAST_CONTRAST);
}
