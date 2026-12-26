import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { listFiles } from "@okfmono/okf/bundle";
import { FETCH_TIMEOUT_MS, FetchError, remoteState, runGit } from "@okfmono/okf-sources/git";
import {
  GIT_SCHEMES,
  refAllowed,
  repositoryPathAllowed,
  urlAllowed,
} from "@okfmono/okf-sources/source";
import { ProducerError, type SourceFile, type SourceFiles } from "./converter.ts";

/**
 * Opening the source of a converter: a directory, read where it lies, or a
 * Git repository, fetched into a cache. Nothing is ever written into a
 * source. A repository is fetched with its history, because the time a file
 * changed stands only there. With a path only that folder is the source:
 * nothing beside it is read, and a commit elsewhere is no change.
 */

export type SourceOptions = {
  /** A directory, or the address of a Git repository. */
  source: string;
  /** A folder in it that is the source in place of the whole. */
  path?: string | null;
  /** The branch or tag of a repository; its default branch without one. */
  ref?: string | null;
  /** Folders and files of the source that are left out, relative to it and its path. */
  exclude?: readonly string[];
  /** The directory for fetched repositories; it belongs to this source alone. */
  cache: string;
  /** The access token of the repository, or null. */
  token?: string | null;
  /** The schemes Git may speak; `https:` and `http:` by default. */
  schemes?: readonly string[];
};

export type OpenedSource = SourceFiles & {
  /** Another text whenever a file of the source is another. */
  version: string;
};

/** Whether a place is an address, not a path; one letter before the colon is a drive of Windows. */
export function isAddress(place: string): boolean {
  return /^[a-z][a-z0-9+.-]+:\/\//i.test(place);
}

/** Checks an address of Git; throws when it is none that can be used. */
export function checkAddress(place: string, schemes: readonly string[] = GIT_SCHEMES): void {
  if (urlAllowed(place, schemes)) return;
  const named = schemes.map((s) => `${s}//`).join(" or ");
  throw new ProducerError(
    `The address of a repository starts with ${named} and holds neither user nor password nor token.`,
  );
}

/** Names a place as `git@host:path` for what it is, before it is taken for a missing directory. */
export function refuseSsh(place: string): void {
  if (/^[^/\\]+@[^/\\]+:/.test(place)) {
    throw new ProducerError(
      "A repository is reached over https:// with a token in the environment, not over SSH.",
    );
  }
}

const tidy = (p: string) => p.replaceAll("\\", "/").replace(/^\.\/|^\/+|\/+$/g, "");

/** The path in a source in one spelling, empty for the whole; throws when it leads out of it. */
export function sourcePath(given: string | null | undefined): string {
  const p = tidy(given?.trim() ?? "");
  if (p === "" || p === ".") return "";
  if (!repositoryPathAllowed(p)) {
    throw new ProducerError(
      `The path "${given}" in the source is relative to its root, without "..".`,
    );
  }
  return p;
}

const noFolder = (sub: string) => new ProducerError(`The source holds no folder ${sub}.`);

function filesOf(
  root: string,
  exclude: readonly string[],
  changedAt: (file: string, stat: fs.Stats) => string,
): SourceFile[] {
  const left = exclude.map(tidy).filter(Boolean);
  const { markdown, assets } = listFiles(root);
  return [...markdown, ...assets]
    .filter((p) => !left.some((e) => p === e || p.startsWith(`${e}/`)))
    .sort((a, b) => (a < b ? -1 : 1))
    .map((p) => {
      const stat = fs.statSync(path.join(root, p));
      return { path: p, size: stat.size, changedAt: changedAt(p, stat) };
    });
}

function opened(
  root: string,
  name: string,
  files: SourceFile[],
  version: string,
): OpenedSource {
  const known = new Set(files.map((f) => f.path));
  const place = (p: string) => {
    if (!known.has(p)) throw new ProducerError(`The source holds no file ${p}.`);
    return path.join(root, ...p.split("/"));
  };
  return {
    name,
    files,
    version,
    has: (p) => known.has(p),
    text: (p) => fs.readFileSync(place(p), "utf8"),
    copy: (p) => ({ file: place(p) }),
  };
}

function openDirectory(options: SourceOptions): OpenedSource {
  if (options.ref) throw new ProducerError("Only a repository has a branch, not a folder.");
  const top = path.resolve(options.source);
  if (!fs.statSync(top, { throwIfNoEntry: false })?.isDirectory()) {
    throw new ProducerError(`The source ${top} is no directory.`);
  }
  const sub = sourcePath(options.path);
  const root = path.join(top, sub);
  if (!fs.statSync(root, { throwIfNoEntry: false })?.isDirectory()) throw noFolder(sub);
  const files = filesOf(root, options.exclude ?? [], (_, s) => s.mtime.toISOString());
  const version = createHash("sha256").update(JSON.stringify(files)).digest("hex");
  return opened(root, path.basename(root), files, version);
}

/** The time of the last commit of every file, from the whole history. */
export function commitTimes(log: string): Map<string, string> {
  const times = new Map<string, string>();
  let at = "";
  for (const part of log.split("\0")) {
    const text = part.replace(/^\n+/, "");
    if (text.startsWith("\x01")) {
      // Git ends the line of the date before the first name.
      const [date, name] = text.slice(1).split("\n").filter(Boolean);
      at = new Date(date).toISOString();
      if (name && !times.has(name)) times.set(name, at);
    } else if (text && !times.has(text)) times.set(text, at);
  }
  return times;
}

/** Where the fetched reference stands in the cache, so that the next fetch brings only what is new. */
const FETCHED = "refs/okf/source";

async function openRepository(options: SourceOptions): Promise<OpenedSource> {
  const { source: url, cache } = options;
  const git = { token: options.token, schemes: options.schemes };
  const deadline = Date.now() + FETCH_TIMEOUT_MS;
  const sub = sourcePath(options.path);
  const ref = options.ref?.trim() || undefined;
  if (ref && !refAllowed(ref)) {
    throw new ProducerError(`"${ref}" is no name of a branch or tag.`);
  }
  const { reference, commit } = await remoteState(
    { id: "source", kind: "git", url, layout: "bundle", ref },
    git,
    deadline,
  );
  const repo = path.join(cache, "repo.git");
  // A path is a name here, never a pattern.
  const inRepo = ["--literal-pathspecs", "--git-dir", repo];
  if (!fs.existsSync(path.join(repo, "HEAD"))) {
    fs.mkdirSync(cache, { recursive: true });
    await runGit(["init", "--bare", "--quiet", repo], git, deadline);
  }
  const fetched = await runGit(
    [...inRepo, "for-each-ref", "--format=%(objectname) %(*objectname)", FETCHED],
    git,
    deadline,
  );
  if (!fetched.trim().split(" ").includes(commit)) {
    await runGit(
      [...inRepo, "fetch", "--quiet", "--no-tags", "--", url, `+${reference}:${FETCHED}`],
      git,
      deadline,
    );
  }
  // The last commit that changed the path stands for its state, and for the times in it.
  let version = commit;
  if (sub) {
    const entry = await runGit([...inRepo, "ls-tree", "-d", commit, "--", sub], git, deadline);
    // A submodule is listed too, as a commit.
    if (!/^\d+ tree /.test(entry)) throw noFolder(sub);
    version = (
      await runGit([...inRepo, "log", "-1", "--format=%H", commit, "--", sub], git, deadline)
    ).trim();
  }
  const name = `state-${version}`;
  const state = path.join(cache, name);
  if (!fs.existsSync(state)) {
    const work = `${state}.new`;
    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync(work);
    await runGit(
      [
        ...inRepo,
        "--work-tree",
        work,
        "checkout",
        "--force",
        "--quiet",
        version,
        "--",
        sub || ".",
      ],
      git,
      deadline,
    );
    fs.renameSync(work, state);
    // The state before may still be read; older ones are not.
    const states = fs
      .readdirSync(cache)
      .filter((n) => n.startsWith("state-") && n !== name)
      .map((n) => ({ n, at: fs.statSync(path.join(cache, n)).ctimeMs }))
      .sort((a, b) => b.at - a.at);
    for (const { n } of states.slice(1)) {
      fs.rmSync(path.join(cache, n), { recursive: true, force: true });
    }
  }
  const log = await runGit(
    [
      ...inRepo,
      "log",
      "-z",
      "--no-renames",
      "--diff-merges=combined",
      "--name-only",
      "--format=%x01%cI",
      version,
      ...(sub ? ["--", sub] : []),
    ],
    git,
    deadline,
  );
  const times = commitTimes(log);
  const newest = [...times.values()][0];
  const root = path.join(state, sub);
  const files = filesOf(
    root,
    options.exclude ?? [],
    // Never the time of the checkout, which another run would have differently.
    (p) => times.get(sub ? `${sub}/${p}` : p) ?? newest,
  );
  if (sub) return opened(root, path.posix.basename(sub), files, version);
  const last = new URL(url).pathname.split("/").filter(Boolean).at(-1) ?? "source";
  return opened(root, decodeURIComponent(last).replace(/\.git$/, ""), files, version);
}

/** Opens a source in its newest state; throws a `ProducerError` with a reason fit for the user. */
export async function openSource(options: SourceOptions): Promise<OpenedSource> {
  refuseSsh(options.source);
  if (!isAddress(options.source)) return openDirectory(options);
  checkAddress(options.source, options.schemes);
  try {
    return await openRepository(options);
  } catch (error) {
    if (error instanceof FetchError) throw new ProducerError(`The source: ${error.message}`);
    throw error;
  }
}
