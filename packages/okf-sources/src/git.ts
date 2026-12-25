import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  type Delivery,
  FetchError,
  type SourceOptions,
  type SourceReader,
  bundlesAt,
  storageOf,
} from "./contract.ts";
import { GIT_SCHEMES, type GitSource } from "./source.ts";

export { FetchError };

/**
 * Fetching a Git repository on GitHub, Gitea or any host that speaks Git over
 * HTTP. Only the Git protocol is used, no API of a service. The storage of a
 * source holds a bare repository (`repo.git`), the content of its path laid
 * out per state (`state-<hash>/`) and `state.json` with what was fetched
 * last. A new state arises next to the old one; the old one goes only with
 * `cleanUpStorage()`. Fetching writes only into this storage, never into a
 * repository.
 */

/** Fetching one source stops after 5 minutes by default. */
export const FETCH_TIMEOUT_MS = 5 * 60_000;

export type GitOptions = {
  /** The access token, or null. It stands only in the environment of Git, as a header. */
  token?: string | null;
  /** The schemes Git may speak; `GIT_SCHEMES` by default. */
  schemes?: readonly string[];
  /** The time one fetch may take; `FETCH_TIMEOUT_MS` by default. */
  timeoutMs?: number;
};

/** What is laid out in the storage of a source. */
export type StoredState = {
  /** The commit of a Git source, the SHA-256 of a zip file. */
  version: string;
  /** The directory of the state below the storage of the source (`state-<hash>`). */
  state: string;
  fetchedAt: string;
  /** Whether `ref` named a tag. */
  tag?: boolean;
};

const STATE_FILE = "state.json";

/** The stored state of a source, or null if there is none or its directory is gone. */
export function storedState(dir: string): StoredState | null {
  try {
    const s = JSON.parse(fs.readFileSync(path.join(dir, STATE_FILE), "utf8")) as StoredState;
    if (typeof s.version !== "string" || typeof s.state !== "string") return null;
    if (!/^state-[0-9a-f]{16}$/.test(s.state)) return null;
    return fs.statSync(path.join(dir, s.state), { throwIfNoEntry: false })?.isDirectory()
      ? s
      : null;
  } catch {
    return null;
  }
}

export function writeState(dir: string, state: object): void {
  const file = path.join(dir, STATE_FILE);
  fs.writeFileSync(`${file}.new`, `${JSON.stringify(state, null, 2)}\n`);
  fs.renameSync(`${file}.new`, file);
}

/** The name of a state: the same version under another path is another state. */
export function stateName(version: string, sub = ""): string {
  return `state-${createHash("sha256").update(`${version}\0${sub}`).digest("hex").slice(0, 16)}`;
}

/**
 * "Nothing" for Git: a settings file without settings and a hooks directory
 * without hooks. Written as `/dev/null` on every system: Git for Windows
 * understands that spelling, but not the device name `os.devNull` gives
 * there.
 */
const GIT_NOTHING = "/dev/null";

/**
 * The environment for Git: without the settings of the computer, without
 * stored credentials, without prompts, hooks, filters, symlinks and
 * submodules. The token stands only here, as the header
 * `Authorization: Basic` (user `x-access-token`, as GitHub and Gitea take
 * it), never in the address and never in the arguments.
 */
export function gitEnv(options: GitOptions = {}): Record<string, string | undefined> {
  const schemes = options.schemes ?? GIT_SCHEMES;
  const settings: Array<[string, string]> = [
    ["credential.helper", ""],
    ["core.hooksPath", GIT_NOTHING],
    ["core.symlinks", "false"],
    ["core.autocrlf", "false"],
    ["filter.lfs.smudge", ""],
    ["filter.lfs.process", ""],
    ["filter.lfs.required", "false"],
    ["fetch.recurseSubmodules", "false"],
    ["gc.auto", "0"],
    ["advice.detachedHead", "false"],
    ["http.followRedirects", "initial"],
    ["protocol.allow", "never"],
    ["commit.gpgSign", "false"],
    ["tag.gpgSign", "false"],
    ...schemes.map(
      (s) => [`protocol.${s.replace(/:$/, "")}.allow`, "always"] as [string, string],
    ),
  ];
  if (options.token) {
    const basic = Buffer.from(`x-access-token:${options.token}`).toString("base64");
    settings.push(["http.extraHeader", `Authorization: Basic ${basic}`]);
  }
  const env: Record<string, string | undefined> = {
    PATH: process.env.PATH,
    HOME: os.tmpdir(),
    LC_ALL: "C",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_CONFIG_GLOBAL: GIT_NOTHING,
    GIT_TERMINAL_PROMPT: "0",
    GIT_ASKPASS: "",
    GIT_CONFIG_COUNT: String(settings.length),
  };
  settings.forEach(([name, value], i) => {
    env[`GIT_CONFIG_KEY_${i}`] = name;
    env[`GIT_CONFIG_VALUE_${i}`] = value;
  });
  return env;
}

/** What a message of Git means; on a refusal Git names only the number. */
export function explainGitError(message: string): string {
  if (/returned error: 403\b/.test(message)) {
    return "The service refuses access (403): the token does not apply to this repository or may not read its content.";
  }
  if (/returned error: 401\b|Authentication failed|could not read Username/i.test(message)) {
    return "The repository requires signing in (401): a token is missing, invalid or expired.";
  }
  if (/returned error: 404\b|Repository not found|not found$/i.test(message)) {
    return "There is no repository at this address, or it is private and not visible without a valid token (404).";
  }
  if (/Could not resolve host|Failed to connect|Connection refused|timed out/i.test(message)) {
    return `The service is not reachable: ${message}`.slice(0, 300);
  }
  return message;
}

/** The last line of what Git reports; a token never stands in it. */
function reason(stderr: string, fallback: string): string {
  const lines = stderr
    .split("\n")
    .map((l) => l.replace(/^(fatal|error|remote):\s*/i, "").trim())
    .filter(Boolean);
  return explainGitError((lines.at(-1) ?? fallback).slice(0, 300));
}

/**
 * Runs Git with the environment of `gitEnv()` and returns what it prints;
 * `deadline` is a time in milliseconds. Throws a `FetchError` with a reason
 * fit for the user.
 */
export function runGit(args: string[], options: GitOptions, deadline: number): Promise<string> {
  return new Promise((ok, fail) => {
    const left = deadline - Date.now();
    if (left <= 0) return fail(new FetchError("The time to fetch is exceeded."));
    execFile(
      "git",
      args,
      {
        env: gitEnv(options) as NodeJS.ProcessEnv,
        timeout: left,
        maxBuffer: 256 * 1024 * 1024,
      },
      (error, stdout, stderr) => {
        if (!error) return ok(stdout);
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
          return fail(new FetchError("Git is not installed on this computer."));
        }
        if (error.killed) return fail(new FetchError("The time to fetch is exceeded."));
        fail(new FetchError(reason(String(stderr), "Git reports an error.")));
      },
    );
  });
}

/**
 * Where the ref of a source points in the repository: the full name of the
 * reference and its commit. A branch goes before a tag of the same name.
 */
export async function remoteState(
  source: GitSource,
  options: GitOptions = {},
  deadline = Date.now() + (options.timeoutMs ?? FETCH_TIMEOUT_MS),
): Promise<{ reference: string; commit: string; tag: boolean }> {
  const wanted = source.ref
    ? [`refs/heads/${source.ref}`, `refs/tags/${source.ref}`, `refs/tags/${source.ref}^{}`]
    : ["HEAD"];
  const output = await runGit(["ls-remote", "--", source.url, ...wanted], options, deadline);
  const found = new Map<string, string>();
  for (const line of output.split("\n")) {
    const [commit, reference] = line.split("\t");
    if (commit && reference) found.set(reference.trim(), commit.trim());
  }
  for (const reference of wanted) {
    if (reference.endsWith("^{}")) continue;
    const commit = found.get(`${reference}^{}`) ?? found.get(reference);
    if (commit) return { reference, commit, tag: reference.startsWith("refs/tags/") };
  }
  throw new FetchError(
    source.ref
      ? `There is no branch or tag "${source.ref}" in the repository.`
      : "The repository has no default branch.",
  );
}

async function layOut(
  source: GitSource,
  dir: string,
  reference: string,
  tag: boolean,
  options: GitOptions,
  deadline: number,
): Promise<StoredState> {
  const repo = path.join(dir, "repo.git");
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(path.join(repo, "HEAD"))) {
    fs.rmSync(repo, { recursive: true, force: true });
    await runGit(["init", "--bare", "--quiet", repo], options, deadline);
  }
  const inRepo = ["--git-dir", repo];
  await runGit(
    [...inRepo, "fetch", "--quiet", "--depth", "1", "--no-tags", "--", source.url, reference],
    options,
    deadline,
  );
  const commit = (
    await runGit([...inRepo, "rev-parse", "--verify", "FETCH_HEAD^{commit}"], options, deadline)
  ).trim();
  const sub = source.path ?? "";
  const state = stateName(commit, sub);
  const target = path.join(dir, state);
  if (!fs.existsSync(target)) {
    // Lay it out next to it first, then into its place as a whole.
    const work = `${target}.new`;
    fs.rmSync(work, { recursive: true, force: true });
    fs.mkdirSync(work, { recursive: true });
    try {
      await runGit(
        [
          ...inRepo,
          "--work-tree",
          work,
          "checkout",
          "--force",
          "--quiet",
          commit,
          "--",
          sub || ".",
        ],
        options,
        deadline,
      ).catch((error: Error) => {
        throw new FetchError(
          /pathspec/.test(error.message)
            ? `There is no path "${sub}" in this state.`
            : error.message,
        );
      });
      const content = sub ? path.join(work, ...sub.split("/")) : work;
      if (!fs.statSync(content, { throwIfNoEntry: false })?.isDirectory()) {
        throw new FetchError(`The path "${sub}" is no directory.`);
      }
      fs.renameSync(content, target);
    } finally {
      fs.rmSync(work, { recursive: true, force: true });
    }
  }
  const next: StoredState = {
    version: commit,
    state,
    fetchedAt: new Date().toISOString(),
    tag,
  };
  writeState(dir, next);
  return next;
}

/**
 * Brings a Git source to its state in `dir`, its storage. Fetches only when
 * the ref points to another commit than the stored state. Throws a
 * `FetchError` with a reason fit for the user; the stored state then stays.
 */
export async function fetchGit(
  source: GitSource,
  dir: string,
  options: GitOptions = {},
): Promise<StoredState> {
  const deadline = Date.now() + (options.timeoutMs ?? FETCH_TIMEOUT_MS);
  const before = storedState(dir);
  const { reference, commit, tag } = await remoteState(source, options, deadline);
  if (before && before.version === commit && before.state === stateName(commit, source.path)) {
    return before;
  }
  return layOut(source, dir, reference, tag, options, deadline);
}

/** The name of the one bundle of a repository: from its path, else from its address. */
function repositoryName(source: GitSource): string {
  const fromPath = source.path?.split("/").at(-1);
  if (fromPath) return fromPath;
  let fromUrl = "";
  try {
    fromUrl = new URL(source.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
  } catch {
    // The address was checked before; an unreadable one keeps the id.
  }
  return fromUrl.replace(/\.git$/i, "") || source.id;
}

function delivered(source: GitSource, options: SourceOptions, stored: StoredState): Delivery {
  const content = path.join(storageOf(source, options), stored.state);
  return {
    bundles: bundlesAt(source, content, stored.state, repositoryName(source)),
    version: stored.version,
    commit: stored.version,
    fetchedAt: stored.fetchedAt,
    states: [stored.state],
  };
}

export const gitReader: SourceReader<GitSource> = {
  root: storageOf,
  bundleName: repositoryName,
  async read(source, options) {
    const stored = await fetchGit(source, storageOf(source, options), {
      token: options.token?.(source) ?? null,
      schemes: options.schemes,
      timeoutMs: options.timeoutMs,
    });
    return delivered(source, options, stored);
  },
  last(source, options) {
    const stored = storedState(storageOf(source, options));
    return stored && delivered(source, options, stored);
  },
};
