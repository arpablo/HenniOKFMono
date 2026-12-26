import { parseActor } from "@okfmono/okf/actor";
import { STATUS_VALUES } from "@okfmono/okf/metadata";
import { ProducerError, type SourceFiles } from "@okfmono/okf-producer/converter";
import { keyOf } from "./table.ts";

/**
 * What the columns of a table mean, as its owner says it in a file beside the
 * table. The keys are those of the converter for Obsidian where they mean the
 * same, with columns in place of properties. A mistake ends the conversion.
 */

/** The file, beside the table. It never goes into the bundle. */
export const CONFIG_FILE = "csv-okf.json";

/** The keys of `provenance` that name columns. */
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

export type MapRule = {
  title: string;
  description: string | null;
  /** The column whose values become the headings of the map. */
  groupBy: string;
};

export type Config = {
  table: {
    /** The CSV file; null takes the only one. */
    file: string | null;
    /** What stands between two cells; null lets the first line decide. */
    delimiter: string | null;
    /** What stands between several values in one cell. */
    lists: string;
  };
  bundle: { title: string | null; description: string | null };
  /** The column with the title of a page; null takes the first one. */
  title: string | null;
  /** The column whose value is the folder of a page. */
  folder: string | null;
  types: {
    default: string;
    /** The column with the type of a row. */
    column: string | null;
    /** The type in OKF by the type in the table; one that is not named stays. */
    rename: Record<string, string>;
  };
  tags: string[];
  description: {
    /** The columns with the description; the first with a text counts. */
    columns: string[];
  };
  /** The columns with the address of the thing itself; the first with one counts. */
  resource: string[];
  body: {
    /** The columns whose cells are the text of the page, as Markdown. */
    text: string[];
    /** The columns listed below the text; null takes all that have no other place. */
    facts: string[] | null;
  };
  /** The columns whose values are titles of other rows. */
  links: string[];
  maps: MapRule[];
  /** The columns with the time of the last change; the first with a date counts. */
  modified: string[];
  provenance: {
    /** Names of the table as actors of OKF, such as `human:anna`. */
    actors: Record<string, string>;
    /** Who is named for a row without one, before the converter itself. */
    author: string | null;
    /** The status in OKF by the status in the table. */
    statusMap: Record<string, string>;
  } & Record<ProvenanceList, string[]>;
};

const fail = (text: string): never => {
  throw new ProducerError(`${CONFIG_FILE}: ${text}`);
};

const isMapping = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/** An object with none but the known keys; an empty one when it is not given. */
function mapping(value: unknown, name: string, known?: string[]): Record<string, unknown> {
  if (value === undefined) return {};
  if (!isMapping(value)) return fail(`${name} is an object in braces.`);
  const other = known && Object.keys(value).find((k) => !known.includes(k));
  if (known && other !== undefined) {
    fail(`${name} knows no key "${other}", only ${known.join(", ")}.`);
  }
  return value;
}

function text(value: unknown, name: string): string | null {
  if (value === undefined) return null;
  return isText(value) ? value.trim() : fail(`"${name}" is a text.`);
}

/** One text or a list of them. */
function texts(value: unknown, name: string): string[] {
  if (value === undefined) return [];
  const list = Array.isArray(value) ? value : [value];
  if (!list.every(isText)) return fail(`"${name}" is a text or a list of texts in brackets.`);
  return list.map((t) => t.trim());
}

function named(value: unknown, name: string): Record<string, string> {
  const out = mapping(value, `"${name}"`);
  for (const [key, to] of Object.entries(out)) {
    if (!isText(to)) fail(`"${name}" needs a text for "${key}".`);
  }
  return out as Record<string, string>;
}

function actor(value: unknown, name: string): string {
  if (!isText(value) || parseActor(value.trim()).form === "malformed") {
    return fail(`"${name}" needs an actor of OKF, such as human:anna or team:docs.`);
  }
  return value.trim();
}

/** Reads the text of the file. */
export function parseConfig(json: string): Config {
  let given: unknown;
  try {
    given = JSON.parse(json.replace(/^\uFEFF/, ""));
  } catch (error) {
    return fail(`it is no valid JSON. ${(error as Error).message}`);
  }
  const root = mapping(given, "the file", [
    "table",
    "bundle",
    "title",
    "folder",
    "types",
    "tags",
    "description",
    "resource",
    "body",
    "links",
    "maps",
    "modified",
    "provenance",
  ]);
  const table = mapping(root.table, '"table"', ["file", "delimiter", "lists"]);
  const { delimiter = null, lists = ";" } = table;
  if (delimiter !== null && (typeof delimiter !== "string" || !/^[^"\r\n]$/.test(delimiter))) {
    return fail('"table.delimiter" is one character, such as ";" or "\\t".');
  }
  if (!isText(lists)) return fail('"table.lists" is a text, such as ";".');
  const bundle = mapping(root.bundle, '"bundle"', ["title", "description"]);
  const types = mapping(root.types, '"types"', ["default", "column", "rename"]);
  const description = mapping(root.description, '"description"', ["columns"]);
  const body = mapping(root.body, '"body"', ["text", "facts"]);
  if (root.maps !== undefined && !Array.isArray(root.maps)) {
    return fail('"maps" is a list in brackets.');
  }
  const maps = ((root.maps ?? []) as unknown[]).map((given): MapRule => {
    const rule = mapping(given, 'an entry of "maps"', ["title", "description", "groupBy"]);
    const title = text(rule.title, "maps.title");
    const groupBy = text(rule.groupBy, "maps.groupBy");
    if (!title || !groupBy) return fail('an entry of "maps" needs "title" and "groupBy".');
    return { title, groupBy, description: text(rule.description, "maps.description") };
  });
  const provenance = mapping(root.provenance, '"provenance"', [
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
  return {
    table: { file: text(table.file, "table.file"), delimiter, lists: lists.trim() },
    bundle: {
      title: text(bundle.title, "bundle.title"),
      description: text(bundle.description, "bundle.description"),
    },
    title: text(root.title, "title"),
    folder: text(root.folder, "folder"),
    types: {
      default: text(types.default, "types.default") ?? "Concept",
      column: text(types.column, "types.column"),
      rename: named(types.rename, "types.rename"),
    },
    tags: texts(root.tags, "tags"),
    description: { columns: texts(description.columns, "description.columns") },
    resource: texts(root.resource, "resource"),
    body: {
      text: texts(body.text, "body.text"),
      facts: body.facts === undefined ? null : texts(body.facts, "body.facts"),
    },
    links: texts(root.links, "links"),
    maps,
    modified: texts(root.modified, "modified"),
    provenance: {
      actors,
      author:
        provenance.author === undefined ? null : actor(provenance.author, "provenance.author"),
      statusMap,
      ...(Object.fromEntries(
        PROVENANCE_LISTS.map((k) => [k, texts(provenance[k], `provenance.${k}`)]),
      ) as Record<ProvenanceList, string[]>),
    },
  };
}

/** The configuration beside a table; the defaults when there is none. */
export function configOf(source: SourceFiles): Config {
  return parseConfig(source.has(CONFIG_FILE) ? source.text(CONFIG_FILE) : "{}");
}

/**
 * The configuration with every column as the table spells it. A column the
 * table does not have is a mistake: without it a page would lack something
 * and nobody would learn of it.
 */
export function withColumns(config: Config, columns: readonly string[]): Config {
  const one = (name: string): string =>
    columns.find((c) => keyOf(c) === keyOf(name)) ??
    fail(`the table has no column "${name}", only ${columns.join(", ")}.`);
  const maybe = (name: string | null) => (name === null ? null : one(name));
  const all = (names: readonly string[]) => names.map(one);
  const { provenance: p } = config;
  return {
    ...config,
    title: maybe(config.title),
    folder: maybe(config.folder),
    types: { ...config.types, column: maybe(config.types.column) },
    tags: all(config.tags),
    description: { columns: all(config.description.columns) },
    resource: all(config.resource),
    body: {
      text: all(config.body.text),
      facts: config.body.facts === null ? null : all(config.body.facts),
    },
    links: all(config.links),
    maps: config.maps.map((m) => ({ ...m, groupBy: one(m.groupBy) })),
    modified: all(config.modified),
    provenance: {
      ...p,
      ...(Object.fromEntries(PROVENANCE_LISTS.map((k) => [k, all(p[k])])) as Record<
        ProvenanceList,
        string[]
      >),
    },
  };
}
