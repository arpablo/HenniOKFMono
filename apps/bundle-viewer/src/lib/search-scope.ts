import type { ScopeChoice, ScopeOptions } from "@okfmono/okf-react/search-scope";
import type { FolderTree } from "./folders";
import type { LibraryState } from "./library";

/**
 * Where a search looks, from an address: every `folder` that exists (each
 * with its subfolders) and every `bundle` in the index, in the order they
 * stand, each once. The bundles to search are all of them together, or
 * null for every bundle when none is chosen. What does not exist is named
 * in `unknown`.
 */
export type Scope = ScopeChoice & {
  slugs: ReadonlySet<string> | null;
  unknown: { folders: string[]; bundles: string[] };
};

export function readScope(
  params: { getAll(name: string): string[] },
  tree: FolderTree,
  known: ReadonlySet<string>,
): Scope {
  const all = (name: string) => [
    ...new Set(
      params
        .getAll(name)
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  ];
  const folders = all("folder");
  const bundles = all("bundle");
  const scope: Scope = {
    folders: folders.filter((f) => tree.get(f)),
    bundles: bundles.filter((b) => known.has(b)),
    slugs: null,
    unknown: {
      folders: folders.filter((f) => !tree.get(f)),
      bundles: bundles.filter((b) => !known.has(b)),
    },
  };
  if (scope.folders.length || scope.bundles.length) {
    const slugs = new Set(scope.bundles);
    for (const f of scope.folders) for (const s of tree.deepBundles(f)) slugs.add(s);
    scope.slugs = slugs;
  }
  return scope;
}

/** The folders and bundles a search can look in, for `ScopePicker`. */
export function scopeOptions(library: LibraryState): ScopeOptions {
  return {
    folders: library.folders.map((f) => ({ id: f.id, name: f.name, parent: f.parent })),
    bundles: library.bundles.map((b) => ({ slug: b.slug, title: b.title || b.slug })),
  };
}
