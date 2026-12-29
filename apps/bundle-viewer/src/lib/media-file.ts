import { realFile } from "@okfmono/okf/bundle";
import { type MediaRow, bundleRoot, getMedia } from "@okfmono/okf-index/read";
import { type Loaded, bundleOf } from "./load";

/**
 * A file of a bundle the visitor may see, with where it lies: only what the
 * index lists as media with a known type. Null for everything else: an
 * unknown bundle, a page, a dot path, a path that leaves the bundle, a file
 * of another type, and one that is gone since the index was built.
 */
export function mediaFile(
  loaded: Loaded,
  slug: string,
  file: string,
): { entry: MediaRow & { type: string }; real: string } | null {
  const bundle = bundleOf(loaded, slug);
  if (!bundle || file.split("/").some((s) => s === "" || s.startsWith("."))) return null;
  const entry = getMedia(bundle.slug, file);
  if (!entry?.type) return null;
  const real = realFile(bundleRoot(bundle), entry.path);
  return real ? { entry: { ...entry, type: entry.type }, real } : null;
}
