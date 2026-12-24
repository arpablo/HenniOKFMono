/**
 * Which build runs: its release, the commit and the time of the build. All
 * three come from the environment of the build or the image; they are no
 * setting of the operator.
 */

export const BUILD_ENV = {
  version: "OKF_VERSION",
  commit: "OKF_COMMIT",
  builtAt: "OKF_BUILT_AT",
} as const;

/** The suffix a build script appends to a commit from a working tree with changes. */
export const DIRTY = "+dirty";

export type BuildInfo = {
  /** The newest release the build contains, such as `0.2.0`, or null. */
  version: string | null;
  /** How many commits the build is ahead of that release. */
  commitsSince: number;
  /** The commit, without the suffix `+dirty`, or null. */
  commit: string | null;
  /** Whether the build comes from a working tree with uncommitted changes. */
  dirty: boolean;
  /** The time of the build, ISO, or null. */
  builtAt: string | null;
};

const COMMIT = /^[0-9a-f]{7,40}$/;
const VERSION = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
/** What `git describe` appends behind a tag: the commits since and the commit. */
const SINCE = /-(\d+)-g[0-9a-f]+$/;

/**
 * Reads the build from its environment. The version is a release, `0.2.0`,
 * or what `git describe --tags` says of a later commit, `v0.2.0-5-g1c75490`.
 */
export function buildInfo(env: Record<string, string | undefined> = process.env): BuildInfo {
  const described = (env[BUILD_ENV.version] ?? "").trim().replace(/^v/, "");
  const since = SINCE.exec(described);
  const version = since ? described.slice(0, since.index) : described;
  const known = VERSION.test(version);
  const raw = (env[BUILD_ENV.commit] ?? "").trim();
  const dirty = raw.endsWith(DIRTY);
  const commit = dirty ? raw.slice(0, -DIRTY.length) : raw;
  const time = (env[BUILD_ENV.builtAt] ?? "").trim();
  return {
    version: known ? version : null,
    commitsSince: known && since ? Number(since[1]) : 0,
    // Only what can be a commit; anything else counts as not set.
    commit: COMMIT.test(commit) ? commit : null,
    dirty: COMMIT.test(commit) && dirty,
    builtAt: time && !Number.isNaN(Date.parse(time)) ? new Date(time).toISOString() : null,
  };
}
