import path from "node:path";
import { type Checked, checkReport, checkSources } from "@okfmono/okf-producer/check";
import { parseSourceList } from "@okfmono/okf-sources/source";
import { oneBundleLibrary } from "./one-bundle";

export { type Checked, checkReport };

/**
 * Checks bundles without a running viewer, for `npm run check-bundle`: it
 * finds them at a path as `OKF_BUNDLE` does, a bundle, a directory of
 * bundles or a zip file, and checks them as `@okfmono/okf-producer/check`
 * does. It does not belong into the server.
 */
export async function checkBundles(target: string, now = new Date()): Promise<Checked> {
  const { sources } = parseSourceList(oneBundleLibrary(path.resolve(target)));
  return checkSources(sources, { now });
}
