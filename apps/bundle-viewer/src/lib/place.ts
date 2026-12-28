import { bundleLayout } from "./bundle-layout";
import { type Loaded, bundleOf } from "./load";

/**
 * The place an address shows, as far as it can have a layout of its own: a
 * folder, or a bundle with everything in it, also its graph, tags and types,
 * which name it in the query. Every other page has none: the start page, the
 * search and the settings keep the general layout.
 */
export type Place = { kind: "bundle" | "folder"; id: string };

/** The first parts of the addresses whose query names the place. */
const BY_QUERY = ["graph", "tags", "types"];

function decoded(part: string): string | null {
  try {
    return decodeURIComponent(part);
  } catch {
    return null;
  }
}

export function placeOf(address: string): Place | null {
  const [path, query = ""] = address.split("?", 2);
  const [first, second] = path.split("/").slice(1);
  if (first === "bundles" || first === "folders") {
    const id = second ? decoded(second) : null;
    return id ? { kind: first === "bundles" ? "bundle" : "folder", id } : null;
  }
  if (!BY_QUERY.includes(first)) return null;
  const params = new URLSearchParams(query);
  for (const kind of ["bundle", "folder"] as const) {
    const id = params.get(kind);
    if (id) return { kind, id };
  }
  return null;
}

/** Which layouts count: whether one exists, and whether bundles may name theirs. */
export type LayoutRules = { known: (layout: string) => boolean; byBundle: boolean };

/**
 * The layout of a place for a visitor, or null. A bundle has the one it
 * names itself, else that of its folder; one hidden from him gives none.
 */
export function layoutOfPlace(
  loaded: Loaded,
  place: Place | null,
  { known, byBundle }: LayoutRules,
): string | null {
  if (!place || loaded.state !== "ready") return null;
  if (place.kind === "folder") return loaded.tree.layoutOf(place.id, known);
  const bundle = bundleOf(loaded, place.id);
  if (!bundle) return null;
  const own = byBundle ? bundleLayout(bundle.frontMatter) : null;
  return own && known(own) ? own : loaded.tree.layoutOfBundle(bundle.slug, known);
}

/** Whether a folder or a bundle the visitor sees has a layout of its own. */
export function somePlaceHasLayout(loaded: Loaded, { known, byBundle }: LayoutRules): boolean {
  if (loaded.state !== "ready") return false;
  const { folders, bundles } = loaded.library;
  const names = [
    ...folders.map((f) => f.layout),
    ...(byBundle ? bundles.map((b) => bundleLayout(b.frontMatter)) : []),
  ];
  return names.some((l) => !!l && known(l));
}
