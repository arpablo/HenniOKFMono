import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import yauzl from "yauzl";
import {
  type Delivery,
  FetchError,
  type SourceOptions,
  type SourceReader,
  bundlesAt,
  storageOf,
} from "./contract.ts";
import { type StoredState, stateName, storedState, writeState } from "./git.ts";
import type { ZipSource } from "./source.ts";

/**
 * Unpacking a zip file that holds one bundle into the storage of its
 * source. The archive is unpacked again only when its content changed (its
 * SHA-256). yauzl refuses names that start with `/` or a drive letter or hold
 * `..`, and reads the backslashes of archives made on Windows as slashes;
 * besides that every target is checked to stay inside the state. Symbolic
 * links and the folder `__MACOSX/` that macOS adds are not unpacked. Limits
 * guard against an archive that unpacks into more than the
 * disk holds.
 */

export type ZipLimits = { entries: number; bytes: number };

export const ZIP_LIMITS: ZipLimits = {
  /** At most so many entries. */
  entries: 20_000,
  /** At most so many bytes unpacked, all files together. */
  bytes: 512 * 1024 * 1024,
};

/** The SHA-256 of a file, in hex. */
export async function fileHash(file: string): Promise<string> {
  const hash = createHash("sha256");
  await pipeline(fs.createReadStream(file), hash);
  return hash.digest("hex");
}

const S_IFMT = 0o170000;
const S_IFLNK = 0o120000;

function isSymlink(entry: yauzl.Entry): boolean {
  // The upper 16 bits carry the Unix mode when the archive was made on Unix.
  const madeOnUnix = entry.versionMadeBy >> 8 === 3;
  return madeOnUnix && ((entry.externalFileAttributes >>> 16) & S_IFMT) === S_IFLNK;
}

/** Unpacks an archive into an existing directory; returns the size of its files. */
export async function unpack(file: string, target: string, limits: ZipLimits): Promise<number> {
  let zip: yauzl.ZipFile;
  try {
    zip = await yauzl.openPromise(file, { lazyEntries: true });
  } catch (error) {
    throw new FetchError(`The zip file cannot be read: ${(error as Error).message}`);
  }
  let entries = 0;
  let bytes = 0;
  try {
    for await (const entry of zip.eachEntry()) {
      if (++entries > limits.entries) {
        throw new FetchError(`The zip file has more than ${limits.entries} entries.`);
      }
      const name = entry.fileName;
      if (name === "__MACOSX/" || name.startsWith("__MACOSX/") || isSymlink(entry)) continue;
      const out = path.join(target, ...name.split("/"));
      if (out !== target && !out.startsWith(target + path.sep)) {
        throw new FetchError(`The entry ${name} leads out of the bundle.`);
      }
      if (name.endsWith("/")) {
        fs.mkdirSync(out, { recursive: true });
        continue;
      }
      if (entry.isEncrypted()) throw new FetchError(`The entry ${name} is encrypted.`);
      bytes += entry.uncompressedSize;
      if (bytes > limits.bytes) {
        throw new FetchError(`The zip file unpacks into more than ${limits.bytes} bytes.`);
      }
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const stream = await zip.openReadStreamPromise(entry);
      await pipeline(stream, fs.createWriteStream(out, { flags: "wx" }));
    }
  } catch (error) {
    if (error instanceof FetchError) throw error;
    throw new FetchError(`The zip file cannot be unpacked: ${(error as Error).message}`);
  } finally {
    zip.close();
  }
  return bytes;
}

/**
 * The directory of the bundle in an unpacked state: its root, or the one
 * folder that holds everything, as when a folder was packed as a whole.
 */
export function bundleDirectoryOf(stateDir: string): string {
  if (fs.existsSync(path.join(stateDir, "index.md"))) return "";
  const entries = fs.readdirSync(stateDir, { withFileTypes: true });
  const visible = entries.filter((e) => !e.name.startsWith("."));
  if (visible.length === 1 && visible[0].isDirectory()) return visible[0].name;
  return "";
}

/**
 * Brings a zip source to its state in `dir`, its storage. Unpacks only when
 * the content of the file changed. Throws a `FetchError` with a reason fit
 * for the user; the stored state then stays.
 */
export async function fetchZip(
  file: string,
  dir: string,
  limits: ZipLimits = ZIP_LIMITS,
): Promise<StoredState> {
  if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    throw new FetchError(`The zip file ${path.basename(file)} does not exist.`);
  }
  const version = await fileHash(file);
  const before = storedState(dir);
  if (before && before.version === version) return before;
  const state = stateName(version);
  const target = path.join(dir, state);
  if (!fs.existsSync(target)) {
    const work = `${target}.new`;
    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync(work, { recursive: true });
    try {
      await unpack(file, work, limits);
      fs.renameSync(work, target);
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
    }
  }
  const next: StoredState = { version, state, fetchedAt: new Date().toISOString() };
  writeState(dir, next);
  return next;
}

const zipName = (source: ZipSource) => path.basename(source.file).replace(/\.zip$/i, "");

function delivered(source: ZipSource, options: SourceOptions, stored: StoredState): Delivery {
  const state = path.join(storageOf(source, options), stored.state);
  const inner = bundleDirectoryOf(state);
  return {
    bundles: bundlesAt(
      source,
      inner ? path.join(state, inner) : state,
      inner ? `${stored.state}/${inner}` : stored.state,
      zipName(source),
    ),
    version: stored.version,
    commit: null,
    fetchedAt: stored.fetchedAt,
    states: [stored.state],
  };
}

export const zipReader: SourceReader<ZipSource> = {
  root: storageOf,
  bundleName: zipName,
  async read(source, options) {
    const dir = storageOf(source, options);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.resolve(options.base ?? process.cwd(), source.file);
    return delivered(source, options, await fetchZip(file, dir, options.zipLimits));
  },
  last(source, options) {
    const stored = storedState(storageOf(source, options));
    return stored && delivered(source, options, stored);
  },
};
