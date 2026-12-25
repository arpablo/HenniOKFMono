import { SLUG } from "@okfmono/okf/slug";

/**
 * A source of bundles and the list of sources an application keeps. A
 * source is a directory, a zip file, a Git repository or a web service that
 * delivers bundles over HTTP and names each one itself. A directory and a
 * repository hold either one bundle (`layout: "bundle"`) or several, one
 * per subdirectory (`layout: "collection"`); a zip file holds one bundle.
 * The list is plain data, as an application stores it in a JSON file; a
 * token never stands in it, only the name of the environment variable that
 * carries it.
 */

/** One bundle in the root, or one bundle per subdirectory. */
export type SourceLayout = "bundle" | "collection";

export const SOURCE_LAYOUTS: readonly SourceLayout[] = ["bundle", "collection"];

export type DirectorySource = {
  id: string;
  kind: "directory";
  /** The directory; a relative path resolves from `base` of the options. */
  directory: string;
  layout: SourceLayout;
};

export type ZipSource = {
  id: string;
  kind: "zip";
  /** The zip file; a relative path resolves from `base` of the options. */
  file: string;
};

export type GitSource = {
  id: string;
  kind: "git";
  /** The address of the repository, `https://` or `http://`, without user, password or token. */
  url: string;
  /** A branch or tag; without it the default branch. */
  ref?: string;
  /** A directory in the repository, relative; without it the root. */
  path?: string;
  layout: SourceLayout;
  /** The name of the environment variable that carries the access token. */
  tokenVariable?: string;
};

/** A web service, or the same answers as files on a web server (`service-list.ts`). */
export type ServiceSource = {
  id: string;
  kind: "service";
  /** The address of its list of bundles, `https://` or `http://`, without user, password or token. */
  url: string;
  /** The name of the environment variable that carries the access token. */
  tokenVariable?: string;
};

export type Source = DirectorySource | ZipSource | GitSource | ServiceSource;
export type SourceKind = Source["kind"];
/** The source of a kind. */
export type SourceOf<K extends SourceKind> = Extract<Source, { kind: K }>;

export const SOURCE_KINDS: readonly SourceKind[] = ["directory", "zip", "git", "service"];

export const SOURCE_LIMITS = {
  count: 100,
  id: 40,
  url: 300,
  ref: 200,
  path: 1000,
} as const;

/** The schemes over which a Git source is fetched by default, and a web service always. */
export const GIT_SCHEMES: readonly string[] = ["https:", "http:"];

/** The prefix of a token variable by default. */
export const TOKEN_PREFIX = "OKF_SOURCE_";

export type CheckOptions = {
  /** The schemes a Git address may use; `GIT_SCHEMES` by default. */
  schemes?: readonly string[];
  /**
   * The prefix every token variable must carry, so that no source can send
   * another secret of the application to a foreign address; `TOKEN_PREFIX`
   * by default.
   */
  tokenPrefix?: string;
};

const REF = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

/** Whether the address of a source is allowed: a scheme of the list, no credentials, no query, no fragment. */
export function urlAllowed(raw: string, schemes: readonly string[] = GIT_SCHEMES): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (!schemes.includes(url.protocol)) return false;
  return !url.username && !url.password && !url.search && !url.hash;
}

/** Whether a path in a repository is relative and stays inside it. */
export function repositoryPathAllowed(p: string): boolean {
  if (p === "") return true;
  if (p.includes("\\") || p.includes("\0")) return false;
  return p.split("/").every((s) => s !== "" && s !== "." && s !== ".." && !s.startsWith("-"));
}

/** Whether a ref names a branch or tag and cannot be read as an option. */
export function refAllowed(ref: string): boolean {
  return (
    ref.length <= SOURCE_LIMITS.ref &&
    REF.test(ref) &&
    !ref.includes("..") &&
    !ref.endsWith("/") &&
    !ref.endsWith(".lock")
  );
}

/** The token variable rule for a prefix: the prefix, then uppercase letters, digits and underscores. */
export function tokenVariablePattern(prefix: string = TOKEN_PREFIX): RegExp {
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^${escaped}[A-Z0-9_]{1,60}$`);
}

export type Checked = { ok: true; source: Source } | { ok: false; reason: string };

const text = (v: unknown): string | undefined => (typeof v === "string" ? v.trim() : undefined);
const optional = (v: unknown): string | undefined => {
  const t = text(v);
  return t === "" ? undefined : t;
};

const fail = (reason: string) => ({ ok: false, reason }) as const;
const layoutFault = `layout: one of ${SOURCE_LAYOUTS.join(", ")}.`;

function layoutIn(raw: Record<string, unknown>): SourceLayout | null {
  const layout = text(raw.layout) as SourceLayout;
  return SOURCE_LAYOUTS.includes(layout) ? layout : null;
}

/** The path of a directory or file on the computer, or null when the field holds none. */
function localPath(v: unknown): string | null {
  const p = text(v);
  return !p || p.includes("\0") || p.length > SOURCE_LIMITS.path ? null : p;
}

/** The field that says where a source lies. */
type PlaceField = "directory" | "file" | "url";

/** The rules of a kind of source: its fields, and what an application needs to know of it. */
type KindRules<S extends Source> = {
  /** The fields an entry may have besides `id` and `kind`. */
  fields: readonly string[];
  /** The field that says where the source lies, and whether that is a path on the computer. */
  place: { field: PlaceField & keyof S; local: boolean };
  /** Whether a state of it is kept in the storage; otherwise it is read in place. */
  stored: boolean;
  layout: (source: S) => SourceLayout;
  /** The name of the environment variable with its token, for a kind that takes one. */
  tokenVariable?: (source: S) => string | undefined;
  /** Checks the fields of an entry whose `id` and `kind` are valid. */
  check: (
    id: string,
    raw: Record<string, unknown>,
    options: CheckOptions,
  ) => { ok: true; source: S } | { ok: false; reason: string };
};

/** The rules of each kind; a kind without them does not compile. */
const KINDS: { [K in SourceKind]: KindRules<SourceOf<K>> } = {
  directory: {
    fields: ["directory", "layout"],
    place: { field: "directory", local: true },
    stored: false,
    layout: (s) => s.layout,
    check(id, raw) {
      const directory = localPath(raw.directory);
      if (!directory) return fail("directory: the path of a directory.");
      const layout = layoutIn(raw);
      if (!layout) return fail(layoutFault);
      return { ok: true, source: { id, kind: "directory", directory, layout } };
    },
  },
  zip: {
    fields: ["file"],
    place: { field: "file", local: true },
    stored: true,
    layout: () => "bundle",
    check(id, raw) {
      const file = localPath(raw.file);
      if (!file) return fail("file: the path of a zip file.");
      return { ok: true, source: { id, kind: "zip", file } };
    },
  },
  git: {
    fields: ["url", "ref", "path", "layout", "tokenVariable"],
    place: { field: "url", local: false },
    stored: true,
    layout: (s) => s.layout,
    tokenVariable: (s) => s.tokenVariable,
    check: checkGit,
  },
  service: {
    fields: ["url", "tokenVariable"],
    place: { field: "url", local: false },
    stored: true,
    // It names each of its bundles, even a single one.
    layout: () => "collection",
    tokenVariable: (s) => s.tokenVariable,
    check(id, raw, options) {
      const url = addressIn(raw, GIT_SCHEMES);
      if (!url.ok) return url;
      const token = tokenVariableIn(raw, options);
      if (!token.ok) return token;
      return { ok: true, source: { id, kind: "service", ...url.fields, ...token.fields } };
    },
  },
};

/** The rules of a source, which take a source of its kind only. */
function rulesOf(source: Source): KindRules<Source> {
  return KINDS[source.kind] as unknown as KindRules<Source>;
}

type Fields<T> = { ok: true; fields: T } | { ok: false; reason: string };

/** The address of a source that is fetched. */
function addressIn(
  raw: Record<string, unknown>,
  schemes: readonly string[],
): Fields<{ url: string }> {
  const url = text(raw.url);
  if (!url || url.length > SOURCE_LIMITS.url || !urlAllowed(url, schemes)) {
    const named = schemes.map((s) => `${s}//`).join(" or ");
    return fail(`url: starts with ${named} and holds neither user nor password nor token.`);
  }
  return { ok: true, fields: { url } };
}

/** The token variable of a source that is fetched, when it names one. */
function tokenVariableIn(
  raw: Record<string, unknown>,
  options: CheckOptions,
): Fields<{ tokenVariable?: string }> {
  const tokenVariable = optional(raw.tokenVariable);
  const prefix = options.tokenPrefix ?? TOKEN_PREFIX;
  if (tokenVariable === undefined) return { ok: true, fields: {} };
  if (!tokenVariablePattern(prefix).test(tokenVariable)) {
    return fail(
      `tokenVariable: starts with ${prefix}, then uppercase letters, digits and underscores.`,
    );
  }
  return { ok: true, fields: { tokenVariable } };
}

function checkGit(
  id: string,
  raw: Record<string, unknown>,
  options: CheckOptions,
): { ok: true; source: GitSource } | { ok: false; reason: string } {
  const url = addressIn(raw, options.schemes ?? GIT_SCHEMES);
  if (!url.ok) return url;
  const ref = optional(raw.ref);
  if (ref !== undefined && !refAllowed(ref)) return fail("ref: the name of a branch or tag.");
  const p = optional(
    typeof raw.path === "string" ? raw.path.replace(/^\/+|\/+$/g, "") : raw.path,
  );
  if (p !== undefined && (p.length > SOURCE_LIMITS.path || !repositoryPathAllowed(p))) {
    return fail("path: relative to the root of the repository, without '..'.");
  }
  const layout = layoutIn(raw);
  if (!layout) return fail(layoutFault);
  const token = tokenVariableIn(raw, options);
  if (!token.ok) return token;
  return {
    ok: true,
    source: {
      id,
      kind: "git",
      ...url.fields,
      ...(ref ? { ref } : {}),
      ...(p ? { path: p } : {}),
      layout,
      ...token.fields,
    },
  };
}

/**
 * Checks one entry of a list and returns it as a source, or the reason it is
 * refused. Empty optional fields count as absent; a path in a repository
 * loses slashes at its edges.
 */
export function checkSource(input: unknown, options: CheckOptions = {}): Checked {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return fail("A source is an object.");
  }
  const raw = input as Record<string, unknown>;
  const id = text(raw.id);
  if (!id || id.length > SOURCE_LIMITS.id || !SLUG.test(id)) {
    return fail(
      `id: lowercase letters, digits and hyphens, at most ${SOURCE_LIMITS.id} characters.`,
    );
  }
  const kind = text(raw.kind) as SourceKind | undefined;
  if (!kind || !SOURCE_KINDS.includes(kind)) {
    return fail(`kind: one of ${SOURCE_KINDS.join(", ")}.`);
  }
  const { fields, check } = KINDS[kind];
  const unknown = Object.keys(raw).find((k) => ![...fields, "id", "kind"].includes(k));
  if (unknown !== undefined) return fail(`${unknown}: no field of a source of kind ${kind}.`);
  return check(id, raw, options);
}

export type SourceList = {
  sources: Source[];
  /** What is wrong with the list or single entries; an application reports it as `sources-file`. */
  errors: string[];
};

/**
 * Reads a list of sources from the text of a JSON file: an object with the
 * list `sources`. Faulty entries are left out and named in `errors`; the
 * others are read.
 */
export function parseSourceList(json: string, options: CheckOptions = {}): SourceList {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { sources: [], errors: ["The list of sources is not JSON."] };
  }
  const list = (data as { sources?: unknown } | null)?.sources;
  if (!data || typeof data !== "object" || !Array.isArray(list)) {
    return { sources: [], errors: ['The list of sources needs the list "sources".'] };
  }
  const errors = Object.keys(data)
    .filter((k) => k !== "sources")
    .map((k) => `The list of sources has the unknown field ${k}.`);
  const sources: Source[] = [];
  list.forEach((entry, i) => {
    const id = (entry as { id?: unknown } | null)?.id;
    const name = typeof id === "string" ? `"${id}"` : `no. ${i + 1}`;
    const checked = checkSource(entry, options);
    if (!checked.ok) {
      errors.push(`The source ${name} is invalid (${checked.reason})`);
    } else if (sources.some((s) => s.id === checked.source.id)) {
      errors.push(`The id ${name} stands more than once in the list.`);
    } else if (sources.length >= SOURCE_LIMITS.count) {
      errors.push(`More than ${SOURCE_LIMITS.count} sources; ${name} is left out.`);
    } else {
      sources.push(checked.source);
    }
  });
  return { sources, errors };
}

/** A source as it stands in the list: without fields that have no value. */
export function sourceEntry(source: Source): Source {
  return JSON.parse(JSON.stringify(source)) as Source;
}

/** The layout of a source; a zip file holds one bundle. */
export function layoutOf(source: Source): SourceLayout {
  return rulesOf(source).layout(source);
}

/** Whether a source is fetched or unpacked into the storage; otherwise it is read in place. */
export function isStored(source: Source): boolean {
  return rulesOf(source).stored;
}

/** Where a source lies: the field that says so, its value, whether it is a path on the computer. */
export function placeOf(source: Source): {
  field: PlaceField;
  value: string;
  local: boolean;
} {
  const { field, local } = KINDS[source.kind].place;
  return { field, local, value: (source as unknown as Record<string, string>)[field] };
}

/** The source with another place, such as a path without the directories above it. */
export function withPlace(source: Source, value: string): Source {
  return { ...source, [KINDS[source.kind].place.field]: value } as Source;
}

/**
 * The field of an entry that names a path on the computer, or null: for an
 * entry as it stands in a file, before `checkSource()`.
 */
export function pathFieldOf(kind: unknown): string | null {
  if (!SOURCE_KINDS.includes(kind as SourceKind)) return null;
  const { field, local } = KINDS[kind as SourceKind].place;
  return local ? field : null;
}

/** The name of the environment variable with the token of a source, or null. */
export function tokenVariableOf(source: Source): string | null {
  return rulesOf(source).tokenVariable?.(source) ?? null;
}

/**
 * The token of a source from an environment, or null. Only a variable
 * that follows the rule of the prefix is read. Never into a log, never into
 * an answer.
 */
export function tokenFromEnvironment(
  source: Source,
  env: Record<string, string | undefined> = process.env,
  prefix: string = TOKEN_PREFIX,
): string | null {
  const variable = tokenVariableOf(source);
  if (!variable || !tokenVariablePattern(prefix).test(variable)) return null;
  const value = env[variable]?.trim();
  return value ? value : null;
}
