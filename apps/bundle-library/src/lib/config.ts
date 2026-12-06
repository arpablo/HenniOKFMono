import path from "node:path";

/**
 * The configuration of the application, from the environment:
 *
 * - `OKF_LIBRARY`: the path of the library file, a JSON file with the
 *   sources of the bundles and the folders; relative to the working
 *   directory of the server. Required.
 * - `OKF_DATA`: the directory of the index and of fetched and unpacked
 *   sources; `.data` in the working directory by default. It belongs to the
 *   application alone.
 * - `OKF_REFRESH_SECONDS`: how often a request looks whether the library
 *   file or a source changed; 60 by default, at least 5.
 *
 * The token of a Git source stands in an environment variable whose name
 * the source gives in `tokenVariable`, starting with `OKF_SOURCE_`.
 */

export type Config = {
  /** The library file, absolute. */
  file: string;
  data: string;
  refreshMs: number;
};

/** The default and the least time between two looks at the sources. */
export const REFRESH_SECONDS = { default: 60, least: 5 } as const;

/** `OKF_LIBRARY` is not set; the pages say so. */
export class NotConfigured extends Error {
  constructor() {
    super("OKF_LIBRARY is not set: the path of the library file with the sources.");
  }
}

export function readConfig(env: Record<string, string | undefined> = process.env): Config {
  const raw = env.OKF_LIBRARY?.trim();
  if (!raw) throw new NotConfigured();
  const seconds = Number.parseInt(env.OKF_REFRESH_SECONDS ?? "", 10);
  return {
    // The paths come from the environment at run time; the bundler must not trace them.
    file: path.resolve(/*turbopackIgnore: true*/ raw),
    data: dataDirectory(env),
    refreshMs:
      1000 *
      (Number.isFinite(seconds)
        ? Math.max(REFRESH_SECONDS.least, seconds)
        : REFRESH_SECONDS.default),
  };
}

/** The data directory (`OKF_DATA`), also without a library: the accounts live there too. */
export function dataDirectory(env: Record<string, string | undefined> = process.env): string {
  return path.resolve(/*turbopackIgnore: true*/ env.OKF_DATA?.trim() || ".data");
}
