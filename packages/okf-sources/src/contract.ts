import path from "node:path";
import { listFiles, subBundles } from "@okfmono/okf/bundle";
import { type GitSource, type ServiceSource, type Source, layoutOf } from "./source.ts";
import type { ServiceLimits } from "./service.ts";
import type { ZipLimits } from "./zip.ts";

/**
 * What every kind of source does alike. A kind consists of its rules, which
 * check an entry of the list (`KINDS` of `source.ts`), and of a reader,
 * which brings the source to its newest state and names the bundles it
 * found there (`directory.ts`, `zip.ts`, `git.ts`, `service.ts`). `load.ts` knows only
 * this contract: a new kind is one entry in `KINDS` and one in `READERS`,
 * and TypeScript names the place that is missing.
 */

export type SourceOptions = {
  /** The directory the package keeps fetched and unpacked states in; it belongs to it alone. */
  storage: string;
  /** Where a relative directory or zip file resolves from; the working directory by default. */
  base?: string;
  /** The access token of a Git source or a web service, or null; never logged, never stored. */
  token?: (source: GitSource | ServiceSource) => string | null;
  /** The schemes Git may speak; `GIT_SCHEMES` by default. */
  schemes?: readonly string[];
  /** The time fetching one source may take; `FETCH_TIMEOUT_MS` by default. */
  timeoutMs?: number;
  /** The limits of one bundle from a zip file or a web service; `ZIP_LIMITS` by default. */
  zipLimits?: ZipLimits;
  /** The limits of a web service as a whole; `SERVICE_LIMITS` by default. */
  serviceLimits?: Partial<ServiceLimits>;
};

/** A bundle as a reader delivers it. */
export type DeliveredBundle = {
  /** The name of the bundle; the slug comes from it. */
  name: string;
  /** The directory of the bundle in the file system. */
  root: string;
  /** The path of the bundle below `SourceReader.root()`. */
  location: string;
  /** Its own version, when the source gives one per bundle. */
  version?: string;
  /** When it last changed, ISO, as the source says; only to show. */
  changedAt?: string | null;
};

/** What a reader found in its source. */
export type Delivery = {
  bundles: DeliveredBundle[];
  /** Another text whenever the content of the source is another. */
  version: string;
  /** The commit the bundles come from, or null. */
  commit: string | null;
  /** When the state was fetched; null for a source that is read in place. */
  fetchedAt: string | null;
  /** The directories below the storage that hold the bundles; none for a source that is read in place. */
  states: string[];
  /** The program that produced the bundles, as a web service names it. */
  producer?: string | null;
  /** Why a part could not be fetched while the rest was, fit for the user. */
  error?: string | null;
};

/** How a kind of source is read. */
export type SourceReader<S extends Source> = {
  /** The directory below which the locations of its bundles lie. */
  root: (source: S, options: Pick<SourceOptions, "storage" | "base">) => string;
  /** The name of the bundle when the source holds only one, which lies in `root`. */
  bundleName: (source: S, root: string) => string;
  /**
   * Brings the source to its newest state and reads what it holds; fetches
   * only when something changed. Throws a `FetchError` with a reason fit for
   * the user.
   */
  read: (source: S, options: SourceOptions) => Promise<Delivery>;
  /** What was fetched last, for when `read` fails; null when there is nothing. */
  last: (source: S, options: SourceOptions) => Delivery | null;
};

/** Reading a source failed for a reason fit for the user. */
export class FetchError extends Error {}

/** The storage of a source that is fetched or unpacked. */
export function storageOf(source: Source, options: Pick<SourceOptions, "storage">): string {
  return path.join(options.storage, source.id);
}

/**
 * The bundles below `content`, the directory a source delivers: one per
 * subdirectory, or the one named `name`. `prefix` is the path of `content`
 * below the root of the source.
 */
export function bundlesAt(
  source: Source,
  content: string,
  prefix: string,
  name: string,
): DeliveredBundle[] {
  if (layoutOf(source) === "collection") {
    return subBundles(content).map((b) => ({
      name: b.name,
      root: b.root,
      location: [prefix, b.name].filter(Boolean).join("/"),
    }));
  }
  if (listFiles(content).markdown.length === 0) return [];
  return [{ name, root: content, location: prefix }];
}
