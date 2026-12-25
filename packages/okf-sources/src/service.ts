import { createHash } from "node:crypto";
import fs from "node:fs";
import type { IncomingMessage } from "node:http";
import path from "node:path";
import { listFiles } from "@okfmono/okf/bundle";
import {
  type Delivery,
  FetchError,
  type SourceOptions,
  type SourceReader,
  storageOf,
} from "./contract.ts";
import { FETCH_TIMEOUT_MS, stateName, writeState } from "./git.ts";
import { type HttpClient, PARALLEL, openClient, saveTo, textOf } from "./http.ts";
import {
  type ListedBundle,
  type ServiceList,
  VERSION_HEADER,
  parseFileList,
  parseServiceList,
  versionIn,
} from "./service-list.ts";
import type { ServiceSource } from "./source.ts";
import { ZIP_LIMITS, type ZipLimits, bundleDirectoryOf, fileHash, unpack } from "./zip.ts";

/**
 * Reading a web service that delivers bundles: a list with a version per
 * bundle, and each bundle as a zip file or as a list of files
 * (`service-list.ts`). The same answers may lie as files on a web server.
 * Only bundles with another version are fetched, and of a directory only
 * the files whose SHA-256 the last state does not hold. The storage of a
 * source holds one state per bundle (`state-<hash>/`) and `state.json` with
 * what each one is. A bundle that cannot be fetched keeps its last state,
 * and the others are taken; a list that cannot be read changes nothing.
 */

export type ServiceLimits = {
  /** The time the list may take. */
  listTimeoutMs: number;
  /** The size of the list of bundles, in bytes. */
  listBytes: number;
  /** The size of the list of the files of a bundle, in bytes. */
  fileListBytes: number;
  /** All bundles of a service together, unpacked, in bytes. */
  bytes: number;
};

export const SERVICE_LIMITS: ServiceLimits = {
  listTimeoutMs: 10_000,
  listBytes: 1024 * 1024,
  fileListBytes: 16 * 1024 * 1024,
  bytes: 2 * 1024 * 1024 * 1024,
};

/** A fetched bundle, as `state.json` keeps it. */
type StoredBundle = {
  id: string;
  /** The version the service delivered; "" for a bundle kept from another address. */
  version: string;
  state: string;
  /** The folder of the state that holds the bundle; "" for the state itself. */
  inner: string;
  /** Its size unpacked. */
  bytes: number;
  changedAt: string | null;
};

type StoredService = {
  /** The address the bundles came from: a version means something only there. */
  url: string;
  /** What names the list as it was fetched; null when it must be read again. */
  etag: string | null;
  producer: string | null;
  /** When a bundle last arrived or left. */
  fetchedAt: string;
  bundles: StoredBundle[];
};

function storedService(dir: string): StoredService | null {
  try {
    const s = JSON.parse(
      fs.readFileSync(path.join(dir, "state.json"), "utf8"),
    ) as StoredService;
    // A source of another kind may have had this id before.
    if (!Array.isArray(s.bundles) || typeof s.url !== "string") return null;
    const there = s.bundles.filter(
      (b) =>
        /^state-[0-9a-f]{16}$/.test(b.state) &&
        fs.statSync(path.join(dir, b.state), { throwIfNoEntry: false })?.isDirectory(),
    );
    // A state that is gone has to be fetched again, so the list is read again.
    return there.length === s.bundles.length ? s : { ...s, etag: null, bundles: there };
  } catch {
    return null;
  }
}

const rootOf = (dir: string, b: StoredBundle) => path.join(dir, b.state, b.inner);

function delivered(dir: string, stored: StoredService, problems: string[] = []): Delivery {
  const shown = problems.slice(0, 3).join(" ");
  return {
    bundles: stored.bundles.map((b) => ({
      name: b.id,
      root: rootOf(dir, b),
      location: b.inner ? `${b.state}/${b.inner}` : b.state,
      version: b.version,
      changedAt: b.changedAt,
    })),
    version: createHash("sha256")
      .update(JSON.stringify(stored.bundles.map((b) => [b.id, b.version, b.state])))
      .digest("hex"),
    commit: null,
    fetchedAt: stored.fetchedAt,
    states: stored.bundles.map((b) => b.state),
    producer: stored.producer,
    error: problems.length > 3 ? `${shown} And ${problems.length - 3} more.` : shown || null,
  };
}

/** Fetches the list; null when it is still the one of `etag`. */
async function fetchList(
  client: HttpClient,
  url: URL,
  etag: string | null,
  limits: ServiceLimits,
): Promise<{ list: ServiceList; etag: string | null } | null> {
  const signal = AbortSignal.timeout(limits.listTimeoutMs);
  const response = await client.get(url, { etag, signal });
  if (response.statusCode === 304) {
    response.resume();
    return null;
  }
  const text = await textOf(
    response,
    limits.listBytes,
    `The list of bundles is larger than ${limits.listBytes} bytes.`,
    signal,
  );
  return { list: parseServiceList(text, url), etag: response.headers.etag ?? null };
}

/** What fetching the bundles of one source shares. */
type Fetching = {
  client: HttpClient;
  source: ServiceSource;
  dir: string;
  /** The size of the list of the files of a bundle, in bytes. */
  listBytes: number;
  /** When the time for the whole source is over. */
  deadline: AbortSignal;
};

/** The files of the last state by SHA-256, as far as their size is wanted. */
async function knownFiles(root: string, sizes: Set<number>): Promise<Map<string, string>> {
  const known = new Map<string, string>();
  for (const e of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue;
    const file = path.join(e.parentPath, e.name);
    if (sizes.has(fs.statSync(file).size)) known.set(await fileHash(file), file);
  }
  return known;
}

/** Lays the files of a bundle out in `work`; returns their size. */
async function layOutFiles(
  { client, listBytes, deadline }: Fetching,
  response: IncomingMessage,
  from: URL,
  work: string,
  before: string | null,
  limits: ZipLimits,
): Promise<number> {
  const text = await textOf(
    response,
    listBytes,
    `The list of files is larger than ${listBytes} bytes.`,
    deadline,
  );
  const files = parseFileList(text, from, limits);
  const known = before ? await knownFiles(before, new Set(files.map((f) => f.size))) : null;
  const stop = new AbortController();
  const queue = files.values();
  const worker = async () => {
    for (const f of queue) {
      if (stop.signal.aborted) return;
      const out = path.join(work, ...f.path.split("/"));
      if (!out.startsWith(work + path.sep)) {
        throw new FetchError(`The file ${f.path} leads out of the bundle.`);
      }
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const same = known?.get(f.sha256);
      if (same) {
        await fs.promises.copyFile(same, out, fs.constants.COPYFILE_EXCL);
        continue;
      }
      const changed = `The file ${f.path} is not the one the list names; it may have changed meanwhile.`;
      const answer = await client.get(f.url, { signal: stop.signal });
      const got = await saveTo(answer, out, f.size, changed, deadline);
      if (got.size !== f.size || got.sha256 !== f.sha256) throw new FetchError(changed);
    }
  };
  // The first failure ends the others, and all have ended before the directory is removed.
  let failure: unknown = null;
  await Promise.all(
    Array.from({ length: PARALLEL }, () =>
      worker().catch((error: unknown) => {
        failure ??= error;
        stop.abort();
      }),
    ),
  );
  if (failure) throw failure as Error;
  return files.reduce((n, f) => n + f.size, 0);
}

/**
 * Fetches a bundle into a state of its own. `before` is its last state, of
 * which unchanged files are taken over; it is returned when the service
 * turns out to deliver the version it holds.
 */
async function fetchBundle(
  fetching: Fetching,
  listed: ListedBundle,
  before: StoredBundle | null,
  limits: ZipLimits,
): Promise<StoredBundle> {
  const { client, source, dir, deadline } = fetching;
  const response = await client.get(listed.url);
  // What was delivered counts, not what the list said a moment before.
  const version = versionIn(response.headers[VERSION_HEADER]) ?? listed.version;
  if (before?.version === version) {
    response.destroy();
    return { ...before, changedAt: listed.changedAt };
  }
  const state = stateName(version, JSON.stringify([source.url, listed.id]));
  const target = path.join(dir, state);
  const work = `${target}.new`;
  const archive = path.join(dir, "download.zip");
  fs.rmSync(work, { recursive: true, force: true });
  fs.rmSync(archive, { force: true });
  fs.mkdirSync(work, { recursive: true });
  try {
    let bytes: number;
    let inner = "";
    if (listed.format === "zip") {
      const tooLarge = `The zip file is larger than ${limits.bytes} bytes.`;
      await saveTo(response, archive, limits.bytes, tooLarge, deadline);
      bytes = await unpack(archive, work, limits);
      inner = bundleDirectoryOf(work);
    } else {
      const last = before ? rootOf(dir, before) : null;
      bytes = await layOutFiles(fetching, response, listed.url, work, last, limits);
    }
    if (listFiles(path.join(work, inner)).markdown.length === 0) {
      throw new FetchError("It holds no Markdown file.");
    }
    // A version that comes back may find its state still there, and readers in it.
    if (!fs.existsSync(target)) fs.renameSync(work, target);
    return { id: listed.id, version, state, inner, bytes, changedAt: listed.changedAt };
  } finally {
    response.destroy();
    fs.rmSync(work, { recursive: true, force: true });
    fs.rmSync(archive, { force: true });
  }
}

export const serviceReader: SourceReader<ServiceSource> = {
  root: storageOf,
  bundleName: (source) => source.id,
  async read(source, options: SourceOptions) {
    const dir = storageOf(source, options);
    const limits = { ...SERVICE_LIMITS, ...options.serviceLimits };
    const each = options.zipLimits ?? ZIP_LIMITS;
    const before = storedService(dir);
    // Another address is another service: its versions say nothing about these bundles.
    const current = before?.url === source.url;
    const deadline = AbortSignal.timeout(options.timeoutMs ?? FETCH_TIMEOUT_MS);
    const client = openClient(options.token?.(source) ?? null, deadline);
    try {
      const url = new URL(source.url);
      const fetched = await fetchList(client, url, current ? before.etag : null, limits);
      if (!fetched) return delivered(dir, before!);

      const last = new Map(
        before?.bundles.map((b) => [b.id, current ? b : { ...b, version: "" }]),
      );
      const taken = new Map<string, StoredBundle>();
      const changed: ListedBundle[] = [];
      let bytes = 0;
      for (const b of fetched.list.bundles) {
        const stored = last.get(b.id);
        if (stored?.version === b.version) {
          taken.set(b.id, { ...stored, changedAt: b.changedAt });
          bytes += stored.bytes;
        } else changed.push(b);
      }
      const problems: string[] = [];
      fs.mkdirSync(dir, { recursive: true });
      const fetching = { client, source, dir, listBytes: limits.fileListBytes, deadline };
      for (const b of changed) {
        const stored = last.get(b.id);
        const left = limits.bytes - bytes;
        let next = stored;
        try {
          if (left <= 0) {
            throw new FetchError(
              `The bundles of the service are larger than ${limits.bytes} bytes together.`,
            );
          }
          next = await fetchBundle(fetching, b, stored ?? null, {
            ...each,
            bytes: Math.min(each.bytes, left),
          });
        } catch (error) {
          const reason =
            error instanceof FetchError
              ? error.message
              : `Fetching failed unexpectedly: ${(error as Error).message}`.slice(0, 300);
          problems.push(`The bundle ${b.id} was not taken: ${reason}`);
        }
        if (!next) continue;
        taken.set(b.id, next);
        bytes += next.bytes;
      }
      // By id, so that another order of the list is no change.
      const bundles = [...taken.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
      const states = (list: StoredBundle[] = []) => list.map((b) => b.state).join("\n");
      const same = before !== null && states(before.bundles) === states(bundles);
      const next: StoredService = {
        url: source.url,
        // After a failure the list is read again, so that the bundle is tried again.
        etag: problems.length > 0 ? null : fetched.etag,
        producer: fetched.list.producer,
        fetchedAt: same ? before.fetchedAt : new Date().toISOString(),
        bundles,
      };
      if (JSON.stringify(next) !== JSON.stringify(before)) writeState(dir, next);
      return delivered(dir, next, problems);
    } finally {
      client.close();
    }
  },
  last(source, options) {
    const dir = storageOf(source, options);
    const stored = storedService(dir);
    return stored && delivered(dir, stored);
  },
};
