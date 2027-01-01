import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Finding } from "@okfmono/okf/findings";
import { scheduleSemantic } from "./semantic";
import { adoptPlaces } from "@okfmono/okf-comments/adopt";
import { configureIndex } from "@okfmono/okf-index/config";
import { storedBuild } from "@okfmono/okf-index/origin";
import { type BundleRow, closeIndex, listBundles } from "@okfmono/okf-index/read";
import { asLibrary, holdBack, settleVisibility } from "@okfmono/okf-next/bundle-visibility";
import {
  type Loaded,
  type SourceResult,
  bundleRootOf,
  cleanUpStorage,
  loadSources,
  statesOf,
} from "@okfmono/okf-sources/load";
import { type Source, tokenFromEnvironment } from "@okfmono/okf-sources/source";
import { bundleAddress, mediaAddress, pageAddress } from "./addresses";
import { buildId } from "./build-id";
import { type Config, readConfig } from "./config";
import { extensionsKey, readCheck, readExtensions } from "./extensions";
import type { Folder } from "./folders";
import { type IndexBuilder, buildInWorker } from "./index-builder";
import { type LibraryFile, parseLibraryFile } from "./library-file";
import { configureRules } from "@okfmono/okf-index/rule-pages";
import { configureVocabulary } from "@okfmono/okf-index/vocabulary";
import { rulesChoice } from "./rules";
import { vocabularyChoice } from "./vocabulary";
import { forgetSeeded, readStoredText, seededAtStart } from "./store";

/**
 * The library: the bundles of the configured sources, their index, and the
 * folders. On the first request, and then at most every
 * `config.refreshMs`, a request reads `library.json` of the data directory
 * (seeded from the library file, `store.ts`) and the sources
 * again through `@okfmono/okf-sources`. When the list of sources or the
 * version of one of them changed, or the admin switched an extension
 * (`extensions.ts`), a thread builds the index anew into a new file
 * (`index-builder.ts`), which is then moved into place. It reads only the
 * bundles whose files changed and takes the others over from the index in
 * use (`reuse.ts` of `@okfmono/okf-index`). A change of the
 * folders or the title needs no new index. After a restart the index of
 * the run before stays in use while nothing it was built from changed
 * (`originOf`).
 *
 * Readers do not wait for a long reading: a request waits a moment
 * (`WAIT_MS`) and then gets the last version. The index, the sources it was
 * built from and the state change together, so that a reader never gets
 * the bundles of one version with the index of another. The fetched state
 * a new version replaces stays for `RETAIN_MS`, for the requests that began
 * with it.
 * When the library file cannot be read or is not a JSON object with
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

/** How long a request waits for a reading before it gets the last version. */
export const WAIT_MS = 500;

/** How long a fetched state stays after a new version took its place. */
export const RETAIN_MS = 5 * 60_000;

/**
 * What a reading does when nothing seems to have changed: `no` keeps the
 * index, `check` builds it and compares the content of every bundle,
 * `full` builds it and reads every bundle.
 */
type Force = "no" | "check" | "full";
const FORCES: readonly Force[] = ["no", "check", "full"];

/** A reading of the library that runs. */
type Reading = {
  /** Settles when the reading ended. */
  done: Promise<LibraryState>;
  /** Settles when a request no longer waits for it. */
  waited: Promise<void>;
};

type Memory = {
  config: Config;
  /** What the index was built from: the extensions, the sources and their versions. */
  key: string | null;
  checkedAt: number;
  state: LibraryState | null;
  running: Reading | null;
  /** Since when a new index is being built, ISO; null while none is. */
  building: string | null;
  /** The reading that follows the running one, for a change made meanwhile. */
  next: { force: Force; done: Promise<LibraryState> } | null;
  /** The fetched states a new version replaced, and until when they stay. */
  retired: { source: string; state: string; until: number }[];
};

const SLOT = Symbol.for("okfmono.bundle-viewer.state");
const slot = globalThis as unknown as Record<symbol, Memory | undefined>;

/** How the library reads; tests set their own. */
type ReadingOptions = {
  build: IndexBuilder;
  waitMs: number;
  /** What names the build of the application; `buildId()` by default. */
  application?: () => string | null;
};
const OPTIONS = Symbol.for("okfmono.bundle-viewer.reading");
const optionSlot = globalThis as unknown as Record<symbol, ReadingOptions | undefined>;
const readingOptions = () => optionSlot[OPTIONS] ?? { build: buildInWorker, waitMs: WAIT_MS };

/** Sets how the library builds its index and how long a request waits; for tests. */
export function configureReading(options: ReadingOptions): void {
  optionSlot[OPTIONS] = options;
}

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
  configureVocabulary(() => vocabularyChoice(config));
  configureRules(() => rulesChoice(config));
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

/**
 * Removes what the storage no longer needs: everything but the states of
 * the version in use and those that were replaced a short while ago.
 */
function cleanUp(memory: Memory, storage: string, results: SourceResult[]): void {
  const now = Date.now();
  memory.retired = memory.retired.filter((r) => r.until > now);
  const keep = new Map<string, Set<string>>();
  const add = (source: string, states: Iterable<string>) =>
    keep.set(source, new Set([...(keep.get(source) ?? []), ...states]));
  for (const [source, states] of statesOf(results)) add(source, states);
  for (const r of memory.retired) add(r.source, [r.state]);
  cleanUpStorage(storage, keep);
}

/**
 * What an index is built from, as one text: the build of the application,
 * whose code reads the bundles, the extensions, the sources with their
 * versions, where each bundle lies and what fetching found. An index with
 * the same origin holds the same. Null when the application has no build,
 * as in development: every start then builds anew.
 */
function originOf(application: string | null, key: string, loaded: Loaded): string | null {
  if (!application) return null;
  const bundles = loaded.bundles.map((b) => [
    b.name,
    b.directory,
    b.source,
    b.location,
    b.commit,
    b.rank,
  ]);
  return createHash("sha256")
    .update(JSON.stringify([application, key, bundles, loaded.findings]))
    .digest("hex");
}

async function refresh(memory: Memory, force: Force): Promise<LibraryState> {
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
  // A web service adds bundles without the admin, so a new one waits for a release.
  holdBack(
    loaded.results
      .filter((r) => r.source.kind === "service")
      .flatMap((r) => r.bundles.map((b) => b.directory)),
  );
  // The extensions belong to what the index is built from: a switch builds it anew.
  const extensions = readExtensions(config);
  const check = readCheck(config);
  const key = JSON.stringify([
    extensionsKey(extensions),
    check,
    loaded.results.map((r) => [r.source, r.version]),
  ]);
  let findings = memory.state?.findings ?? [];
  let builtAt = memory.state?.builtAt ?? null;
  const application = (readingOptions().application ?? buildId)();
  const origin = originOf(application, key, loaded);
  // The first reading since the start may find the index of the run before.
  const first = memory.state === null || memory.key === null;
  const stored = first && force === "no" && origin ? storedBuild(index, origin) : null;
  if (stored) {
    ({ findings, builtAt } = stored);
    memory.key = key;
  }
  const fresh =
    force !== "no" ||
    (first && !stored) ||
    key !== memory.key ||
    !fs.existsSync(/*turbopackIgnore: true*/ index);
  if (fresh) {
    // A new file, moved into place: a reader never sees half an index. Until
    // then the last version keeps its index, its sources and its state.
    const next = `${index}.${process.pid}.new`;
    fs.rmSync(next, { force: true });
    memory.building = new Date().toISOString();
    findings = await readingOptions().build({
      bundles: loaded.bundles,
      target: next,
      early: loaded.findings,
      previous: index,
      extensions,
      check,
      origin,
      reader: application,
      full: force === "full",
    });
    closeIndex();
    fs.renameSync(next, index);
    builtAt = new Date().toISOString();
    memory.key = key;
    memory.building = null;
  }
  // From here to the new state nothing waits, so that all of it changes at once.
  const before = memory.state;
  configure(config, file.sources);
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
  if (fresh && before) {
    const now = statesOf(loaded.results);
    for (const [source, states] of statesOf(before.results)) {
      for (const state of states) {
        if (now.get(source)?.has(state)) continue;
        memory.retired.push({ source, state, until: Date.now() + RETAIN_MS });
      }
    }
  }
  if (fresh || first || memory.retired.length > 0) cleanUp(memory, storage, loaded.results);
  if (fresh || first) {
    // Comments and ratings written before they had a lasting identity get it.
    await adoptPlaces().catch(() => console.error("library: adopting places failed"));
    // The vectors follow the index, in the background; at the first load they catch up.
    scheduleSemantic();
  }
  return memory.state;
}

/** The memory of the library; throws `NotConfigured` without a library. */
function memoryOf(): Memory {
  return (slot[SLOT] ??= {
    config: readConfig(),
    key: null,
    checkedAt: 0,
    state: null,
    running: null,
    building: null,
    next: null,
    retired: [],
  });
}

/** Starts a reading; the caller has made sure that none runs. */
function start(m: Memory, force: Force): Reading {
  // The library reads and builds for every visitor: it sees every bundle.
  const done = asLibrary(() => refresh(m, force))
    .catch((error: unknown) => {
      // With a last state the application keeps showing it.
      if (!m.state) throw error;
      console.error("Reading the library failed:", error);
      m.checkedAt = Date.now();
      m.state = { ...m.state, run: failed(m.state.run, error) };
      return m.state;
    })
    .finally(() => {
      m.building = null;
      m.running = null;
    });
  const waited = new Promise<void>((resolve) => {
    setTimeout(resolve, readingOptions().waitMs).unref();
  });
  return (m.running = { done, waited });
}

/**
 * The state of the library. When a look at the sources is due, the request
 * starts one and waits a moment for it; when that is not enough, it gets
 * the last version and a later request the new one. Only the first reading
 * of all is waited for to its end. Throws `NotConfigured` when neither
 * `OKF_LIBRARY` nor `OKF_BUNDLE` is set.
 */
export async function currentLibrary(): Promise<LibraryState> {
  const m = memoryOf();
  const due = !m.state || Date.now() - m.checkedAt >= m.config.refreshMs;
  if (!m.running && !due) return m.state!;
  // Every request that is due waits for the same reading.
  const reading = m.running ?? start(m, "no");
  if (!m.state) return reading.done;
  await Promise.race([reading.done, reading.waited]);
  return m.state;
}

/** The run after a failed reading: the last success stays, the failure is added. */
function failed(run: ReadRun | null, error: unknown): ReadRun {
  const at = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  return { ...(run ?? { at, durationMs: 0, built: false }), failure: { at, error: message } };
}

/**
 * A reading that begins after now, and its end. One that runs already may
 * have read before the change it is asked for, so it is waited for first;
 * whoever asks meanwhile shares the reading that follows.
 */
function readAfterNow(force: Force): Promise<LibraryState> {
  const m = memoryOf();
  if (m.next) {
    if (FORCES.indexOf(force) > FORCES.indexOf(m.next.force)) m.next.force = force;
    return m.next.done;
  }
  const next = { force } as NonNullable<Memory["next"]>;
  next.done = (async () => {
    // A failure is reported to those who asked for that reading.
    do await m.running?.done.catch(() => undefined);
    while (m.running);
    m.next = null;
    return start(m, next.force).done;
  })();
  m.next = next;
  return next.done;
}

/**
 * Reads the library file and the sources now and builds the index anew from
 * every bundle, also when nothing changed; "Read now" on the status page.
 * Answers when the new version is in use; other readers get the last one
 * until then.
 */
export function readNow(): Promise<LibraryState> {
  return readAfterNow("full");
}

/**
 * As `readNow()`, but takes over the bundles whose content did not change;
 * for `POST /sync`, which a Git host calls after every push.
 */
export function readSources(): Promise<LibraryState> {
  return readAfterNow("check");
}

/**
 * Reads the library again after the admin changed it. The action of the
 * admin waits for it, so that the page it answers with shows the change;
 * other readers do not wait. A failure stands in the state.
 */
export async function readChange(): Promise<void> {
  await readAfterNow("no").catch((error: unknown) => {
    console.error("Reading the library failed:", error);
  });
}

/** Since when a new index is being built, ISO; null while none is. For the status page. */
export function buildingSince(): string | null {
  return slot[SLOT]?.building ?? null;
}

/** Forgets the state; for tests. */
export function resetLibrary(): void {
  slot[SLOT] = undefined;
  forgetSeeded();
  closeIndex();
}
