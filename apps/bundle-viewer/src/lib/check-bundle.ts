import path from "node:path";
import {
  type Checked,
  SharedRulesError,
  checkReport,
  checkSources,
} from "@okfmono/okf-producer/check";
import { parseSourceList } from "@okfmono/okf-sources/source";
import { oneBundleLibrary } from "./one-bundle";

export { type Checked, SharedRulesError, checkReport };

/**
 * Checks bundles without a running viewer, for `npm run check-bundle`: it
 * finds them at a path as `OKF_BUNDLE` does, a bundle, a directory of
 * bundles or a zip file, and checks them as `@okfmono/okf-producer/check`
 * does. The rules of the bundle at `rules` count for all of them. It does not
 * belong into the server.
 */
export async function checkBundles(
  target: string,
  now = new Date(),
  rules?: string,
): Promise<Checked> {
  const sourcesAt = (at: string) => parseSourceList(oneBundleLibrary(path.resolve(at))).sources;
  return checkSources(sourcesAt(target), {
    now,
    ...(rules === undefined ? {} : { rules: { ...sourcesAt(rules)[0], id: "shared-rules" } }),
  });
}
