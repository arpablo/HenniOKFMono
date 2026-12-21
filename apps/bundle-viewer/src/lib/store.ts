import fs from "node:fs";
import path from "node:path";
import {
  type Source,
  checkSource,
  parseSourceList,
  sourceEntry,
} from "@okfmono/okf-sources/source";
import { slugify } from "@okfmono/okf/slug";
import type { Config } from "./config";
import { outlineFolders } from "./folders";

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
    if (e.kind === "directory") e.directory = absolute(base, e.directory);
    if (e.kind === "zip") e.file = absolute(base, e.file);
    return e;
  });
  raw.folders = map(outlineFolders(raw.folders), (e) => {
    if (e.image !== undefined && e.image !== null) e.image = absolute(base, e.image);
    return e;
  });
  return `${JSON.stringify(raw, null, 2)}\n`;
}

/**
 * The library of `OKF_BUNDLE`, one source: a zip file is one bundle, a
 * directory one bundle or a collection, one bundle per subdirectory
 * (`isBundleDirectory`).
 */
export function oneBundleLibrary(bundle: string): string {
  let source: Record<string, string>;
  if (/\.zip$/i.test(bundle)) source = { id: "bundle", kind: "zip", file: bundle };
  else {
    const layout = isBundleDirectory(bundle) ? "bundle" : "collection";
    source = { id: "bundle", kind: "directory", directory: bundle, layout };
  }
  return `${JSON.stringify({ sources: [source], folders: [] }, null, 2)}\n`;
}

/**
 * Whether a directory is one bundle: it is, when it has an `index.md` at its
 * top, or when no subdirectory holds a Markdown file at its top; else it is
 * a collection. A directory that cannot be read counts as a bundle.
 */
function isBundleDirectory(dir: string): boolean {
  const markdown = (d: string) =>
    fs
      .readdirSync(/*turbopackIgnore: true*/ d, { withFileTypes: true })
      .some((e) => e.isFile() && /\.md$/i.test(e.name));
  try {
    const entries = fs.readdirSync(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
    if (entries.some((e) => e.isFile() && e.name.toLowerCase() === "index.md")) return true;
    return !entries.some((e) => {
      if (!e.isDirectory() || e.name.startsWith(".")) return false;
      try {
        return markdown(path.join(dir, e.name));
      } catch {
        return false;
      }
    });
  } catch {
    return true;
  }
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
    : oneBundleLibrary(config.bundle!);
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

/** What the admin gives for a Git source; the id names it. */
export type GitInput = {
  url: string;
  ref?: string;
  path?: string;
  layout: string;
  tokenVariable?: string;
};

/** Creates or replaces a Git source. A source of another kind with the same id is not replaced. */
export function saveGitSource(config: Config, id: string, input: GitInput): Source {
  const checked = checkSource({ id, kind: "git", ...input });
  if (!checked.ok) throw new SourceRejected(400, checked.reason);
  const stored = forChange(config);
  const sources = [...stored.sources];
  const at = sources.findIndex((s) => s.id === checked.source.id);
  if (at !== -1 && sources[at].kind !== "git") {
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

/**
 * Adds a directory or a zip file of this computer as a source, as the
 * desktop application does after its file dialog. A zip file is one bundle,
 * a directory one bundle or a collection (`isBundleDirectory`). A path that
 * is a source already is not added twice. The id comes from the name of the
 * file, with a number where it is taken.
 */
export function saveLocalSource(config: Config, file: string): Source {
  const where = path.resolve(/*turbopackIgnore: true*/ file);
  const stored = forChange(config);
  const same = stored.sources.find(
    (s) =>
      (s.kind === "directory" && path.resolve(config.data, s.directory) === where) ||
      (s.kind === "zip" && path.resolve(config.data, s.file) === where),
  );
  if (same) return same;
  const zip = /\.zip$/i.test(where);
  const name = slugify(path.basename(where, zip ? path.extname(where) : ""), 30) || "source";
  const taken = new Set(stored.sources.map((s) => s.id));
  let id = name;
  for (let n = 2; taken.has(id); n++) id = `${name}-${n}`;
  const entry = zip
    ? { id, kind: "zip", file: where }
    : {
        id,
        kind: "directory",
        directory: where,
        layout: isBundleDirectory(where) ? "bundle" : "collection",
      };
  const checked = checkSource(entry);
  if (!checked.ok) throw new SourceRejected(400, checked.reason);
  const sources = [...stored.sources, checked.source];
  const again = parseSourceList(JSON.stringify({ sources: sources.map(sourceEntry) }));
  if (again.errors.length > 0) throw new SourceRejected(409, again.errors[0]);
  write(config, stored, sources);
  return checked.source;
}

/**
 * Puts the library of the examples in place of an empty library, with its
 * paths made absolute against its own directory, as the desktop
 * application offers on its first start.
 */
export function seedExamples(config: Config, libraryFile: string): void {
  const stored = forChange(config);
  if (stored.sources.length > 0) throw new SourceRejected(409, "The library is not empty.");
  const text = fs.readFileSync(/*turbopackIgnore: true*/ libraryFile, "utf8");
  writeWhole(config.file, seeded(text, path.dirname(libraryFile)));
}
