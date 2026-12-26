import path from "node:path";
import { parseActor } from "@okfmono/okf/actor";
import { EXTENSION_TYPES, extensionType } from "@okfmono/okf/extension-types";
import { STATUS_VALUES, isAbsent } from "@okfmono/okf/metadata";
import { type Timestamp, parseTimestamp } from "@okfmono/okf/timestamp";
import { SCP_KEY } from "@okfmono/okf-scp/scp";
import { ProducerError, type SourceFiles } from "@okfmono/okf-producer/converter";
import { filePathAllowed } from "@okfmono/okf-sources/service-list";

/**
 * How a vault is converted, as its owner says it in a file at the root of the
 * vault. Everything in it is optional. A mistake in it ends the conversion:
 * a misspelled key must not publish what it was meant to keep out.
 */

/** The file, at the root of the vault. It never goes into the bundle. */
export const CONFIG_FILE = "obsidian-okf.json";

export const DEFAULT_TYPE = "Concept";

/** The key that holds the properties of the note as they stand in the vault. */
export const ORIGIN_KEY = "x-origin-properties";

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
  description: {
    /** The properties with the description; the first with a text counts. */
    properties: string[];
    /** Whether the first paragraph stands in for a missing one. */
    fromText: boolean;
  };
  provenance: {
    /** Names of the vault as actors of OKF, such as `human:anna`. */
    actors: Record<string, string>;
    /** Who is named for a note without one, before the converter itself. */
    author: string | null;
    /** The status in OKF by the status in the vault. */
    statusMap: Record<string, string>;
  } & Record<ProvenanceList, string[]>;
  /** What an `index.md` of the vault becomes when it has properties: a page of its own. */
  index: {
    /** The name of that page; `{folder}` is the name of its folder. */
    name: string;
    /** The key that tells later what the page was, and its value. */
    mark: { key: string; value: string | number | boolean };
    /** The type of all these pages; null leaves each to the other rules. */
    type: string | null;
  };
};

/** The keys of `provenance` that name properties of the vault. */
export const PROVENANCE_LISTS = [
  "generatedBy",
  "verifiedBy",
  "verifiedAt",
  "sources",
  "status",
  "staleAfter",
  "supersededBy",
] as const;
type ProvenanceList = (typeof PROVENANCE_LISTS)[number];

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

/** One text or a list of them. */
const textOrTexts = (value: unknown, name: string): string[] =>
  isText(value) ? [value.trim()] : texts(value, name);

/** Properties with the values looked for: one, or a list of which one is enough. */
function wantedValues(value: unknown, name: string): Record<string, unknown> {
  const out = mapping(value, `"${name}"`);
  for (const [key, wanted] of Object.entries(out)) {
    const list = Array.isArray(wanted) ? wanted : [wanted];
    if (
      list.length === 0 ||
      !list.every((v) => ["string", "number", "boolean"].includes(typeof v))
    ) {
      fail(`"${name}" needs a text, a number, true, false or a list of them for "${key}".`);
    }
  }
  return out;
}

const isMarkValue = (v: unknown): v is string | number | boolean =>
  isText(v) || typeof v === "number" || typeof v === "boolean";

/** The type of a page; `map` is short for the type a viewer knows as a map. */
const typeNamed = (type: string) => (keyOf(type) === "map" ? EXTENSION_TYPES.map : type);

function actor(value: unknown, name: string): string {
  if (!isText(value) || parseActor(value.trim()).form === "malformed") {
    return fail(`"${name}" needs an actor of OKF, such as human:anna or team:docs.`);
  }
  return value.trim();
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
    "description",
    "provenance",
    "index",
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
  const properties = wantedValues(marks.properties, "marks.properties");
  const description = mapping(root.description, "description", ["properties", "fromText"]);
  const { fromText = false } = description;
  if (typeof fromText !== "boolean") return fail('"description.fromText" is true or false.');
  const provenance = mapping(root.provenance, "provenance", [
    "actors",
    "author",
    "statusMap",
    ...PROVENANCE_LISTS,
  ]);
  const actors = named(provenance.actors, "provenance.actors");
  for (const [name, a] of Object.entries(actors)) actor(a, `provenance.actors.${name}`);
  const statusMap = named(provenance.statusMap, "provenance.statusMap");
  for (const status of Object.values(statusMap)) {
    if (!(STATUS_VALUES as readonly string[]).includes(status)) {
      fail(`"provenance.statusMap" leads to ${STATUS_VALUES.join(", ")}, not to "${status}".`);
    }
  }
  const index = mapping(root.index, "index", ["name", "mark", "type"]);
  const { name: pageName = "index-note", mark = { "x-origin-index": true } } = index;
  if (
    !isText(pageName) ||
    /[/\\]|^\.|\.md$/i.test(pageName.trim()) ||
    ["index", "log"].includes(keyOf(pageName.trim())) ||
    !filePathAllowed(`${pageName.trim()}.md`)
  ) {
    return fail('"index.name" is the name of a page without .md, other than index and log.');
  }
  const [[markKey, markValue] = ["", null], ...moreMarks] = Object.entries(
    mapping(mark, '"index.mark"'),
  );
  if (
    // OKF leaves only the keys with x- to whoever writes them.
    !/^x-\S+$/.test(markKey) ||
    markKey === ORIGIN_KEY ||
    markKey === SCP_KEY ||
    moreMarks.length > 0 ||
    !isMarkValue(markValue)
  ) {
    return fail(
      '"index.mark" is one key that starts with x-, with a text, a number, true or false.',
    );
  }
  if (index.type !== undefined && !isText(index.type)) return fail('"index.type" is a text.');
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
    modified: textOrTexts(root.modified, "modified"),
    description: {
      properties: textOrTexts(description.properties, "description.properties"),
      fromText,
    },
    provenance: {
      actors,
      author:
        provenance.author === undefined ? null : actor(provenance.author, "provenance.author"),
      statusMap,
      ...(Object.fromEntries(
        PROVENANCE_LISTS.map((k) => [k, textOrTexts(provenance[k], `provenance.${k}`)]),
      ) as Record<ProvenanceList, string[]>),
    },
    index: {
      name: pageName.trim(),
      mark: { key: markKey, value: markValue },
      type: index.type === undefined ? null : typeNamed(index.type.trim()),
    },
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
export function property(data: Record<string, unknown>, name: string): unknown {
  if (Object.hasOwn(data, name)) return data[name];
  const key = Object.keys(data).find((k) => keyOf(k) === keyOf(name));
  return key === undefined ? undefined : data[key];
}

/** The value of the first of some properties that has one, with its name. */
export function firstOf(
  data: Record<string, unknown>,
  names: readonly string[],
): { name: string; value: unknown } | null {
  for (const name of names) {
    const value = property(data, name);
    if (!isAbsent(value)) return { name, value };
  }
  return null;
}

/** Whether one of the properties has a value that is looked for. */
function hasOneOf(data: Record<string, unknown>, looked: Record<string, unknown>): boolean {
  return Object.entries(looked).some(([name, wanted]) => {
    const value = property(data, name);
    if (isAbsent(value)) return false;
    const values = (Array.isArray(value) ? value : [value]).map((v) => keyOf(String(v)));
    return (Array.isArray(wanted) ? wanted : [wanted]).some((w) =>
      values.includes(keyOf(String(w))),
    );
  });
}

/**
 * Whether an `index.md` of the vault becomes a page of its own. It does with
 * a property, which an index of OKF cannot hold, and as a map.
 */
export const isPageOfItsOwn = (config: Config, file: string, data: Record<string, unknown>) =>
  Object.values(data).some((v) => !isAbsent(v)) ||
  extensionType(typeOf(config, file, null)) === "map";

/** Whether a note carries one of the marks; `tags` gives those of its properties and its text. */
export function isMarked(
  { marks }: Config,
  note: { path: string; data: Record<string, unknown>; tags: () => string[] },
): boolean {
  if (marks.folders.some((folder) => isIn(note.path, folder))) return true;
  if (hasOneOf(note.data, marks.properties)) return true;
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
    return EXTENSION_TYPES.map;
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
export function dateIn(value: unknown): Timestamp {
  if (typeof value !== "string") return parseTimestamp(value);
  const [, day, time, seconds = ":00"] =
    /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})(:\d{2}(?:\.\d+)?)?$/.exec(value.trim()) ?? [];
  return parseTimestamp(day ? `${day}T${time}${seconds}Z` : value);
}

export const withoutFraction = (iso: string) => iso.replace(/\.\d+Z$/, "Z");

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
