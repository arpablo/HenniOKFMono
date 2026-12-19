import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Finding } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { scheduleSemantic } from "./semantic";
import { adoptPlaces } from "@okfmono/okf-comments/adopt";
import { configureIndex } from "@okfmono/okf-index/config";
import { type BundleRow, closeIndex, listBundles } from "@okfmono/okf-index/read";
import { asLibrary, settleVisibility } from "@okfmono/okf-next/bundle-visibility";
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
import { extensionsKey, readExtensions } from "./extensions";
import type { Folder } from "./folders";
import { type LibraryFile, parseLibraryFile } from "./library-file";
import { forgetSeeded, readStoredText, seededAtStart } from "./store";

/**
 * The library: the bundles of the configured sources, their index, and the
 * folders. On the first request, and then at most every
 * `config.refreshMs`, a request reads `library.json` of the data directory
 * (seeded from the library file, `store.ts`) and the sources
 * again through `@okfmono/okf-sources`. When the list of sources or the
 * version of one of them changed, or the admin switched an extension
 * (`extensions.ts`), the index is built anew into a new file
 * and moved into place; a change of the folders or the title needs no new
 * index. When the library file cannot be read or is not a JSON object with
 * a list of sources, the last state stays with the reason; a source that
 * cannot be fetched keeps its last fetched state (`@okfmono/okf-sources`).
 */

/** A cover image of a folder that can be served: the file and its version. */
export type FolderImage = { file: string; version: string };

/** The last reading of the sources: when, how long, whether the index was built, a failure. */
export type ReadRun = {
  /** When the last reading ended, ISO. */
  at: string;
  durationMs: number;
  /** Whether it built the index anew. */
  built: boolean;
  /** The last reading that failed, while no later one succeeded; the message stays English. */
  failure: { at: string; error: string } | null;
};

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
  /** The last reading, as the status page shows it. */
  run: ReadRun | null;
};

type Memory = {
  config: Config;
  /** What the index was built from: the extensions, the sources and their versions. */
  key: string | null;
  checkedAt: number;
  state: LibraryState | null;
  running: Promise<LibraryState> | null;
  /** Whether the next reading builds the index even when nothing changed. */
  force: boolean;
};

const SLOT = Symbol.for("okfmono.bundle-viewer.state");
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

/**
 * The state when the library file cannot be taken: the last state with the
 * reason, or, before any, an empty library. Neither the index nor the
 * fetched sources are touched, so that the next good reading finds them.
 */
function keepLast(memory: Memory, reason: string): LibraryState {
  memory.checkedAt = Date.now();
  if (memory.state) {
    memory.state = { ...memory.state, errors: [reason], run: failed(memory.state.run, reason) };
    return memory.state;
  }
  const config = memory.config;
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
    run: failed(null, reason),
  });
}

async function refresh(memory: Memory): Promise<LibraryState> {
  const started = Date.now();
  const config = memory.config;
  const { index, storage, base } = paths(config);
  // A library file that cannot be read or taken as a whole leaves the last
  // state, its index and the fetched sources as they are.
  let file: LibraryFile;
  try {
    file = parseLibraryFile(readStoredText(config));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code ?? "error";
    return keepLast(memory, `The library file cannot be read: ${code}.`);
  }
  if (file.unusable) return keepLast(memory, file.unusable);
  fs.mkdirSync(config.data, { recursive: true });
  const options = {
    storage,
    base,
    token: (s: Source) => tokenFromEnvironment(s),
  };
  const loaded = await loadSources(file.sources, options);
  // The extensions belong to what the index is built from: a switch builds it anew.
  const extensions = readExtensions(config);
  const key = JSON.stringify([
    extensionsKey(extensions),
    loaded.results.map((r) => [r.source, r.version]),
  ]);
  configure(config, file.sources);
  let findings = memory.state?.findings ?? [];
  let builtAt = memory.state?.builtAt ?? null;
  const fresh =
    memory.force ||
    memory.state === null ||
    key !== memory.key ||
    !fs.existsSync(/*turbopackIgnore: true*/ index);
  if (fresh) {
    // A new file, moved into place: a reader never sees half an index.
    const next = `${index}.${process.pid}.new`;
    fs.rmSync(next, { force: true });
    findings = buildIndex(loaded.bundles, next, loaded.findings, null, index, {
      extensions,
    }).findings;
    closeIndex();
    fs.renameSync(next, index);
    cleanUpStorage(storage, statesOf(loaded.results));
    // Comments and ratings written before they had a lasting identity get it.
    await adoptPlaces().catch(() => console.error("library: adopting places failed"));
    builtAt = new Date().toISOString();
    memory.key = key;
    memory.force = false;
  }
  // The vectors follow the index, in the background; at the first load they catch up.
  if (fresh || memory.state === null) scheduleSemantic();
  const bundles = listBundles();
  // A file of visibility from before `admin` was the default keeps its bundles visible.
  settleVisibility(
    bundles.map((b) => b.directory),
    !seededAtStart(),
  );
  memory.checkedAt = Date.now();
  memory.state = {
    config,
    title: file.title,
    sources: file.sources,
    results: loaded.results,
    folders: file.folders,
    errors: file.errors,
    bundles,
    builtAt,
    findings,
    images: imagesOf(file.folders, base),
    run: {
      at: new Date().toISOString(),
      durationMs: Date.now() - started,
      built: fresh,
      failure: null,
    },
  };
  return memory.state;
}

/**
 * The state of the library, refreshed when it is due. Throws `NotConfigured`
 * when neither `OKF_LIBRARY` nor `OKF_BUNDLE` is set.
 */
export async function currentLibrary(): Promise<LibraryState> {
  let memory = slot[SLOT];
  if (!memory) {
    memory = {
      config: readConfig(),
      key: null,
      checkedAt: 0,
      state: null,
      running: null,
      force: false,
    };
    slot[SLOT] = memory;
  }
  const m = memory;
  if (m.state && Date.now() - m.checkedAt < m.config.refreshMs) return m.state;
  if (!m.running) {
    // The library reads and builds for every visitor: it sees every bundle.
    m.running = asLibrary(() => refresh(m))
      .catch((error: unknown) => {
        // With a last state the application keeps showing it.
        if (!m.state) throw error;
        console.error("Reading the library failed:", error);
        m.checkedAt = Date.now();
        m.state = { ...m.state, run: failed(m.state.run, error) };
        return m.state;
      })
      .finally(() => {
        m.running = null;
      });
  }
  // Every request that is due waits for the same check.
  return m.running;
}

/** The run after a failed reading: the last success stays, the failure is added. */
function failed(run: ReadRun | null, error: unknown): ReadRun {
  const at = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  return { ...(run ?? { at, durationMs: 0, built: false }), failure: { at, error: message } };
}

/**
 * Reads the library file and the sources now and builds the index anew,
 * also when nothing changed; "Read now" on the status page. Waits for a
 * reading that runs already.
 */
export async function readNow(): Promise<LibraryState> {
  await currentLibrary();
  const m = slot[SLOT]!;
  await m.running;
  m.force = true;
  m.checkedAt = 0;
  return currentLibrary();
}

/** Lets the next request read the library again, after the admin changed it. */
export function readSoon(): void {
  const m = slot[SLOT];
  if (m) m.checkedAt = 0;
}

/** Forgets the state; for tests. */
export function resetLibrary(): void {
  slot[SLOT] = undefined;
  forgetSeeded();
  closeIndex();
}
