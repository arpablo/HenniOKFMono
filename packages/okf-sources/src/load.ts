import fs from "node:fs";
import path from "node:path";
import { type Finding, type FindingCode, severityOf } from "@okfmono/okf/findings";
import {
  type Delivery,
  FetchError,
  type SourceOptions,
  type SourceReader,
  storageOf,
} from "./contract.ts";
import { directoryFingerprint, directoryOf, directoryReader } from "./directory.ts";
import { gitReader } from "./git.ts";
import { serviceReader } from "./service.ts";
import { type Source, type SourceOf, type SourceKind, isStored, layoutOf } from "./source.ts";
import { zipReader } from "./zip.ts";

export { type SourceOptions, directoryFingerprint, directoryOf, storageOf };

/**
 * From a list of sources to the bundles they hold. A directory is read where
 * it lies; a Git repository and the bundles of a web service are fetched and a zip file unpacked into the
 * storage the application names, one subdirectory per source. What is
 * fetched or unpacked is never changed; it is replaced as a whole by the
 * next state. When fetching fails, the last state stays, and the reason
 * stands as the finding `source-fetch`.
 */

/** The reader of each kind; a kind without one does not compile. */
const READERS: { [K in SourceKind]: SourceReader<SourceOf<K>> } = {
  directory: directoryReader,
  zip: zipReader,
  git: gitReader,
  service: serviceReader,
};

/** The reader of a source, which takes a source of its kind only. */
function readerOf(source: Source): SourceReader<Source> {
  return READERS[source.kind] as SourceReader<Source>;
}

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
  /** Its own version, when the source gives one per bundle. */
  version?: string;
  /** When it last changed, ISO, as the source says; only to show. */
  changedAt?: string | null;
};

export type SourceResult = {
  source: Source;
  bundles: SourceBundle[];
  /**
   * What the bundles were read from: the commit of a Git source, the SHA-256
   * of a zip file, a fingerprint of the files of a directory (paths, sizes,
   * modification times), a hash of the versions of a web service. Null when nothing could be read.
   */
  version: string | null;
  /** When the state of the source was fetched; null for a directory. */
  fetchedAt: string | null;
  /** The directories below the storage that hold the bundles; none for a directory. */
  states: string[];
  /** The program that produced the bundles, as a web service names it, or null. */
  producer: string | null;
  /** Why fetching or reading failed this time, as a whole or in part, or null. */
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

/** The name of the one bundle of a source. */
export function singleName(source: Source, root: string): string {
  return readerOf(source).bundleName(source, root);
}

function empty(source: Source): Finding {
  return finding(
    "source-empty",
    source.id,
    source.kind === "service"
      ? `The service ${source.id} lists no bundle.`
      : layoutOf(source) === "collection"
        ? `The source ${source.id} holds no folder with a Markdown file.`
        : `The source ${source.id} holds no Markdown file.`,
  );
}

/**
 * Reads one source. If fetching fails, the last state applies and the
 * reason stands in `error` and as `source-fetch`.
 */
export async function loadSource(
  source: Source,
  rank: number,
  options: SourceOptions,
): Promise<SourceResult> {
  const reader = readerOf(source);
  let delivery: Delivery | null;
  let error: string | null = null;
  try {
    delivery = await reader.read(source, options);
    error = delivery.error ?? null;
  } catch (e) {
    // A source read in place has no last state: an unexpected failure is the application's.
    if (!(e instanceof FetchError) && !isStored(source)) throw e;
    error =
      e instanceof FetchError
        ? e.message
        : `Fetching failed unexpectedly: ${(e as Error).message}`.slice(0, 300);
    delivery = reader.last(source, options);
  }
  const several = layoutOf(source) === "collection";
  const result: SourceResult = {
    source,
    bundles: (delivery?.bundles ?? []).map((b) => ({
      name: b.name,
      directory: several ? `${source.id}/${b.name}` : source.id,
      root: b.root,
      source: source.id,
      location: b.location,
      commit: delivery?.commit ?? null,
      rank,
      ...(b.version === undefined ? {} : { version: b.version }),
      ...(b.changedAt === undefined ? {} : { changedAt: b.changedAt }),
    })),
    version: delivery?.version ?? null,
    fetchedAt: delivery?.fetchedAt ?? null,
    states: delivery?.states ?? [],
    producer: delivery?.producer ?? null,
    error,
    findings: error ? [finding("source-fetch", source.id, error)] : [],
  };
  // What a part of the source failed with says more than that nothing is there.
  if (delivery && !delivery.error && result.bundles.length === 0)
    result.findings.push(empty(source));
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
    const root = s ? readerOf(s).root(s, options) : path.join(options.storage, source);
    return path.join(root, ...location.split("/").filter(Boolean));
  };
}

/**
 * Removes what is no longer needed from the storage: the storage of sources
 * that are gone, states other than the current one, and what an interrupted
 * fetch left. `keep` names per source id the states to keep: those of
 * `SourceResult.states`, and earlier ones while their readers may still be
 * at work; call it only once the index that points to the new
 * states is in place, and not while a source is fetched.
 */
export function cleanUpStorage(
  storage: string,
  keep: ReadonlyMap<string, ReadonlySet<string>>,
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
    const kept = (name: string) => keep.get(d.name)?.has(name) ?? false;
    for (const e of fs.readdirSync(p, { withFileTypes: true })) {
      if (e.isDirectory() && e.name.startsWith("state-") && !kept(e.name)) {
        fs.rmSync(path.join(p, e.name), { recursive: true, force: true });
      }
    }
  }
}

/** What to keep of the storage after `loadSources()`. */
export function statesOf(results: SourceResult[]): Map<string, Set<string>> {
  return new Map(
    results.filter((r) => isStored(r.source)).map((r) => [r.source.id, new Set(r.states)]),
  );
}
