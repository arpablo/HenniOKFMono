import { bundleVisible, getBundle } from "@okfmono/okf-index/read";
import { headers } from "next/headers";
import { establishAudience, leaveOut } from "@okfmono/okf-next/bundle-visibility";
import type { BundleRow } from "@okfmono/okf-index/read";
import { NotConfigured } from "./config";
import { FolderTree } from "./folders";
import { type LibraryState, currentLibrary } from "./library";
import { RULES_PATH } from "./addresses";
import { ADDRESS_HEADER } from "./place-header";
import { isRulesBundle } from "./desktop-rules";

/** What a page gets: the library with its folders, or why there is none. */
export type Loaded =
  { state: "ready"; library: LibraryState; tree: FolderTree } | { state: "not-configured" };

/**
 * The library as the visitor of the request sees it: a page finds its
 * account here, and the bundles the admin hid from it are left out of the
 * library, its sources, its folders and the index
 * (`@okfmono/okf-next/bundle-visibility`).
 *
 * The desktop application shows one bundle. The one it loaded for its rules
 * is left out too, except where the address asks for it: on its own pages, to
 * which a finding leads, and on the page of the rules. `address` is that of a
 * route the proxy does not pass.
 */
export async function loadLibrary(locale = "en", address?: string): Promise<Loaded> {
  try {
    await establishAudience();
    const whole = await currentLibrary();
    const rules = whole.config.rules ? whole.bundles.find(isRulesBundle) : undefined;
    if (rules) {
      const at = address ?? (await addressOfRequest());
      if (at !== null && !asksFor(at, rules.slug)) leaveOut(rules.directory);
    }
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

/** The address of the page at hand, as `proxy.ts` hands it on; null outside of one. */
async function addressOfRequest(): Promise<string | null> {
  try {
    return (await headers()).get(ADDRESS_HEADER);
  } catch {
    return null;
  }
}

/** Whether an address is about the bundle with the rules. */
export function asksFor(address: string, slug: string): boolean {
  const { pathname, searchParams } = new URL(address, "http://app");
  if (pathname === RULES_PATH) return true;
  const [, first, second] = pathname.split("/");
  if (first === "bundles" || first === "media") return second === encodeURIComponent(slug);
  return searchParams.get("bundle") === slug;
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
