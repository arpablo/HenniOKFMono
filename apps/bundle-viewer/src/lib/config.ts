import path from "node:path";

/**
 * The configuration of the application, from the environment:
 *
 * - `OKF_BUNDLE`: the path of the one bundle, a directory or a zip file;
 *   relative to the working directory of the server. Required.
 * - `OKF_DATA`: the directory of the index and of the unpacked zip file;
 *   `.data` in the working directory by default. It belongs to the
 *   application alone.
 */

export type Config = {
  /** The bundle as configured, absolute. */
  bundle: string;
  /** A directory or a zip file, by the ending of the path. */
  kind: "directory" | "zip";
  data: string;
};

/** `OKF_BUNDLE` is not set; the pages say so. */
export class NotConfigured extends Error {
  constructor() {
    super("OKF_BUNDLE is not set: the path of the bundle this application shows.");
  }
}

export function readConfig(env: Record<string, string | undefined> = process.env): Config {
  const raw = env.OKF_BUNDLE?.trim();
  if (!raw) throw new NotConfigured();
  // The paths come from the environment at run time; the bundler must not trace them.
  const bundle = path.resolve(/*turbopackIgnore: true*/ raw);
  return {
    bundle,
    kind: /\.zip$/i.test(bundle) ? "zip" : "directory",
    data: dataDirectory(env),
  };
}

/** The data directory (`OKF_DATA`), also without a bundle: the accounts live there too. */
export function dataDirectory(env: Record<string, string | undefined> = process.env): string {
  return path.resolve(/*turbopackIgnore: true*/ env.OKF_DATA?.trim() || ".data");
}
