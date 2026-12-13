import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import type { BundleRow } from "@okfmono/okf-index/read";
import type { LibraryState } from "./library";
import { writeWhole } from "./store";

const file = (library: LibraryState) => path.join(library.config.data, "featured.json");

// The source-qualified directory survives slug changes. Keep paths out of the form.
export function featureKey(bundle: BundleRow) {
  return createHash("sha256").update(bundle.directory).digest("hex");
}

export function featuredBundle(library: LibraryState) {
  try {
    const key = JSON.parse(
      fs.readFileSync(/*turbopackIgnore: true*/ file(library), "utf8"),
    )?.key;
    return library.bundles.find((b) => b.state === "ok" && featureKey(b) === key) ?? null;
  } catch {
    return null;
  }
}

export function setFeatured(library: LibraryState, key: string) {
  if (key !== "" && !library.bundles.some((b) => b.state === "ok" && featureKey(b) === key))
    return false;
  writeWhole(file(library), JSON.stringify({ key: key || null }) + "\n");
  return true;
}
