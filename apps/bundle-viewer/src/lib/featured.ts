import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { type MapRow, mapByRoute } from "@okfmono/okf-index/maps";
import type { BundleRow } from "@okfmono/okf-index/read";
import type { LibraryState } from "./library";
import { writeWhole } from "./store";

/** What stands in focus on the start page: a bundle, or one of its maps. */
export type Featured = { bundle: BundleRow; map: MapRow | null };

const file = (library: LibraryState) => path.join(library.config.data, "featured.json");

/**
 * The key of a bundle or of one of its maps in a form: the hash of the
 * directory, for a map with its route behind a slash. The source-qualified
 * directory survives slug changes. Keep paths out of the form.
 */
export function featureKey(bundle: BundleRow, map: MapRow | null = null) {
  const key = createHash("sha256").update(bundle.directory).digest("hex");
  return map ? `${key}/${map.route}` : key;
}

/** The bundle or map a key names; null when the library no longer holds it. */
function find(library: LibraryState, key: string): Featured | null {
  const slash = key.indexOf("/");
  const hash = slash === -1 ? key : key.slice(0, slash);
  const bundle = library.bundles.find((b) => b.state === "ok" && featureKey(b) === hash);
  if (!bundle) return null;
  if (slash === -1) return { bundle, map: null };
  const map = mapByRoute(bundle.slug, key.slice(slash + 1));
  return map && { bundle, map };
}

/**
 * What is in focus, or null. A map that is gone, or whose extension is
 * switched off, is not replaced by its bundle: the standard head returns.
 */
export function readFeatured(library: LibraryState): Featured | null {
  try {
    const key = JSON.parse(
      fs.readFileSync(/*turbopackIgnore: true*/ file(library), "utf8"),
    )?.key;
    return typeof key === "string" ? find(library, key) : null;
  } catch {
    return null;
  }
}

/** Puts the bundle or map of a key in focus, or nothing with an empty key. */
export function setFeatured(library: LibraryState, key: string) {
  if (key !== "" && !find(library, key)) return false;
  writeWhole(file(library), JSON.stringify({ key: key || null }) + "\n");
  return true;
}
