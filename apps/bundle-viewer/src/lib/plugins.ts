import { slugify } from "@okfmono/okf/slug";
import type { BundleRow } from "@okfmono/okf-index/read";
import type { MarketplaceInfo } from "@okfmono/okf-plugins/export";
import { NAME_LENGTH } from "@okfmono/okf-plugins/plugins";
import { extensionActive } from "./extensions";
import type { LibraryState } from "./library";
import { loadLibrary } from "./load";

/**
 * The marketplace of this instance: the plugins made from the skills of
 * every bundle of the library. It is named after the title of the library,
 * so that two instances with their own titles stand side by side in the
 * configuration of an agent.
 */

/** The name and the title while the library has no title of its own. */
export const MARKETPLACE_NAME = "okf-viewer";
export const MARKETPLACE_TITLE = "OKF Viewer";

export function marketplaceOf(library: Pick<LibraryState, "title">): MarketplaceInfo {
  const title = library.title?.trim() || MARKETPLACE_TITLE;
  return {
    name: slugify(title, NAME_LENGTH) || MARKETPLACE_NAME,
    title,
    owner: title,
    description: `Plugins made from the skills of the OKF bundles of ${title}.`,
  };
}

/**
 * What the route of the plugins needs; null while no library is configured
 * and while the extension `skills` is off.
 */
export async function loadPlugins(): Promise<{
  bundles: readonly BundleRow[];
  marketplace: MarketplaceInfo;
  incomplete: boolean;
} | null> {
  if (!extensionActive("skills")) return null;
  const loaded = await loadLibrary();
  if (loaded.state !== "ready") return null;
  const { library } = loaded;
  return {
    bundles: library.bundles,
    marketplace: marketplaceOf(library),
    incomplete:
      library.errors.length > 0 ||
      !!library.run?.failure ||
      library.results.some((r) => r.error !== null || r.version === null),
  };
}
