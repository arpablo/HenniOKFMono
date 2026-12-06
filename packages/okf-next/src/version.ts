/**
 * Which build runs: the version of the application, the commit and the
 * time of the build. Commit and time come from the environment of the
 * build or the image; they are no setting of the operator.
 */

export const BUILD_ENV = { commit: "OKF_COMMIT", builtAt: "OKF_BUILT_AT" } as const;

/** The suffix a build script appends to a commit from a working tree with changes. */
export const DIRTY = "+dirty";

export type BuildInfo = {
  version: string;
  /** The commit, without the suffix `+dirty`, or null. */
  commit: string | null;
  /** Whether the build comes from a working tree with uncommitted changes. */
  dirty: boolean;
  /** The time of the build, ISO, or null. */
  builtAt: string | null;
};

const COMMIT = /^[0-9a-f]{7,40}$/;

export function buildInfo(
  version: string,
  env: Record<string, string | undefined> = process.env,
): BuildInfo {
  const raw = (env[BUILD_ENV.commit] ?? "").trim();
  const dirty = raw.endsWith(DIRTY);
  const commit = dirty ? raw.slice(0, -DIRTY.length) : raw;
  const time = (env[BUILD_ENV.builtAt] ?? "").trim();
  return {
    version,
    // Only what can be a commit; anything else counts as not set.
    commit: COMMIT.test(commit) ? commit : null,
    dirty: COMMIT.test(commit) && dirty,
    builtAt: time && !Number.isNaN(Date.parse(time)) ? new Date(time).toISOString() : null,
  };
}
