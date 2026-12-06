import { SLUG } from "@okfmono/okf/slug";

/**
 * A source of bundles and the list of sources an application keeps. A
 * source is a directory, a zip file or a Git repository. A directory and a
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

export type Source = DirectorySource | ZipSource | GitSource;
export type SourceKind = Source["kind"];

export const SOURCE_KINDS: readonly SourceKind[] = ["directory", "zip", "git"];

export const SOURCE_LIMITS = {
  count: 100,
  id: 40,
  url: 300,
  ref: 200,
  path: 1000,
} as const;

/** The schemes over which a Git source is fetched by default. */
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

const FIELDS: Record<SourceKind, readonly string[]> = {
  directory: ["id", "kind", "directory", "layout"],
  zip: ["id", "kind", "file"],
  git: ["id", "kind", "url", "ref", "path", "layout", "tokenVariable"],
};

/** Whether a Git address is allowed: a scheme of the list, no credentials, no query, no fragment. */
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

/**
 * Checks one entry of a list and returns it as a source, or the reason it is
 * refused. Empty optional fields count as absent; a path in a repository
 * loses slashes at its edges.
 */
export function checkSource(input: unknown, options: CheckOptions = {}): Checked {
  const fail = (reason: string): Checked => ({ ok: false, reason });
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
  const unknown = Object.keys(raw).filter((k) => !FIELDS[kind].includes(k));
  if (unknown.length > 0) return fail(`${unknown[0]}: no field of a source of kind ${kind}.`);
  const layout = (text(raw.layout) ?? "") as SourceLayout;
  const layoutOk = SOURCE_LAYOUTS.includes(layout);

  if (kind === "directory") {
    const directory = text(raw.directory);
    if (!directory || directory.includes("\0") || directory.length > SOURCE_LIMITS.path) {
      return fail("directory: the path of a directory.");
    }
    if (!layoutOk) return fail(`layout: one of ${SOURCE_LAYOUTS.join(", ")}.`);
    return { ok: true, source: { id, kind, directory, layout } };
  }
  if (kind === "zip") {
    const file = text(raw.file);
    if (!file || file.includes("\0") || file.length > SOURCE_LIMITS.path) {
      return fail("file: the path of a zip file.");
    }
    return { ok: true, source: { id, kind, file } };
  }
  const url = text(raw.url);
  if (!url || url.length > SOURCE_LIMITS.url || !urlAllowed(url, options.schemes)) {
    const schemes = (options.schemes ?? GIT_SCHEMES).map((s) => `${s}//`).join(" or ");
    return fail(`url: starts with ${schemes} and holds neither user nor password nor token.`);
  }
  const ref = optional(raw.ref);
  if (ref !== undefined && !refAllowed(ref)) return fail("ref: the name of a branch or tag.");
  const p = optional(
    typeof raw.path === "string" ? raw.path.replace(/^\/+|\/+$/g, "") : raw.path,
  );
  if (p !== undefined && (p.length > SOURCE_LIMITS.path || !repositoryPathAllowed(p))) {
    return fail("path: relative to the root of the repository, without '..'.");
  }
  if (!layoutOk) return fail(`layout: one of ${SOURCE_LAYOUTS.join(", ")}.`);
  const tokenVariable = optional(raw.tokenVariable);
  const prefix = options.tokenPrefix ?? TOKEN_PREFIX;
  if (tokenVariable !== undefined && !tokenVariablePattern(prefix).test(tokenVariable)) {
    return fail(
      `tokenVariable: starts with ${prefix}, then uppercase letters, digits and underscores.`,
    );
  }
  return {
    ok: true,
    source: {
      id,
      kind,
      url,
      ...(ref ? { ref } : {}),
      ...(p ? { path: p } : {}),
      layout,
      ...(tokenVariable ? { tokenVariable } : {}),
    },
  };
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
  return source.kind === "zip" ? "bundle" : source.layout;
}

/**
 * The token of a Git source from an environment, or null. Only a variable
 * that follows the rule of the prefix is read. Never into a log, never into
 * an answer.
 */
export function tokenFromEnvironment(
  source: Source,
  env: Record<string, string | undefined> = process.env,
  prefix: string = TOKEN_PREFIX,
): string | null {
  if (source.kind !== "git" || !source.tokenVariable) return null;
  if (!tokenVariablePattern(prefix).test(source.tokenVariable)) return null;
  const value = env[source.tokenVariable]?.trim();
  return value ? value : null;
}
