import { bundleHref, mediaHref, readHref } from "@okfmono/okf/addresses";

/**
 * What the index needs to know of the application that uses it: where the
 * index file lies, where the files of a bundle lie, and the address of a
 * page in the reading view. An application calls `configureIndex()` once at
 * start; the configuration lives on `globalThis`, so that every bundle of a
 * framework such as Next.js sees the same one.
 */
export type IndexConfig = {
  /** The path of the SQLite file of the index. */
  indexFile: () => string;
  /**
   * The directory of a bundle in its source: `source` is "" for the directory
   * source, else the id of the source; `location` is the path below it.
   */
  bundleRoot: (bundle: { source: string; location: string }) => string;
  /** The address of a page in the reading view; `readHref` of `@okfmono/okf/addresses` by default. */
  pageHref?: (bundle: string, route: string, fragment?: string | null) => string;
  /** The address of a file of a bundle; `mediaHref` of `@okfmono/okf/addresses` by default. */
  mediaHref?: (bundle: string, file: string, version?: string) => string;
  /** The address of the page about a bundle; `bundleHref` of `@okfmono/okf/addresses` by default. */
  bundleHref?: (bundle: string) => string;
};

const SLOT = Symbol.for("okfmono.index.config");
const slot = globalThis as unknown as Record<symbol, IndexConfig | undefined>;

/** Sets the configuration of the index; a later call replaces it. */
export function configureIndex(config: IndexConfig): void {
  slot[SLOT] = config;
}

/** The configuration; throws while none is set. */
export function indexConfig(): IndexConfig {
  const config = slot[SLOT];
  if (!config) throw new Error("The index is not configured: call configureIndex() first.");
  return config;
}

/** The address of a page in the reading view, after the configuration. */
export function pageHrefOf(bundle: string, route: string, fragment?: string | null): string {
  const own = slot[SLOT]?.pageHref;
  return own ? own(bundle, route, fragment) : readHref(bundle, route, fragment);
}

/** The address of a file of a bundle, after the configuration. */
export function mediaHrefOf(bundle: string, file: string, version?: string): string {
  const own = slot[SLOT]?.mediaHref;
  return own ? own(bundle, file, version) : mediaHref(bundle, file, version);
}

/** The address of the page about a bundle, after the configuration. */
export function bundleHrefOf(bundle: string): string {
  const own = slot[SLOT]?.bundleHref;
  return own ? own(bundle) : bundleHref(bundle);
}

/** Removes the configuration; for tests and for an application that shuts down. */
export function clearIndexConfig(): void {
  slot[SLOT] = undefined;
}
