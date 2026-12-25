import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { FETCH_TIMEOUT_MS, FetchError, runGit } from "@okfmono/okf-sources/git";
import { refAllowed, repositoryPathAllowed } from "@okfmono/okf-sources/source";
import { filePathAllowed } from "@okfmono/okf-sources/service-list";
import { fileHash } from "@okfmono/okf-sources/zip";
import { type Converter, ProducerError } from "./converter.ts";
import { type PreparedBundle, contentOf } from "./produce.ts";
import { checkAddress, isAddress, refuseSsh } from "./source.ts";

/**
 * Writing bundles into a target: a folder of this computer, or a folder of a
 * Git repository, as one commit. The folder belongs to the converter alone.
 * A hidden file in it (`MANIFEST`) names what the converter wrote, so that
 * it removes only its own files, and stops when it finds others. Nothing is
 * written, and no commit made, when nothing changed. A push is never
 * forced: when someone else pushed meanwhile, it starts again from there.
 */

export const MANIFEST = ".okf-producer.json";

export type PublishOptions = {
  /** A folder, or the address of a Git repository. */
  target: string;
  /** The folder in the target that belongs to the converter; required for a repository. */
  path?: string;
  /** The branch of the repository; its default branch without it. */
  branch?: string;
  /** The access token of the repository, or null. */
  token?: string | null;
  /** The schemes Git may speak; `https:` and `http:` by default. */
  schemes?: readonly string[];
  /** Looks at the folder as it will be, before it is committed. */
  check?: (directory: string) => Promise<void>;
};

export type Published = {
  /** The paths that were written or removed, below the folder. */
  written: string[];
  removed: string[];
  /** The commit, or null for a folder and when nothing changed. */
  commit: string | null;
  /** The branch it was pushed to, or null for a folder. */
  branch: string | null;
};

type Manifest = { producer: string; files: string[] };

/** How often a push is tried when others push at the same time. */
const ATTEMPTS = 3;

/** Every entry below a folder that is no directory, hidden ones too; links are not followed. */
function entriesBelow(root: string): { path: string; link: boolean }[] {
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((e) => !e.isDirectory())
    .map((e) => ({
      path: path.relative(root, path.join(e.parentPath, e.name)).replaceAll("\\", "/"),
      link: e.isSymbolicLink(),
    }))
    .sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** What the converter wrote before; null when the folder is empty. */
function manifestOf(root: string, producer: string): Manifest | null {
  const there = entriesBelow(root);
  if (there.length === 0) return null;
  let manifest: Manifest | null = null;
  try {
    manifest = JSON.parse(fs.readFileSync(path.join(root, MANIFEST), "utf8")) as Manifest;
  } catch {
    // Missing or unreadable: then every file is one of someone else.
  }
  // Its paths are removed later, so one that leads out of the folder makes it worthless.
  const usable = (files: unknown): files is string[] =>
    Array.isArray(files) && files.every((p) => typeof p === "string" && filePathAllowed(p));
  const own = usable(manifest?.files) ? manifest : null;
  if (own && own.producer !== producer) {
    throw new ProducerError(`The folder belongs to another converter, ${own.producer}.`);
  }
  const known = new Set([MANIFEST, ...(own?.files ?? [])]);
  // The converter writes no link, and one could lead out of the folder.
  const foreign = there.filter((e) => e.link || !known.has(e.path)).map((e) => e.path);
  if (foreign.length > 0) {
    const more = foreign.length > 1 ? ` and ${foreign.length - 1} more` : "";
    throw new ProducerError(
      `The folder holds files the converter did not write (${foreign[0]}${more}). Choose an empty folder with --path.`,
    );
  }
  return own;
}

const manifestText = (producer: string, files: string[]) =>
  `${JSON.stringify({ producer, files }, null, 2)}\n`;

/** Writes the bundles into their folder; leaves files that are the same untouched. */
async function writeBundles(
  root: string,
  converter: Pick<Converter, "name" | "layout">,
  bundles: PreparedBundle[],
): Promise<{ written: string[]; removed: string[] }> {
  const before = manifestOf(root, converter.name);
  const files = bundles.flatMap((b) =>
    b.files.map((f) => ({
      ...f,
      path: converter.layout === "bundle" ? f.path : `${b.id}/${f.path}`,
    })),
  );
  const names = files.map((f) => f.path).sort();
  const old = before?.files ?? [];
  fs.mkdirSync(root, { recursive: true });
  const manifest = path.join(root, MANIFEST);
  const last = manifestText(converter.name, names);
  const same = fs.existsSync(manifest) && fs.readFileSync(manifest, "utf8") === last;
  if (!same) {
    // Both lists first: a run that is interrupted leaves no file that nobody knows.
    const both = [...new Set([...old, ...names])].sort();
    fs.writeFileSync(manifest, manifestText(converter.name, both));
  }

  // Removing goes first, so that a name may change its case or become a folder.
  const wanted = new Set(names);
  const removed = old.filter((p) => !wanted.has(p) && fs.existsSync(path.join(root, p)));
  for (const p of removed) {
    fs.rmSync(path.join(root, p));
    for (let dir = path.dirname(p); dir !== "."; dir = path.dirname(dir)) {
      const full = path.join(root, dir);
      if (fs.readdirSync(full).length > 0) break;
      fs.rmdirSync(full);
    }
  }
  const written: string[] = [];
  for (const f of files) {
    const out = path.join(root, ...f.path.split("/"));
    const stat = fs.statSync(out, { throwIfNoEntry: false });
    if (stat?.size === f.size && (await fileHash(out)) === f.sha256) continue;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    // Into place as a whole, so that a viewer that reads the folder sees no half file.
    const draft = path.join(root, `${MANIFEST}.new`);
    const content = contentOf(f.content);
    if (Buffer.isBuffer(content)) fs.writeFileSync(draft, content);
    else await pipeline(content, fs.createWriteStream(draft));
    fs.renameSync(draft, out);
    written.push(f.path);
  }
  if (!same) fs.writeFileSync(manifest, last);
  return { written, removed };
}

function folderIn(options: PublishOptions): string {
  const folder = (options.path ?? "").replace(/^\/+|\/+$/g, "");
  const parts = folder.toLowerCase().split("/");
  if (!repositoryPathAllowed(folder) || parts.includes(".git")) {
    throw new ProducerError("--path is a folder in the target, relative and without '..'.");
  }
  return folder;
}

async function publishToFolder(
  converter: Converter,
  bundles: PreparedBundle[],
  options: PublishOptions,
): Promise<Published> {
  if (options.branch) throw new ProducerError("A folder has no branch.");
  const root = path.join(path.resolve(options.target), ...folderIn(options).split("/"));
  const result = await writeBundles(root, converter, bundles);
  await options.check?.(root);
  return { ...result, commit: null, branch: null };
}

/** Refuses a folder whose name the repository gives to a file or a link. */
function refuseFiles(work: string, folder: string): void {
  let at = work;
  for (const part of folder.split("/")) {
    at = path.join(at, part);
    const stat = fs.lstatSync(at, { throwIfNoEntry: false });
    if (!stat) return;
    if (!stat.isDirectory()) {
      throw new ProducerError(`The repository holds a file or a link in place of ${folder}.`);
    }
  }
}

/** The branch to write to and what it points to; `from` names what to start from, null in an empty repository. */
async function branchOf(
  options: PublishOptions,
  deadline: number,
): Promise<{ branch: string; head: string | null; from: string | null }> {
  const { target: url } = options;
  const output = await runGit(["ls-remote", "--symref", "--", url], options, deadline);
  const refs = new Map<string, string>();
  let main: string | null = null;
  for (const line of output.split("\n")) {
    const [value, name] = line.split("\t");
    if (!name) continue;
    if (value.startsWith("ref: refs/heads/")) {
      if (name === "HEAD") main = value.slice("ref: refs/heads/".length);
    } else refs.set(name, value);
  }
  const branch = options.branch ?? main ?? "main";
  const head = refs.get(`refs/heads/${branch}`) ?? null;
  const from = head ? `refs/heads/${branch}` : refs.has("HEAD") ? "HEAD" : null;
  return { branch, head, from };
}

async function publishToRepository(
  converter: Converter,
  bundles: PreparedBundle[],
  options: PublishOptions,
): Promise<Published> {
  const { target: url } = options;
  checkAddress(url, options.schemes);
  const folder = folderIn(options);
  if (!folder) {
    throw new ProducerError("A repository needs --path, the folder for the converter alone.");
  }
  if (options.branch !== undefined && !refAllowed(options.branch)) {
    throw new ProducerError("--branch is the name of a branch.");
  }
  const deadline = Date.now() + FETCH_TIMEOUT_MS;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okf-publish-"));
  const work = path.join(dir, "work");
  const git = (...args: string[]) => runGit(["-C", work, ...args], options, deadline);
  try {
    for (let attempt = 1; ; attempt++) {
      const { branch, head, from } = await branchOf(options, deadline);
      fs.rmSync(work, { recursive: true, force: true });
      await runGit(["init", "--quiet", work], options, deadline);
      if (from) {
        await git("fetch", "--quiet", "--depth", "1", "--no-tags", "--", url, from);
        await git("checkout", "--quiet", "--detach", "FETCH_HEAD");
      }
      refuseFiles(work, folder);
      const root = path.join(work, ...folder.split("/"));
      const result = await writeBundles(root, converter, bundles);
      // Also what the repository ignores elsewhere belongs to this folder.
      await git("add", "--all", "--force", "--", folder);
      if (!(await git("status", "--porcelain", "--", folder)).trim()) {
        return { written: [], removed: [], commit: null, branch };
      }
      await options.check?.(root);
      await git(
        "-c",
        `user.name=${converter.name}`,
        "-c",
        `user.email=${converter.name}@localhost`,
        "commit",
        "--quiet",
        "--message",
        `Update ${folder} with ${converter.name} ${converter.version}`,
      );
      const commit = (await git("rev-parse", "HEAD")).trim();
      try {
        await git("push", "--quiet", "--", url, `HEAD:refs/heads/${branch}`);
        return { ...result, commit, branch };
      } catch (error) {
        // Refused because someone else was faster? Only then it is worth another try.
        const now = await branchOf(options, deadline);
        if (now.head === commit) return { ...result, commit, branch };
        if (now.head === head || attempt === ATTEMPTS) throw error;
      }
    }
  } catch (error) {
    if (error instanceof FetchError) throw new ProducerError(`The target: ${error.message}`);
    throw error;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Writes the bundles into the target; throws a `ProducerError` with a reason fit for the user. */
export async function publish(
  converter: Converter,
  bundles: PreparedBundle[],
  options: PublishOptions,
): Promise<Published> {
  refuseSsh(options.target);
  return isAddress(options.target)
    ? publishToRepository(converter, bundles, options)
    : publishToFolder(converter, bundles, options);
}
