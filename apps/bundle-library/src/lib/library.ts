import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Finding } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { configureIndex } from "@okfmono/okf-index/config";
import { type BundleRow, closeIndex, listBundles } from "@okfmono/okf-index/read";
import {
  type SourceResult,
  bundleRootOf,
  cleanUpStorage,
  loadSources,
  statesOf,
} from "@okfmono/okf-sources/load";
import { type Source, tokenFromEnvironment } from "@okfmono/okf-sources/source";
import { bundleAddress, mediaAddress, pageAddress } from "./addresses";
import { type Config, readConfig } from "./config";
import type { Folder } from "./folders";
import { parseLibraryFile } from "./library-file";

/**
 * The library: the bundles of the configured sources, their index, and the
 * folders. On the first request, and then at most every
 * `config.refreshMs`, a request reads the library file and the sources
 * again through `@okfmono/okf-sources`. When the list of sources or the
 * version of one of them changed, the index is built anew into a new file
 * and moved into place; a change of the folders or the title needs no new
 * index. When reading fails, the last state stays and the error goes to the
 * log.
 */

/** A cover image of a folder that can be served: the file and its version. */
export type FolderImage = { file: string; version: string };

export type LibraryState = {
  config: Config;
  title: string | null;
  sources: Source[];
  /** What was read from each source, as `SourceList` shows it. */
  results: SourceResult[];
  folders: Folder[];
  /** What is wrong with the library file; the faulty entries are left out. */
  errors: string[];
  /** The bundles in the index, in the order of the sources. */
  bundles: BundleRow[];
  /** When the index was built, ISO. */
  builtAt: string | null;
  /** The findings of the last build: of the sources and of the bundles. */
  findings: Finding[];
  /** The cover images of the folders that have one that exists. */
  images: Map<string, FolderImage>;
};

type Memory = {
  config: Config;
  /** What the index was built from: the sources and their versions. */
  key: string | null;
  checkedAt: number;
  state: LibraryState | null;
  running: Promise<LibraryState> | null;
};

const SLOT = Symbol.for("okfmono.bundle-library.state");
const slot = globalThis as unknown as Record<symbol, Memory | undefined>;

function paths(config: Config) {
  return {
    index: path.join(config.data, "index.sqlite"),
    storage: path.join(config.data, "storage"),
    base: path.dirname(config.file),
  };
}

/** Tells the index where its file lies, where the bundles lie and which addresses to build. */
function configure(config: Config, sources: Source[]): void {
  const { index, storage, base } = paths(config);
  configureIndex({
    indexFile: () => index,
    bundleRoot: bundleRootOf(sources, { storage, base }),
    pageHref: (bundle, route, fragment) => pageAddress(bundle, route, fragment),
    mediaHref: (bundle, file, version) => mediaAddress(bundle, file, version),
    bundleHref: (bundle) => bundleAddress(bundle),
  });
}

/** The cover images that exist, each with a version from its size and time. */
function imagesOf(folders: Folder[], base: string): Map<string, FolderImage> {
  const images = new Map<string, FolderImage>();
  for (const f of folders) {
    if (!f.image) continue;
    const file = path.resolve(/*turbopackIgnore: true*/ base, f.image);
    try {
      const stat = fs.statSync(/*turbopackIgnore: true*/ file);
      if (!stat.isFile()) continue;
      const version = createHash("sha256")
        .update(`${file}\0${stat.size}\0${stat.mtimeMs}`)
        .digest("hex")
        .slice(0, 12);
      images.set(f.id, { file, version });
    } catch {
      // A missing image leaves the photo of a folder in its place.
    }
  }
  return images;
}

async function refresh(memory: Memory): Promise<LibraryState> {
  const config = memory.config;
  const { index, storage, base } = paths(config);
  let text: string;
  try {
    text = fs.readFileSync(/*turbopackIgnore: true*/ config.file, "utf8");
  } catch (error) {
    const reason = `The library file cannot be read: ${(error as NodeJS.ErrnoException).code ?? "error"}.`;
    if (memory.state) {
      // The last good state stays; the reason is shown with it.
      memory.checkedAt = Date.now();
      memory.state = { ...memory.state, errors: [reason] };
      return memory.state;
    }
    text = JSON.stringify({ sources: [] });
    memory.checkedAt = Date.now();
    fs.mkdirSync(config.data, { recursive: true });
    configure(config, []);
    return (memory.state = {
      config,
      title: null,
      sources: [],
      results: [],
      folders: [],
      errors: [reason],
      bundles: [],
      builtAt: null,
      findings: [],
      images: new Map(),
    });
  }
  const file = parseLibraryFile(text);
  fs.mkdirSync(config.data, { recursive: true });
  const options = {
    storage,
    base,
    token: (s: Source) => tokenFromEnvironment(s),
  };
  const loaded = await loadSources(file.sources, options);
  const key = JSON.stringify(loaded.results.map((r) => [r.source, r.version]));
  configure(config, file.sources);
  let findings = memory.state?.findings ?? [];
  let builtAt = memory.state?.builtAt ?? null;
  if (
    memory.state === null ||
    key !== memory.key ||
    !fs.existsSync(/*turbopackIgnore: true*/ index)
  ) {
    // A new file, moved into place: a reader never sees half an index.
    const next = `${index}.${process.pid}.new`;
    fs.rmSync(next, { force: true });
    findings = buildIndex(loaded.bundles, next, loaded.findings).findings;
    closeIndex();
    fs.renameSync(next, index);
    cleanUpStorage(storage, statesOf(loaded.results));
    builtAt = new Date().toISOString();
    memory.key = key;
  }
  memory.checkedAt = Date.now();
  memory.state = {
    config,
    title: file.title,
    sources: file.sources,
    results: loaded.results,
    folders: file.folders,
    errors: file.errors,
    bundles: listBundles(),
    builtAt,
    findings,
    images: imagesOf(file.folders, base),
  };
  return memory.state;
}

/**
 * The state of the library, refreshed when it is due. Throws `NotConfigured`
 * when `OKF_LIBRARY` is not set.
 */
export async function currentLibrary(): Promise<LibraryState> {
  let memory = slot[SLOT];
  if (!memory) {
    memory = { config: readConfig(), key: null, checkedAt: 0, state: null, running: null };
    slot[SLOT] = memory;
  }
  const m = memory;
  if (m.state && Date.now() - m.checkedAt < m.config.refreshMs) return m.state;
  if (!m.running) {
    m.running = refresh(m)
      .catch((error: unknown) => {
        // With a last state the application keeps showing it.
        if (!m.state) throw error;
        console.error("Reading the library failed:", error);
        m.checkedAt = Date.now();
        return m.state;
      })
      .finally(() => {
        m.running = null;
      });
  }
  // Every request that is due waits for the same check.
  return m.running;
}

/** Forgets the state; for tests. */
export function resetLibrary(): void {
  slot[SLOT] = undefined;
  closeIndex();
}
