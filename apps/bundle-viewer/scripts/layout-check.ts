import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import {
  LEAST_CONTRAST,
  type LayoutManifest,
  type ResolvedLayout,
  layoutContrast,
  missingInStandard,
  resolveLayout,
  weakContrasts,
} from "@okfmono/okf-styles/layout";
import {
  LAYOUT_CLASSES,
  LAYOUT_PICTURE_CLASSES,
  LAYOUT_PLACES,
  STANDARD_LAYOUT,
  ViewerLayout,
} from "../src/lib/layouts";

/**
 * The check of the folders under `layouts/`. It names every fault with the
 * layout and the file, and never stops at the first one. `test/layouts.test.ts`
 * runs it on the shipped layouts, so `npm run check` fails on a fault.
 */

/** The largest file of a picture in bytes. */
export const PICTURE_LIMIT = 300 * 1024;

/** The largest file of a font in bytes. A reader loads it before the text looks right. */
export const FONT_LIMIT = 200 * 1024;

const MANIFEST = "layout.json";
const SHEET = "layout.css";
const PICTURES = "images";
const FONTS = "fonts";

/** At-rules that keep a style sheet to itself; `@import` and `@font-face` would load files. */
const AT_RULES = ["media", "supports", "container", "keyframes"];

/** Every fault of the style sheet of a layout. */
export function sheetFaults(id: string, css: string): string[] {
  const faults: string[] = [];
  const scope = `:root[data-style="${id}"]`;
  const classes = new Set<string>([...LAYOUT_CLASSES, ...LAYOUT_PICTURE_CLASSES]);
  let root: postcss.Root;
  try {
    root = postcss.parse(css);
  } catch (error) {
    return [`does not parse: ${(error as Error).message}`];
  }
  root.walkAtRules((rule) => {
    const name = rule.name.toLowerCase();
    if (!AT_RULES.includes(name)) faults.push(`@${rule.name} is not allowed`);
    // The name of an animation holds for the whole page, whatever layout applies.
    else if (name === "keyframes" && !rule.params.startsWith(`okf-${id}-`)) {
      faults.push(`@keyframes ${rule.params} must begin with okf-${id}-`);
    }
  });
  root.walkRules((rule) => {
    const parent = rule.parent;
    if (parent?.type === "atrule" && (parent as postcss.AtRule).name === "keyframes") return;
    if (parent?.type === "rule") {
      faults.push(`${rule.selector}: a rule does not stand inside another`);
      return;
    }
    for (const selector of rule.selectors) {
      // The scope is the root itself: what follows it must not leave it.
      const after = selector.slice(scope.length);
      if (!selector.startsWith(scope) || /^\s*[+~]/.test(after)) {
        faults.push(`${selector}: must begin with ${scope}`);
      }
      const bare = selector.replace(/"[^"]*"|'[^']*'/g, "");
      for (const [, name] of bare.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) {
        if (!classes.has(name)) faults.push(`.${name} is no class of the contract`);
      }
    }
  });
  root.walkDecls((declaration) => {
    // Pictures come through the places; only a drawing written into the sheet stands here.
    // A quoted address is taken whole: a drawing may hold a `url(#…)` of its own.
    const addresses = declaration.value.matchAll(
      /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi,
    );
    for (const [, double, single, bare] of addresses) {
      const target = double ?? single ?? bare;
      if (!target.startsWith("data:image/")) {
        faults.push(`${declaration.prop}: url(${target}) loads a file`);
      }
    }
    if (/image-set\(/i.test(declaration.value)) {
      faults.push(`${declaration.prop}: image-set() is not allowed`);
    }
  });
  return [...new Set(faults)];
}

/** The style sheet of the components, where the colours of the safety messages stand. */
const COMPONENTS = path.resolve(
  import.meta.dirname,
  "../../../packages/okf-react/src/styles.css",
);

/** The colour of the signal word of each safety message, by its level. */
export function signalColours(): Record<string, string> {
  const rules = fs
    .readFileSync(COMPONENTS, "utf8")
    .matchAll(/^\.okf-hazard--([a-z]+) \{\s*--okf-hazard: (#[0-9a-f]{6});/gm);
  return Object.fromEntries([...rules].map(([, level, colour]) => [level, colour]));
}

/**
 * The safety messages that cannot be read on the ground of a layout. Their
 * colours are the same in every layout, so the ground must suit them, and a
 * dark one does not.
 */
function safetyFaults(layout: ResolvedLayout): string[] {
  return Object.entries(signalColours()).flatMap(([level, colour]) =>
    (["canvas", "surface"] as const)
      .map((ground) => ({ ground, ratio: layoutContrast(colour, layout.colors[ground]) }))
      .filter(({ ratio }) => ratio < LEAST_CONTRAST)
      .map(
        ({ ground, ratio }) =>
          `${MANIFEST}: the safety message ${level} on ${ground} has a contrast of ${ratio.toFixed(2)}:1`,
      ),
  );
}

/** Whether the content of a file is what its name says. */
function isPicture(file: string): boolean {
  const content = fs.readFileSync(file);
  if (file.endsWith(".svg")) return /<svg[\s>]/.test(content.toString("utf8"));
  return (
    content.toString("latin1", 0, 4) === "RIFF" && content.toString("latin1", 8, 12) === "WEBP"
  );
}

/** Every fault of the pictures of a layout: missing, unused, too large, not what they say. */
function pictureFaults(folder: string, manifest: LayoutManifest): string[] {
  const directory = path.join(folder, PICTURES);
  const there = fs.existsSync(directory) ? fs.readdirSync(directory).sort() : [];
  const named = new Set(
    Object.values(manifest.images ?? {}).flatMap((picture) => (picture ? [picture.file] : [])),
  );
  const faults: string[] = [];
  if (named.size > 0 && !manifest.credits) {
    faults.push(`${MANIFEST}: own pictures need \`credits\``);
  }
  for (const file of named) {
    if (!there.includes(file)) faults.push(`${PICTURES}/${file} is missing`);
  }
  for (const file of there) {
    const at = `${PICTURES}/${file}`;
    if (!named.has(file)) {
      faults.push(`${at} stands in no place`);
      continue;
    }
    const full = path.join(directory, file);
    const { size } = fs.statSync(full);
    if (size > PICTURE_LIMIT) {
      faults.push(`${at} has ${Math.ceil(size / 1024)} KB, at most ${PICTURE_LIMIT / 1024}`);
    }
    if (!isPicture(full)) faults.push(`${at} is not the format its name says`);
  }
  return faults;
}

/** Every fault of the fonts of a layout: missing, unused, too large, no WOFF2. */
function fontFaults(folder: string, manifest: LayoutManifest): string[] {
  const directory = path.join(folder, FONTS);
  const there = fs.existsSync(directory) ? fs.readdirSync(directory).sort() : [];
  const own = Object.values(manifest.ownFonts ?? {});
  const fonts = new Set(own.flatMap(({ files }) => files.map(({ file }) => file)));
  const named = new Set([...fonts, ...own.map(({ license }) => license)]);
  const faults = [...named]
    .filter((file) => !there.includes(file))
    .map((file) => `${FONTS}/${file} is missing`);
  for (const file of there) {
    const at = `${FONTS}/${file}`;
    if (!named.has(file)) faults.push(`${at} belongs to no font`);
    if (!fonts.has(file)) continue;
    const content = fs.readFileSync(path.join(directory, file));
    if (content.length > FONT_LIMIT) {
      const size = Math.ceil(content.length / 1024);
      faults.push(`${at} has ${size} KB, at most ${FONT_LIMIT / 1024}`);
    }
    if (content.toString("latin1", 0, 4) !== "wOF2") faults.push(`${at} is no WOFF2 file`);
  }
  return faults;
}

/** The manifest of a folder, or its faults. */
function readManifest(folder: string): { manifest?: LayoutManifest; faults: string[] } {
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(path.join(folder, MANIFEST), "utf8"));
  } catch (error) {
    return { faults: [`${MANIFEST}: ${(error as Error).message}`] };
  }
  const checked = ViewerLayout.safeParse(raw);
  if (!checked.success) {
    return {
      faults: checked.error.issues.map(
        (issue) => `${MANIFEST}: ${[...issue.path, issue.message].join(": ")}`,
      ),
    };
  }
  const manifest = checked.data as LayoutManifest;
  const name = path.basename(folder);
  return {
    manifest,
    faults:
      manifest.id === name ? [] : [`${MANIFEST}: id is ${manifest.id}, the folder ${name}`],
  };
}

export type CheckedLayouts = {
  /** The layouts whose manifest could be read, by identifier, the standard first. */
  layouts: LayoutManifest[];
  /** Every fault as `<folder>: <what>`. */
  faults: string[];
};

/** Reads and checks every layout of a directory. */
export function checkLayouts(directory: string): CheckedLayouts {
  const names = fs
    .readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) =>
      a === STANDARD_LAYOUT ? -1 : b === STANDARD_LAYOUT ? 1 : a.localeCompare(b, "en"),
    );
  const layouts: LayoutManifest[] = [];
  const faults: string[] = [];
  const add = (name: string, found: string[]) =>
    faults.push(...found.map((fault) => `${name}: ${fault}`));

  let standard: LayoutManifest | null = null;
  for (const name of names) {
    const folder = path.join(directory, name);
    const read = readManifest(folder);
    add(name, read.faults);
    const sheet = path.join(folder, SHEET);
    if (fs.existsSync(sheet)) {
      const found = sheetFaults(name, fs.readFileSync(sheet, "utf8"));
      add(
        name,
        found.map((fault) => `${SHEET}: ${fault}`),
      );
    }
    const known = [MANIFEST, SHEET, PICTURES, FONTS];
    for (const entry of fs.readdirSync(folder)) {
      if (!known.includes(entry)) add(name, [`${entry} does not belong to a layout`]);
    }
    if (!read.manifest) continue;
    layouts.push(read.manifest);
    add(name, pictureFaults(folder, read.manifest));
    add(name, fontFaults(folder, read.manifest));
    if (name === STANDARD_LAYOUT) {
      const missing = missingInStandard(read.manifest, Object.keys(LAYOUT_PLACES));
      add(
        name,
        missing.map((key) => `${MANIFEST}: the standard must name ${key}`),
      );
      if (missing.length === 0) standard = read.manifest;
    }
    // Without a whole standard nothing can be inherited, and its own faults say so.
    if (!standard) continue;
    const resolved = resolveLayout(read.manifest, standard);
    add(name, safetyFaults(resolved));
    add(
      name,
      weakContrasts(resolved).map(
        ({ text, ground, ratio }) =>
          `${MANIFEST}: ${text} on ${ground} has a contrast of ${ratio.toFixed(2)}:1`,
      ),
    );
  }
  // A former identifier means one layout only, never one that exists beside it.
  const taken = new Set(names);
  for (const { id, formerIds = [] } of layouts) {
    for (const former of formerIds) {
      if (taken.has(former)) add(id, [`${MANIFEST}: formerIds: ${former} is taken`]);
      taken.add(former);
    }
  }
  if (!names.includes(STANDARD_LAYOUT)) {
    faults.push(`${STANDARD_LAYOUT}: the standard layout is missing`);
  }
  return { layouts, faults };
}
