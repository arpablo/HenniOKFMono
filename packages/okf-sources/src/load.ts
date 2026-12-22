import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { listFiles, subBundles } from "@okfmono/okf/bundle";
import { type Finding, type FindingCode, severityOf } from "@okfmono/okf/findings";
import {
  FETCH_TIMEOUT_MS,
  FetchError,
  type StoredState,
  fetchGit,
  storedState,
} from "./git.ts";
import { type GitSource, type Source, layoutOf } from "./source.ts";
import { type ZipLimits, bundleDirectoryOf, fetchZip } from "./zip.ts";

/**
 * From a list of sources to the bundles they hold. A directory is read where
 * it lies; a Git repository is fetched and a zip file unpacked into the
 * storage the application names, one subdirectory per source. What is
 * fetched or unpacked is never changed; it is replaced as a whole by the
 * next state. When fetching fails, the last state stays, and the reason
 * stands as the finding `source-fetch`.
 */

export type SourceOptions = {
  /** The directory the package keeps fetched and unpacked states in; it belongs to it alone. */
  storage: string;
  /** Where a relative directory or zip file resolves from; the working directory by default. */
  base?: string;
  /** The access token of a Git source, or null; never logged, never stored. */
  token?: (source: GitSource) => string | null;
  /** The schemes Git may speak; `GIT_SCHEMES` by default. */
  schemes?: readonly string[];
  /** The time fetching one source may take; `FETCH_TIMEOUT_MS` by default. */
  timeoutMs?: number;
  /** The limits of unpacking a zip file; `ZIP_LIMITS` by default. */
  zipLimits?: ZipLimits;
};

/**
 * A bundle of a source, in the shape `buildIndex()` of `@okfmono/okf-index`
 * takes as `BundleLocation`.
 */
export type SourceBundle = {
  /** The name of the bundle; the slug comes from it. */
  name: string;
  /** The name under which findings name the bundle: the source id, or `<source id>/<name>`. */
  directory: string;
  /** The directory of the bundle in the file system. */
  root: string;
  /** The id of the source. */
  source: string;
  /** The path of the bundle below its source; `bundleRootOf()` turns it into `root`. */
  location: string;
  /** The fetched commit of a Git source, else null. */
  commit: string | null;
  /** The position of the source in the list. */
  rank: number;
};

export type SourceResult = {
  source: Source;
  bundles: SourceBundle[];
  /**
   * What the bundles were read from: the commit of a Git source, the SHA-256
   * of a zip file, a fingerprint of the files of a directory (paths, sizes,
   * modification times). Null when nothing could be read.
   */
  version: string | null;
  /** When the state of a Git or zip source was fetched; null for a directory. */
  fetchedAt: string | null;
  /** The directory of the state below the storage of a Git or zip source. */
  state: string | null;
  /** Why fetching or reading failed this time, or null. */
  error: string | null;
  /** `source-fetch` and `source-empty`, with the source id as scope. */
  findings: Finding[];
};

function finding(code: FindingCode, scope: string, text: string): Finding {
  return {
    code,
    severity: severityOf(code),
    bundle: null,
    scope,
    file: null,
    line: null,
    text,
  };
}

const base = (options: SourceOptions) => options.base ?? process.cwd();

/** The directory of a directory source. */
export function directoryOf(source: Source & { kind: "directory" }, options: SourceOptions) {
  return path.resolve(base(options), source.directory);
}

/** The storage of a Git or zip source. */
export function storageOf(source: Source, options: Pick<SourceOptions, "storage">): string {
  return path.join(options.storage, source.id);
}

/** The name of the one bundle of a source. */
export function singleName(source: Source, root: string): string {
  if (source.kind === "directory") return path.basename(root);
  if (source.kind === "zip") return path.basename(source.file).replace(/\.zip$/i, "");
  const fromPath = source.path?.split("/").at(-1);
  if (fromPath) return fromPath;
  let fromUrl = "";
  try {
    fromUrl = new URL(source.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
  } catch {
    // The address was checked before; an unreadable one keeps the id.
  }
  return fromUrl.replace(/\.git$/i, "") || source.id;
}

/** Paths, sizes and modification times of the files of the bundles in a directory. */
export function directoryFingerprint(bundles: Array<{ name: string; root: string }>): string {
  const hash = createHash("sha256");
  for (const b of bundles) {
    hash.update(`${b.name}\n`);
    const list = listFiles(b.root);
    for (const f of [...list.markdown, ...list.assets]) {
      try {
        const s = fs.statSync(path.join(b.root, ...f.split("/")));
        hash.update(`${f}\0${s.size}\0${Math.round(s.mtimeMs)}\n`);
      } catch {
        hash.update(`${f}\0-\n`);
      }
    }
  }
  return hash.digest("hex");
}

/**
 * The bundles below `content`, the directory a source delivers. `prefix` is
 * the path of `content` below the source (the state of a Git or zip source).
 */
function bundlesIn(
  source: Source,
  rank: number,
  content: string,
  prefix: string,
  commit: string | null,
): SourceBundle[] {
  const join = (...parts: string[]) => parts.filter(Boolean).join("/");
  if (layoutOf(source) === "collection") {
    return subBundles(content).map((b) => ({
      name: b.name,
      directory: `${source.id}/${b.name}`,
      root: b.root,
      source: source.id,
      location: join(prefix, b.name),
      commit,
      rank,
    }));
  }
  if (listFiles(content).markdown.length === 0) return [];
  return [
    {
      name: singleName(source, content),
      directory: source.id,
      root: content,
      source: source.id,
      location: prefix,
      commit,
      rank,
    },
  ];
}

function empty(source: Source): Finding {
  return finding(
    "source-empty",
    source.id,
    layoutOf(source) === "collection"
      ? `The source ${source.id} holds no folder with a Markdown file.`
      : `The source ${source.id} holds no Markdown file.`,
  );
}

function readDirectory(
  source: Source & { kind: "directory" },
  rank: number,
  options: SourceOptions,
): SourceResult {
  const dir = directoryOf(source, options);
  const result: SourceResult = {
    source,
    bundles: [],
    version: null,
    fetchedAt: null,
    state: null,
    error: null,
    findings: [],
  };
  // The directory comes from the application at run time; a bundler must not trace it.
  if (!fs.statSync(/*turbopackIgnore: true*/ dir, { throwIfNoEntry: false })?.isDirectory()) {
    result.error = `The directory ${source.directory} does not exist.`;
    result.findings.push(finding("source-fetch", source.id, result.error));
    return result;
  }
  result.bundles = bundlesIn(source, rank, dir, "", null);
  result.version = directoryFingerprint(result.bundles);
  if (result.bundles.length === 0) result.findings.push(empty(source));
  return result;
}

async function fetchState(
  source: Source & { kind: "git" | "zip" },
  options: SourceOptions,
): Promise<StoredState> {
  const dir = storageOf(source, options);
  fs.mkdirSync(dir, { recursive: true });
  if (source.kind === "zip") {
    return fetchZip(path.resolve(base(options), source.file), dir, options.zipLimits);
  }
  return fetchGit(source, dir, {
    token: options.token?.(source) ?? null,
    schemes: options.schemes,
    timeoutMs: options.timeoutMs ?? FETCH_TIMEOUT_MS,
  });
}

/**
 * Reads one source. Never throws: if fetching fails, the last state applies
 * and the reason stands in `error` and as `source-fetch`.
 */
export async function loadSource(
  source: Source,
  rank: number,
  options: SourceOptions,
): Promise<SourceResult> {
  if (source.kind === "directory") return readDirectory(source, rank, options);
  let state: StoredState | null;
  let error: string | null = null;
  try {
    state = await fetchState(source, options);
  } catch (e) {
    error =
      e instanceof FetchError
        ? e.message
        : `Fetching failed unexpectedly: ${(e as Error).message}`.slice(0, 300);
    state = storedState(storageOf(source, options));
  }
  const result: SourceResult = {
    source,
    bundles: [],
    version: state?.version ?? null,
    fetchedAt: state?.fetchedAt ?? null,
    state: state?.state ?? null,
    error,
    findings: error ? [finding("source-fetch", source.id, error)] : [],
  };
  if (!state) return result;
  const stateDir = path.join(storageOf(source, options), state.state);
  const inner = source.kind === "zip" ? bundleDirectoryOf(stateDir) : "";
  const content = inner ? path.join(stateDir, inner) : stateDir;
  const prefix = inner ? `${state.state}/${inner}` : state.state;
  result.bundles = bundlesIn(
    source,
    rank,
    content,
    prefix,
    source.kind === "git" ? state.version : null,
  );
  if (result.bundles.length === 0) result.findings.push(empty(source));
  return result;
}

export type Loaded = {
  results: SourceResult[];
  /** The bundles of all sources, in the order of the list. */
  bundles: SourceBundle[];
  /** The findings of all sources. */
  findings: Finding[];
};

/** Reads every source of a list; the sources do not affect each other. */
export async function loadSources(sources: Source[], options: SourceOptions): Promise<Loaded> {
  const results = await Promise.all(sources.map((s, rank) => loadSource(s, rank, options)));
  return {
    results,
    bundles: results.flatMap((r) => r.bundles),
    findings: results.flatMap((r) => r.findings),
  };
}

/**
 * The directory of a bundle from its source and location, for `bundleRoot`
 * of the index configuration. A bundle of an unknown source resolves below
 * the storage, where nothing lies.
 */
export function bundleRootOf(
  sources: Source[],
  options: Pick<SourceOptions, "storage" | "base">,
): (bundle: { source: string; location: string }) => string {
  const byId = new Map(sources.map((s) => [s.id, s]));
  return ({ source, location }) => {
    const s = byId.get(source);
    const parts = location.split("/").filter(Boolean);
    if (s?.kind === "directory") {
      return path.join(
        path.resolve(/*turbopackIgnore: true*/ options.base ?? process.cwd(), s.directory),
        ...parts,
      );
    }
    return path.join(options.storage, source, ...parts);
  };
}

/**
 * Removes what is no longer needed from the storage: the storage of sources
 * that are gone, states other than the current one, and what an interrupted
 * fetch left. `keep` names per source id the state to keep, as
 * `SourceResult.state` gives it, or several while readers of an earlier one
 * may still be at work; call it only once the index that points to the new
 * states is in place, and not while a source is fetched.
 */
export function cleanUpStorage(
  storage: string,
  keep: Map<string, string | null | ReadonlySet<string>>,
): void {
  let dirs: fs.Dirent[];
  try {
    dirs = fs.readdirSync(storage, { withFileTypes: true });
  } catch {
    return;
  }
  for (const d of dirs) {
    if (!d.isDirectory()) continue;
    const p = path.join(storage, d.name);
    if (!keep.has(d.name)) {
      fs.rmSync(p, { recursive: true, force: true });
      continue;
    }
    const states = keep.get(d.name);
    const kept = (name: string) =>
      typeof states === "string" ? states === name : (states?.has(name) ?? false);
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      if (e.isDirectory() && e.name.startsWith("state-") && !kept(e.name)) {
        fs.rmSync(path.join(p, e.name), { recursive: true, force: true });
      }
    }
  }
}

/** What to keep of the storage after `loadSources()`. */
export function statesOf(results: SourceResult[]): Map<string, string | null> {
  return new Map(
    results.filter((r) => r.source.kind !== "directory").map((r) => [r.source.id, r.state]),
  );
}
