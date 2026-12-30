import fs from "node:fs";
import path from "node:path";
import {
  CustomStyle,
  DEFAULT_STYLE,
  LIMITS,
  type ShellTexts,
  StyleInput,
  type StyleId,
  currentStyleId,
  isCustomId,
  isStyle,
  shellTexts,
} from "./style";

/**
 * The storage of the custom style variants and of the choice of the admin:
 * one file per variant, `<id>.json`, and `.chosen` in a directory the
 * application names. Every value is checked against the schema when
 * writing and when reading; a file that does not fit is skipped.
 *
 * The configuration lives on `globalThis`, so that every bundle of a
 * framework sees the same. Without it there are no custom variants and no
 * choice, and the variant OKF applies.
 */

export class StyleRejected extends Error {
  constructor(
    public status: 400 | 404 | 409 | 503,
    message: string,
  ) {
    super(message);
  }
}

export type StylesConfig = {
  /** The directory of the variants and of the choice; it arises at the first write. */
  directory: string;
  /** The variant that applies while the admin has chosen none, as the environment names it. */
  fallback?: string | null;
};

const KEY = Symbol.for("okfmono.styles.config");
const slot = globalThis as unknown as Record<symbol, StylesConfig | undefined>;

export function configureStyles(config: StylesConfig): void {
  slot[KEY] = { directory: path.resolve(config.directory), fallback: config.fallback ?? null };
}

export function clearStylesConfig(): void {
  slot[KEY] = undefined;
}

function config(): StylesConfig | null {
  return slot[KEY] ?? null;
}

function directory(): string {
  const c = config();
  if (!c) throw new StyleRejected(503, "The style variants are not configured.");
  return c.directory;
}

/** The file with the choice of the admin; a dot in front, so that it is no variant. */
const CHOSEN = ".chosen";

/** The path of an identifier. The identifier is checked before a path arises. */
function file(id: string): string {
  if (!isCustomId(id)) {
    throw new StyleRejected(
      400,
      `The identifier has lowercase letters, digits and single hyphens, at most ${LIMITS.id} characters, and is no shipped variant.`,
    );
  }
  return path.join(/*turbopackIgnore: true*/ directory(), `${id}.json`);
}

/** Whether an error only says that the configuration or the file is not there. */
function absent(error: unknown): boolean {
  return (
    (error instanceof StyleRejected && error.status === 503) ||
    (error as NodeJS.ErrnoException).code === "ENOENT"
  );
}

/** Writes beside the target first, then renames: a reader never sees half a file. */
function writeAtomically(target: string, content: string): void {
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(target), { recursive: true });
  const next = `${target}.next`;
  fs.writeFileSync(/*turbopackIgnore: true*/ next, content, "utf8");
  fs.renameSync(/*turbopackIgnore: true*/ next, target);
}

/**
 * Every custom variant, ordered by name. What cannot be read or does not fit
 * the schema is skipped; at most `LIMITS.count`. Without a configuration
 * there are none.
 */
export function customStyles(): CustomStyle[] {
  let dir: string;
  let names: string[];
  try {
    dir = directory();
    names = fs.readdirSync(/*turbopackIgnore: true*/ dir);
  } catch (error) {
    if (absent(error)) return [];
    throw error;
  }
  const styles: CustomStyle[] = [];
  for (const name of names.sort()) {
    if (styles.length >= LIMITS.count) break;
    if (!name.endsWith(".json") || name.startsWith(".")) continue;
    const id = name.slice(0, -".json".length);
    if (!isCustomId(id)) continue;
    try {
      const raw: unknown = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ path.join(dir, name), "utf8"),
      );
      const checked = CustomStyle.safeParse(raw);
      // The identifier in the content must fit the file name.
      if (checked.success && checked.data.id === id) styles.push(checked.data);
    } catch {
      // Unreadable or no JSON: skipped.
    }
  }
  return styles.sort((a, b) => a.name.localeCompare(b.name, "en"));
}

/** Creates or replaces a custom variant. The input is unchecked. */
export function saveStyle(id: string, input: unknown): CustomStyle {
  const target = file(id);
  const checked = StyleInput.safeParse(input);
  if (!checked.success) {
    const issue = checked.error.issues[0];
    throw new StyleRejected(
      400,
      `The variant does not fit the schema (${issue.path.join(".") || "input"}: ${issue.message}).`,
    );
  }
  const existing = customStyles();
  if (!existing.some((s) => s.id === id) && existing.length >= LIMITS.count) {
    throw new StyleRejected(409, `There are at most ${LIMITS.count} custom variants.`);
  }
  const style: CustomStyle = { id, ...checked.data };
  writeAtomically(target, `${JSON.stringify(style, null, 2)}\n`);
  return style;
}

/** Deletes a custom variant. If it was chosen, its base applies afterwards. */
export function deleteStyle(id: string): void {
  const target = file(id);
  const style = customStyles().find((s) => s.id === id);
  if (style && chosenStyle() === id) setChosenStyle(style.base);
  try {
    fs.unlinkSync(/*turbopackIgnore: true*/ target);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new StyleRejected(404, "This variant does not exist.");
    }
    throw error;
  }
}

/* --- The choice for everyone -------------------------------------------------- */

/** Whether an identifier names a shipped or an existing custom variant. */
function known(id: string, custom: readonly CustomStyle[]): boolean {
  return isStyle(id) || custom.some((s) => s.id === id);
}

/**
 * The identifier the admin chose for everyone, or null when none was chosen
 * or the variant is gone.
 */
export function chosenStyle(custom: readonly CustomStyle[] = customStyles()): string | null {
  let raw: string;
  try {
    raw = fs
      .readFileSync(/*turbopackIgnore: true*/ path.join(directory(), CHOSEN), "utf8")
      .trim();
    raw = currentStyleId(raw);
  } catch (error) {
    if (absent(error)) return null;
    throw error;
  }
  return known(raw, custom) ? raw : null;
}

/** The variant the environment names, if it is a known one; otherwise OKF. */
export function defaultStyle(custom: readonly CustomStyle[] = customStyles()): string {
  const raw = currentStyleId(config()?.fallback?.trim() ?? "");
  return raw && known(raw, custom) ? raw : DEFAULT_STYLE;
}

/**
 * Where the variant that applies comes from: the place in the application
 * the page shows, the visitor's own choice, the admin, the environment or
 * the default.
 */
export type StyleOrigin = "place" | "personal" | "chosen" | "environment" | "default";

export type AppliedStyle = {
  id: string;
  origin: StyleOrigin;
  /** The custom variant, if one applies. */
  custom: CustomStyle | null;
  base: StyleId;
};

/**
 * What applies: the variant fixed for the place the page shows (`place`),
 * else the visitor's own choice (`personal`), each when it names a known
 * variant, else for everyone the choice of the admin, else the default
 * from the environment. Whether the visitor may choose, and which place has
 * a variant of its own, decides the caller.
 */
export function appliedStyle(
  custom: readonly CustomStyle[] = customStyles(),
  personal: string | null = null,
  place: string | null = null,
): AppliedStyle {
  for (const [named, origin] of [
    [place, "place"],
    [personal, "personal"],
  ] as const) {
    const id = named && currentStyleId(named);
    if (!id || !known(id, custom)) continue;
    const own = custom.find((s) => s.id === id) ?? null;
    return { id, origin, custom: own, base: own ? own.base : (id as StyleId) };
  }
  const chosen = chosenStyle(custom);
  const id = chosen ?? defaultStyle(custom);
  const origin: StyleOrigin = chosen
    ? "chosen"
    : id !== DEFAULT_STYLE || config()?.fallback?.trim() === DEFAULT_STYLE
      ? "environment"
      : "default";
  const own = custom.find((s) => s.id === id) ?? null;
  return { id, origin, custom: own, base: own ? own.base : (id as StyleId) };
}

/**
 * The texts of the shell that apply: those of the custom variant that
 * applies, with the place and the visitor's own choice, else the defaults
 * of the application. The layout renders them as text.
 */
export function appliedShellTexts(
  defaults: ShellTexts,
  personal: string | null = null,
  place: string | null = null,
): ShellTexts {
  return shellTexts(
    appliedStyle(customStyles(), personal, place).custom?.values ?? {},
    defaults,
  );
}

/** Whether an identifier, also a former one, names a shipped or an existing custom variant. */
export function knownStyle(id: string): boolean {
  return known(currentStyleId(id), customStyles());
}

/** Sets the variant for everyone. Only a known identifier; the input is unchecked. */
export function setChosenStyle(input: unknown): string {
  if (typeof input !== "string" || !knownStyle(input)) {
    throw new StyleRejected(404, "This variant does not exist.");
  }
  const id = currentStyleId(input);
  writeAtomically(path.join(directory(), CHOSEN), `${id}\n`);
  return id;
}
