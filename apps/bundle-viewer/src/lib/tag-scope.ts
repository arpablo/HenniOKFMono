import type { TagFilter } from "@okfmono/okf-index/tag-model";
import type { Folder } from "./folders";
import { type Loaded, bundleOf } from "./load";
import type { BundleRow } from "@okfmono/okf-index/read";

type Raw = Record<string, string | string[] | undefined>;

/** What a tag page covers: one bundle, the bundles of a folder and its subfolders, or all. */
export type TagScope = {
  bundle: BundleRow | null;
  folder: Folder | null;
  filter: TagFilter;
  /** The query that keeps the scope in a link, with its leading `?`, or "". */
  query: string;
};

export function tagScope(loaded: Loaded & { state: "ready" }, raw: Raw): TagScope {
  const one = (name: string) => {
    const v = raw[name];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };
  const bundle = bundleOf(loaded, one("bundle"));
  if (bundle) {
    return {
      bundle,
      folder: null,
      filter: { bundle: bundle.slug },
      query: `?bundle=${encodeURIComponent(bundle.slug)}`,
    };
  }
  const folder = loaded.tree.get(one("folder"));
  if (folder) {
    return {
      bundle: null,
      folder,
      filter: { bundles: loaded.tree.deepBundles(folder.id) },
      query: `?folder=${encodeURIComponent(folder.id)}`,
    };
  }
  return { bundle: null, folder: null, filter: {}, query: "" };
}
