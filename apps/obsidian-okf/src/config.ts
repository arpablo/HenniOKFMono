import path from "node:path";
import { type Timestamp, parseTimestamp } from "@okfmono/okf/timestamp";
import { ProducerError, type SourceFiles } from "@okfmono/okf-producer/converter";

/**
 * How a vault is converted, as its owner says it in a file at the root of the
 * vault. Everything in it is optional. A mistake in it ends the conversion:
 * a misspelled key must not publish what it was meant to keep out.
 */

/** The file, at the root of the vault. It never goes into the bundle. */
export const CONFIG_FILE = "obsidian-okf.json";

export const DEFAULT_TYPE = "Concept";

export type Config = {
  /** Whether every note is converted, or only those with a mark. */
  convert: "all" | "marked";
  /** What marks a note; one of them is enough. */
  marks: { properties: Record<string, unknown>; tags: string[]; folders: string[] };
  /** Folders that are left out, with all their files. */
  exclude: string[];
  types: {
    /** The type of a note that has none and lies in none of `folders`. */
    default: string;
    /** The type in OKF by the type in the vault; one that is not named stays. */
    map: Record<string, string>;
    /** The type of the notes without one, by their folder. */
    folders: Record<string, string>;
  };
  /** The notes that become maps, whatever their type. */
  maps: { types: string[]; folders: string[]; files: string[] };
  /** The properties with the time of the last change; the first with a date counts. */
  modified: string[];
};

const fail = (text: string): never => {
  throw new ProducerError(`${CONFIG_FILE}: ${text}`);
};

const isMapping = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** A mapping with none but the known keys; an empty one when it is not given. */
function mapping(value: unknown, name: string, known?: string[]): Record<string, unknown> {
  if (value === undefined) return {};
  if (!isMapping(value)) return fail(`${name} is an object in braces.`);
  const other = known && Object.keys(value).find((k) => !known.includes(k));
  if (known && other !== undefined) {
    const place = name === "the file" ? "the file" : `"${name}"`;
    fail(`${place} knows no key "${other}", only ${known.join(", ")}.`);
  }
  return value;
}

function texts(value: unknown, name: string): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every(isText)) {
    return fail(`"${name}" is a list of texts in brackets.`);
  }
  return value.map((t) => t.trim());
}

function named(value: unknown, name: string): Record<string, string> {
  const out = mapping(value, `"${name}"`);
  for (const [key, type] of Object.entries(out)) {
    if (!isText(type)) fail(`"${name}" needs a text for "${key}".`);
  }
  return out as Record<string, string>;
}

/** A path as it stands in the vault, whatever slashes surround it. */
function placeOf(text: string, name: string): string {
  const place = path.posix
    .normalize(text.trim().replaceAll("\\", "/"))
    .replace(/^\/+|\/+$/g, "");
  if (place === "" || place === "." || place === ".." || place.startsWith("../")) {
    return fail(`"${name}" names "${text}", which is no place in the vault.`);
  }
  return place;
}

/** Reads the text of the file. */
export function parseConfig(text: string): Config {
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch (error) {
    return fail(`it is no valid JSON. ${(error as Error).message}`);
  }
  const root = mapping(json, "the file", [
    "convert",
    "marks",
    "exclude",
    "types",
    "maps",
    "modified",
  ]);
  const { convert = "all" } = root;
  if (convert !== "all" && convert !== "marked") return fail('"convert" is "all" or "marked".');

  const places = (value: unknown, name: string) =>
    texts(value, name).map((p) => placeOf(p, name));
  const marks = mapping(root.marks, "marks", ["properties", "tags", "folders"]);
  const types = mapping(root.types, "types", ["default", "map", "folders"]);
  const maps = mapping(root.maps, "maps", ["types", "folders", "files"]);
  if (types.default !== undefined && !isText(types.default)) {
    return fail('"types.default" is a text.');
  }
  const properties = mapping(marks.properties, '"marks.properties"');
  for (const [key, value] of Object.entries(properties)) {
    if (!["string", "number", "boolean"].includes(typeof value)) {
      fail(`"marks.properties" needs a text, a number, true or false for "${key}".`);
    }
  }
  const config: Config = {
    convert,
    marks: {
      properties,
      tags: texts(marks.tags, "marks.tags").map((t) => t.replace(/^#/, "")),
      folders: places(marks.folders, "marks.folders"),
    },
    exclude: places(root.exclude, "exclude"),
    types: {
      default: isText(types.default) ? types.default.trim() : DEFAULT_TYPE,
      map: named(types.map, "types.map"),
      folders: Object.fromEntries(
        Object.entries(named(types.folders, "types.folders")).map(([folder, type]) => [
          placeOf(folder, "types.folders"),
          type.trim(),
        ]),
      ),
    },
    maps: {
      types: texts(maps.types, "maps.types"),
      folders: places(maps.folders, "maps.folders"),
      files: places(maps.files, "maps.files"),
    },
    modified: isText(root.modified) ? [root.modified.trim()] : texts(root.modified, "modified"),
  };
  const { tags, folders } = config.marks;
  if (convert === "marked" && Object.keys(properties).length + tags.length + folders.length < 1)
    return fail('"convert" is "marked", so "marks" has to say what marks a note.');
  return config;
}

/** The configuration of a vault; the defaults when it holds none. */
export function configOf(source: SourceFiles): Config {
  return parseConfig(source.has(CONFIG_FILE) ? source.text(CONFIG_FILE) : "{}");
}

/** The key under which Obsidian compares two paths. */
export const keyOf = (p: string) => p.normalize("NFC").toLowerCase();

/** Whether a file lies in a folder or below it. */
export const isIn = (file: string, folder: string) =>
  keyOf(file).startsWith(`${keyOf(folder)}/`);

const isFile = (file: string, named: string) =>
  [keyOf(named), `${keyOf(named)}.md`].includes(keyOf(file));

/** The folders and files the configuration names and the vault does not hold. */
export function missingPlaces(config: Config, files: readonly string[]): string[] {
  const { exclude, marks, types, maps } = config;
  const folders = [
    ...exclude,
    ...marks.folders,
    ...Object.keys(types.folders),
    ...maps.folders,
  ];
  return [
    ...folders.filter((folder) => !files.some((f) => isIn(f, folder))),
    ...maps.files.filter((file) => !files.some((f) => isFile(f, file))),
  ];
}

/** A property by its name, which Obsidian compares without regard to case. */
function property(data: Record<string, unknown>, name: string): unknown {
  if (Object.hasOwn(data, name)) return data[name];
  const key = Object.keys(data).find((k) => keyOf(k) === keyOf(name));
  return key === undefined ? undefined : data[key];
}

/** Whether a note carries one of the marks; `tags` gives those of its properties and its text. */
export function isMarked(
  { marks }: Config,
  note: { path: string; data: Record<string, unknown>; tags: () => string[] },
): boolean {
  if (marks.folders.some((folder) => isIn(note.path, folder))) return true;
  for (const [name, wanted] of Object.entries(marks.properties)) {
    const value = property(note.data, name);
    const values = Array.isArray(value) ? value : [value];
    if (values.some((v) => v !== null && v !== undefined && String(v) === String(wanted))) {
      return true;
    }
  }
  if (marks.tags.length === 0) return false;
  const tags = note.tags().map(keyOf);
  // As in the search of Obsidian, a tag finds those below it too.
  return marks.tags.some((m) =>
    tags.some((t) => t === keyOf(m) || t.startsWith(`${keyOf(m)}/`)),
  );
}

/** The type of a page: as a map, by the type of the note, by its folder, or the default. */
export function typeOf(config: Config, file: string, own: unknown): string {
  const { types, maps } = config;
  const type = isText(own) ? own.trim() : null;
  if (
    maps.files.some((f) => isFile(file, f)) ||
    maps.folders.some((f) => isIn(file, f)) ||
    (type !== null && maps.types.some((t) => keyOf(t) === keyOf(type)))
  ) {
    return "OKF-Map";
  }
  if (type !== null) {
    const from = Object.keys(types.map).find((t) => keyOf(t.trim()) === keyOf(type));
    return from === undefined ? type : types.map[from].trim();
  }
  // Of two folders, one in the other, the inner one counts.
  const folder = Object.keys(types.folders)
    .filter((f) => isIn(file, f))
    .sort((a, b) => b.length - a.length)[0];
  return folder === undefined ? types.default : types.folders[folder];
}

/** A date as Obsidian writes it, which names no zone and is read as UTC. */
function dateIn(value: unknown): Timestamp {
  if (typeof value !== "string") return parseTimestamp(value);
  const [, day, time, seconds = ":00"] =
    /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2}(?:\.\d+)?)?$/.exec(value.trim()) ?? [];
  return parseTimestamp(day ? `${day}T${time}${seconds}Z` : value);
}

const withoutFraction = (iso: string) => iso.replace(/\.\d+Z$/, "Z");

/** When a note last changed: by its property, else by its file. */
export function modifiedAt(
  { modified }: Config,
  note: { data: Record<string, unknown>; changedAt: string },
  report: (text: string) => void,
): string {
  for (const name of modified) {
    const value = property(note.data, name);
    if (value === undefined || value === null || value === "") continue;
    const date = dateIn(value);
    if (date.state === "instant") return withoutFraction(date.iso);
    report(`its property "${name}" holds no date such as 2026-01-31 or 2026-01-31T08:30`);
  }
  return withoutFraction(note.changedAt);
}
