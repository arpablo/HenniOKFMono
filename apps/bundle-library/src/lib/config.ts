import fs from "node:fs";
import path from "node:path";

/**
 * The configuration of the application, from the environment:
 *
 * - `OKF_LIBRARY`: the path of the library file, a JSON file with the
 *   sources of the bundles and the folders; relative to the working
 *   directory of the server. It is only the seed: on the first start it is
 *   copied to `library.json` in the data directory, and from then on the
 *   application reads and the admin changes that copy. Required while the
 *   copy does not exist.
 * - `OKF_DATA`: the directory of the index and of fetched and unpacked
 *   sources; `.data` in the working directory by default. It belongs to the
 *   application alone.
 * - `OKF_REFRESH_SECONDS`: how often a request looks whether the library
 *   file or a source changed; 60 by default, at least 5.
 *
 * The token of a Git source stands in an environment variable whose name
 * the source gives in `tokenVariable`, starting with `OKF_SOURCE_`.
 */

/** The library in the data directory. */
export const LIBRARY_FILE = "library.json";

export type Config = {
  /** The library in the data directory, absolute: `library.json`. */
  file: string;
  /** The library file of `OKF_LIBRARY`, absolute, that seeds it; null without it. */
  seed: string | null;
  data: string;
  refreshMs: number;
};

/** The default and the least time between two looks at the sources. */
export const REFRESH_SECONDS = { default: 60, least: 5 } as const;

/** `OKF_LIBRARY` is not set; the pages say so. */
export class NotConfigured extends Error {
  constructor() {
    super(
      "OKF_LIBRARY is not set and the data directory holds no library.json: the path of the library file with the sources.",
    );
  }
}

export function readConfig(env: Record<string, string | undefined> = process.env): Config {
  const raw = env.OKF_LIBRARY?.trim();
  const data = dataDirectory(env);
  const file = path.join(data, LIBRARY_FILE);
  if (!raw && !fs.existsSync(/*turbopackIgnore: true*/ file)) throw new NotConfigured();
  const seconds = Number.parseInt(env.OKF_REFRESH_SECONDS ?? "", 10);
  return {
    // The paths come from the environment at run time; the bundler must not trace them.
    file,
    seed: raw ? path.resolve(/*turbopackIgnore: true*/ raw) : null,
    data,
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
