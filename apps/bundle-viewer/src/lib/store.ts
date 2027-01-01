import fs from "node:fs";
import path from "node:path";
import {
  type Source,
  checkSource,
  parseSourceList,
  pathFieldOf,
  sourceEntry,
} from "@okfmono/okf-sources/source";
import type { Config } from "./config";
import { outlineFolders } from "./folders";
import { oneBundleLibrary } from "./one-bundle";

/**
 * The library in the data directory, `library.json`, in the format of the
 * library file. On the first reading it is seeded from the library file of
 * `OKF_LIBRARY`, or as a library of the path of `OKF_BUNDLE` (one bundle or
 * a directory of bundles), which comes first. From a library file the
 * folders written as an outline become the flat list, and the relative
 * paths of directory and zip sources and of cover images are made absolute
 * against the directory of that file, so that they keep pointing at the
 * same place. From then on the application reads only the copy, and the
 * admin changes it in the settings; a later change of the content of the
 * seed has no effect. The seed is noted in `library-seed.json`: when a
 * later start names another seed, the copy is seeded anew from it and the
 * old copy kept as `library.previous.json`. A copy without that note, from
 * before it existed, is never replaced.
 *
 * The admin creates and changes only Git sources: a directory or a zip file
 * names a path on the server, which stays with whoever runs it. Every source
 * may be deleted. Only the list `sources` is written; every other field
 * stays as it stands. A list with errors is not overwritten, so that
 * nothing the admin cannot see is lost.
 */

export class SourceRejected extends Error {
  constructor(
    public status: 400 | 404 | 409,
    reason: string,
  ) {
    super(reason);
  }
}

const absolute = (base: string, p: unknown) =>
  typeof p === "string" && p.trim()
    ? path.resolve(/*turbopackIgnore: true*/ base, p.trim())
    : p;

/** The seed with its paths made absolute; entries keep every other field, faulty or not. */
export function seeded(text: string, base: string): string {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return text;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return text;
  const raw = { ...(data as Record<string, unknown>) };
  const map = (list: unknown, fix: (e: Record<string, unknown>) => Record<string, unknown>) =>
    Array.isArray(list)
      ? list.map((e) => (e && typeof e === "object" && !Array.isArray(e) ? fix({ ...e }) : e))
      : list;
  raw.sources = map(raw.sources, (e) => {
    const field = pathFieldOf(e.kind);
    if (field) e[field] = absolute(base, e[field]);
    return e;
  });
  raw.folders = map(outlineFolders(raw.folders), (e) => {
    if (e.image !== undefined && e.image !== null) e.image = absolute(base, e.image);
    return e;
  });
  return `${JSON.stringify(raw, null, 2)}\n`;
}

/** The note of the seed beside the library in the data directory. */
export const SEED_NOTE = "library-seed.json";

/** The copy the library leaves when it is seeded anew from another seed. */
export const PREVIOUS_LIBRARY = "library.previous.json";

/** What seeds the library: the library file or the path of `OKF_BUNDLE`. */
function seedOf(config: Config): { kind: "library" | "bundle"; path: string } | null {
  if (config.bundle) return { kind: "bundle", path: config.bundle };
  if (config.seed) return { kind: "library", path: config.seed };
  return null;
}

function noteFile(config: Config): string {
  return path.join(path.dirname(config.file), SEED_NOTE);
}

/** Whether the seed noted for the copy is another than the one configured now. */
function seedChanged(config: Config): boolean {
  const seed = seedOf(config);
  if (!seed) return false;
  let noted: unknown;
  try {
    noted = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ noteFile(config), "utf8"));
  } catch {
    // No note: a copy from before the note, which stays.
    return false;
  }
  const n = noted as { kind?: unknown; path?: unknown } | null;
  return !n || n.kind !== seed.kind || n.path !== seed.path;
}

const SEEDED = Symbol.for("okfmono.viewer.seeded");
const seededSlot = globalThis as unknown as Record<symbol, boolean | undefined>;

/**
 * Whether the library was seeded at this start, rather than found from an
 * earlier one; false before it was read the first time.
 */
export function seededAtStart(): boolean {
  return seededSlot[SEEDED] ?? false;
}

/** Forgets whether the library was seeded; for tests. */
export function forgetSeeded(): void {
  seededSlot[SEEDED] = undefined;
}

/** Writes a file whole: into a new file first, then moved into place. */
export function writeWhole(file: string, text: string): void {
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  const next = `${file}.${process.pid}.new`;
  fs.writeFileSync(/*turbopackIgnore: true*/ next, text, { mode: 0o600 });
  fs.renameSync(/*turbopackIgnore: true*/ next, file);
}

/**
 * The text of the library in the data directory; seeds it first when it is
 * missing, from the one bundle or else from the library file. Throws the
 * error of the file system when neither can be read.
 */
export function readStoredText(config: Config): string {
  // Whether this start found a library of an earlier one, for `settleVisibility`.
  seededSlot[SEEDED] ??= !fs.existsSync(/*turbopackIgnore: true*/ config.file);
  try {
    const text = fs.readFileSync(/*turbopackIgnore: true*/ config.file, "utf8");
    if (!seedChanged(config)) return text;
    fs.renameSync(
      /*turbopackIgnore: true*/ config.file,
      path.join(path.dirname(config.file), PREVIOUS_LIBRARY),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    if (!config.seed && !config.bundle) throw error;
  }
  const text = config.seed
    ? seeded(
        fs.readFileSync(/*turbopackIgnore: true*/ config.seed, "utf8"),
        path.dirname(config.seed),
      )
    : oneBundleLibrary(config.bundle!, config.rules);
  writeWhole(config.file, text);
  writeWhole(noteFile(config), `${JSON.stringify(seedOf(config))}\n`);
  return text;
}

type Stored = { raw: Record<string, unknown>; sources: Source[]; errors: string[] };

/**
 * The library as it stands, with its sources and what is wrong with the
 * file or with them; faults of the folders do not count here.
 */
export function storedSources(config: Config): Stored {
  let text: string;
  try {
    text = readStoredText(config);
  } catch (error) {
    return {
      raw: {},
      sources: [],
      errors: [
        `The library cannot be read: ${(error as NodeJS.ErrnoException).code ?? "error"}.`,
      ],
    };
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { raw: {}, sources: [], errors: ["library.json is not JSON."] };
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { raw: {}, sources: [], errors: ["library.json is a JSON object."] };
  }
  const list = parseSourceList(
    JSON.stringify({ sources: (raw as Record<string, unknown>).sources ?? null }),
  );
  return { raw: raw as Record<string, unknown>, sources: list.sources, errors: list.errors };
}

/** The sources as the settings may change them: only when they are without errors. */
function forChange(config: Config): Stored {
  const stored = storedSources(config);
  if (stored.errors.length > 0) {
    throw new SourceRejected(
      409,
      `library.json is faulty and is not overwritten: ${stored.errors[0]}`,
    );
  }
  return stored;
}

/** Writes the sources; every other field of the library stays as it stands. */
function write(config: Config, stored: Stored, sources: Source[]): void {
  writeWhole(
    config.file,
    `${JSON.stringify({ ...stored.raw, sources: sources.map(sourceEntry) }, null, 2)}\n`,
  );
}

/** What the admin gives for a Git source or, without ref, path and layout, for a web service. */
export type SourceInput = {
  url: string;
  ref?: string;
  path?: string;
  layout?: string;
  tokenVariable?: string;
};

/** The kinds of source the settings create and change. */
export type EditableKind = "git" | "service";

/** Creates or replaces a source. A source of another kind with the same id is not replaced. */
export function saveSource(
  config: Config,
  kind: EditableKind,
  id: string,
  input: SourceInput,
): Source {
  const checked = checkSource({ id, kind, ...input });
  if (!checked.ok) throw new SourceRejected(400, checked.reason);
  const stored = forChange(config);
  const sources = [...stored.sources];
  const at = sources.findIndex((s) => s.id === checked.source.id);
  if (at !== -1 && sources[at].kind !== kind) {
    throw new SourceRejected(409, `The id ${id} names a source of another kind.`);
  }
  if (at === -1) sources.push(checked.source);
  else sources[at] = checked.source;
  // The same checks as when reading, the limit of the list among them.
  const again = parseSourceList(JSON.stringify({ sources: sources.map(sourceEntry) }));
  if (again.errors.length > 0) throw new SourceRejected(409, again.errors[0]);
  write(config, stored, sources);
  return checked.source;
}

/** Deletes a source of any kind; its bundles leave with the next reading. */
export function deleteSource(config: Config, id: string): void {
  const stored = forChange(config);
  if (!stored.sources.some((s) => s.id === id)) {
    throw new SourceRejected(404, "There is no such source.");
  }
  write(
    config,
    stored,
    stored.sources.filter((s) => s.id !== id),
  );
}
