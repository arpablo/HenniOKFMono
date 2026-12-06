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
import type { Source } from "@okfmono/okf-sources/source";
import { mediaAddress, pageAddress } from "./addresses";
import { type Config, readConfig } from "./config";

/**
 * The one bundle and its index. On the first request, and then at most
 * every `REFRESH_MS`, the bundle is read again through
 * `@okfmono/okf-sources`; when its version (a fingerprint of the files of a
 * directory, the SHA-256 of a zip file) differs from the one the index was
 * built from, the index is built anew into a new file and moved into place.
 * When reading fails, the last state stays and the error goes to the log.
 */

/** How often a request looks whether the bundle changed. */
export const REFRESH_MS = 5000;

/** The id of the one source; findings about the source carry it. */
export const SOURCE_ID = "bundle";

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

export type BundleState = {
  config: Config;
  /** The bundle in the index, or null when it could not be read. */
  bundle: BundleRow | null;
  /** What was read from the source, as `SourceList` shows it. */
  result: SourceResult | null;
  /** When the index was built, ISO. */
  builtAt: string | null;
  /** The findings of the last build: of the source and of the bundle. */
  findings: Finding[];
  /** The last reading, as the status page shows it. */
  run: ReadRun | null;
};

type Memory = {
  config: Config;
  version: string | null;
  checkedAt: number;
  state: BundleState | null;
  running: Promise<BundleState> | null;
  /** Whether the next reading builds the index even when nothing changed. */
  force: boolean;
};

const SLOT = Symbol.for("okfmono.bundle-viewer.state");
const slot = globalThis as unknown as Record<symbol, Memory | undefined>;

function sourceOf(config: Config): Source {
  return config.kind === "zip"
    ? { id: SOURCE_ID, kind: "zip", file: config.bundle }
    : { id: SOURCE_ID, kind: "directory", directory: config.bundle, layout: "bundle" };
}

function paths(config: Config) {
  return {
    index: path.join(config.data, "index.sqlite"),
    storage: path.join(config.data, "storage"),
  };
}

/** Tells the index where its file lies, where the bundle lies and which addresses to build. */
function configure(config: Config): void {
  const { index, storage } = paths(config);
  configureIndex({
    indexFile: () => index,
    bundleRoot: bundleRootOf([sourceOf(config)], { storage }),
    pageHref: (_bundle, route, fragment) => pageAddress(route, fragment),
    mediaHref: (_bundle, file, version) => mediaAddress(file, version),
    bundleHref: () => "/",
  });
}

async function refresh(memory: Memory): Promise<BundleState> {
  const started = Date.now();
  const config = memory.config;
  const { index, storage } = paths(config);
  fs.mkdirSync(config.data, { recursive: true });
  const loaded = await loadSources([sourceOf(config)], { storage });
  const result = loaded.results[0] ?? null;
  const version = result?.version ?? null;
  const fresh =
    memory.force ||
    memory.state === null ||
    version !== memory.version ||
    !fs.existsSync(/*turbopackIgnore: true*/ index);
  let findings = memory.state?.findings ?? [];
  let builtAt = memory.state?.builtAt ?? null;
  if (fresh) {
    // A new file, moved into place: a reader never sees half an index.
    const next = `${index}.${process.pid}.new`;
    fs.rmSync(next, { force: true });
    findings = buildIndex(loaded.bundles, next, loaded.findings).findings;
    closeIndex();
    fs.renameSync(next, index);
    cleanUpStorage(storage, statesOf(loaded.results));
    builtAt = new Date().toISOString();
    memory.version = version;
    memory.force = false;
  }
  memory.checkedAt = Date.now();
  const run: ReadRun = {
    at: new Date().toISOString(),
    durationMs: Date.now() - started,
    built: fresh,
    failure: null,
  };
  memory.state = { config, bundle: listBundles()[0] ?? null, result, builtAt, findings, run };
  return memory.state;
}

/**
 * The state of the bundle, refreshed when it is due. Throws `NotConfigured`
 * when `OKF_BUNDLE` is not set.
 */
export async function currentBundle(): Promise<BundleState> {
  const config = readConfig();
  let memory = slot[SLOT];
  if (!memory || memory.config.bundle !== config.bundle || memory.config.data !== config.data) {
    configure(config);
    memory = { config, version: null, checkedAt: 0, state: null, running: null, force: false };
    slot[SLOT] = memory;
  }
  const m = memory;
  if (m.state && Date.now() - m.checkedAt < REFRESH_MS) return m.state;
  if (!m.running) {
    m.running = refresh(m)
      .catch((error: unknown) => {
        // With a last state the application keeps showing it.
        if (!m.state) throw error;
        console.error("Reading the bundle failed:", error);
        m.checkedAt = Date.now();
        m.state = { ...m.state, run: failed(m.state.run, error) };
        return m.state;
      })
      .finally(() => {
        m.running = null;
      });
  }
  // Every request that is due waits for the same check; building the index
  // blocks the server anyway, and a reader after a change sees it at once.
  return m.running;
}

/** The run after a failed reading: the last success stays, the failure is added. */
function failed(run: ReadRun | null, error: unknown): ReadRun {
  const at = new Date().toISOString();
  const message = error instanceof Error ? error.message : String(error);
  return { ...(run ?? { at, durationMs: 0, built: false }), failure: { at, error: message } };
}

/**
 * Reads the bundle now and builds the index anew, also when nothing changed;
 * "Read now" on the status page. Waits for a reading that runs already.
 */
export async function readNow(): Promise<BundleState> {
  await currentBundle();
  const m = slot[SLOT]!;
  await m.running;
  m.force = true;
  m.checkedAt = 0;
  return currentBundle();
}

/** Forgets the state; for tests. */
export function resetBundle(): void {
  slot[SLOT] = undefined;
  closeIndex();
}
