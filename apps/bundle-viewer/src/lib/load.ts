import { bundleVisible, getBundle } from "@okfmono/okf-index/read";
import { establishAudience } from "@okfmono/okf-next/bundle-visibility";
import type { BundleRow } from "@okfmono/okf-index/read";
import { NotConfigured } from "./config";
import { FolderTree } from "./folders";
import { type LibraryState, currentLibrary } from "./library";

/** What a page gets: the library with its folders, or why there is none. */
export type Loaded =
  { state: "ready"; library: LibraryState; tree: FolderTree } | { state: "not-configured" };

/**
 * The library as the visitor of the request sees it: a page finds its
 * account here, and the bundles the admin hid from it are left out of the
 * library, its sources, its folders and the index
 * (`@okfmono/okf-next/bundle-visibility`).
 */
export async function loadLibrary(locale = "en"): Promise<Loaded> {
  try {
    await establishAudience();
    const whole = await currentLibrary();
    const bundles = whole.bundles.filter((b) => bundleVisible(b.slug));
    const visible = new Set(bundles.map((b) => b.directory));
    const results = whole.results.map((r) => ({
      ...r,
      bundles: r.bundles.filter((b) => visible.has(b.directory)),
    }));
    const library = { ...whole, bundles, results };
    const tree = new FolderTree(
      library.folders,
      new Set(library.bundles.map((b) => b.slug)),
      new Intl.Collator(locale),
    );
    return { state: "ready", library, tree };
  } catch (error) {
    if (error instanceof NotConfigured) return { state: "not-configured" };
    throw error;
  }
}

/** A bundle of the library by its slug, or null. */
export function bundleOf(loaded: Loaded, slug: string): BundleRow | null {
  if (loaded.state !== "ready") return null;
  return loaded.library.bundles.some((b) => b.slug === slug) ? getBundle(slug) : null;
}

/**
 * The one bundle the start page opens directly: when the library holds
 * exactly one bundle and no folder. Otherwise null, and the tiles show.
 */
export function onlyBundle(loaded: Loaded): string | null {
  if (loaded.state !== "ready") return null;
  const { bundles, folders } = loaded.library;
  return bundles.length === 1 && folders.length === 0 ? bundles[0].slug : null;
}
