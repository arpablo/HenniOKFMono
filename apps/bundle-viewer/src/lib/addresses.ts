/**
 * The addresses of this application. A bundle lives under
 * `/bundles/<slug>`: its start page there, its root page under
 * `/bundles/<slug>/read`, every other page under
 * `/bundles/<slug>/read/<route>`, its findings under
 * `/bundles/<slug>/findings`, its graph under `/graph?bundle=<slug>`;
 * its files under `/media/<slug>/<path>`. A folder is `/folders/<id>`.
 */

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

export function bundleAddress(slug: string): string {
  return `/bundles/${encodeURIComponent(slug)}`;
}

export function pageAddress(slug: string, route: string, fragment?: string | null): string {
  const read = `${bundleAddress(slug)}/read`;
  const base = route ? `${read}/${encodePath(route)}` : read;
  return fragment ? `${base}#${encodeURIComponent(fragment)}` : base;
}

/**
 * The findings of a bundle, with a filter by severity and code, and the
 * section of one file as the fragment (`null` is the whole bundle).
 */
export function findingsAddress(
  slug: string,
  filter: { severity?: string | null; code?: string | null } = {},
  section?: string,
): string {
  const query = new URLSearchParams();
  if (filter.severity) query.set("severity", filter.severity);
  if (filter.code) query.set("code", filter.code);
  const q = query.size > 0 ? `?${query}` : "";
  return `${bundleAddress(slug)}/findings${q}${section ? `#${encodeURIComponent(section)}` : ""}`;
}

/** The hazards of a bundle: its concepts of the type `OKF-Hazard`. */
export function hazardsAddress(slug: string): string {
  return `${bundleAddress(slug)}/hazards`;
}

/**
 * A concept by its id (OKF Structured Concept Profile): leads to its best
 * place, or with `all` lists every page that carries the id.
 */
export function conceptAddress(id: string, all = false): string {
  return `/concept/${encodeURIComponent(id)}${all ? "?all=1" : ""}`;
}

/** The route of the map chosen as the contents of a reading page (`?map=<route>`), or null. */
export function mapParam(query: Record<string, string | string[] | undefined>): string | null {
  const v = query.map;
  const one = Array.isArray(v) ? v[0] : v;
  return one && one.length < 1024 ? one : null;
}

/** The query of an address that chooses a map as the contents. */
export function mapQuery(route: string): string {
  return `?map=${encodeURIComponent(route)}`;
}

/** The graphs a page shows in place of its text: its own or the one of its bundle. */
export type PageGraph = "page" | "bundle";

/** The graph chosen in the address of a page (`?graph=page` or `?graph=bundle`), or null. */
export function pageGraphParam(
  query: Record<string, string | string[] | undefined>,
): PageGraph | null {
  const one = Array.isArray(query.graph) ? query.graph[0] : query.graph;
  return one === "page" || one === "bundle" ? one : null;
}

/** A page with a graph in place of its text; the contents stay, along `map` if one is chosen. */
export function pageGraphAddress(
  slug: string,
  route: string,
  graph: PageGraph,
  map?: string | null,
): string {
  return `${pageAddress(slug, route)}${map ? `${mapQuery(map)}&` : "?"}graph=${graph}`;
}

export function graphAddress(slug: string): string {
  return `/graph?bundle=${encodeURIComponent(slug)}`;
}

/** The tag cloud, of every bundle or of one. */
export function tagsAddress(slug?: string | null): string {
  return slug ? `/tags?bundle=${encodeURIComponent(slug)}` : "/tags";
}

/** The types of the concepts of every bundle or of one. */
export function typesAddress(slug?: string | null): string {
  return slug ? `/types?bundle=${encodeURIComponent(slug)}` : "/types";
}

/** The pages of a tag, in every bundle or in one. */
export function tagAddress(tag: string, slug?: string | null): string {
  const base = `/tags/${encodeURIComponent(tag)}`;
  return slug ? `${base}?bundle=${encodeURIComponent(slug)}` : base;
}

/** The concepts of a type, in one bundle or in every bundle. */
export function typeAddress(type: string, slug?: string | null): string {
  const base = `/types/${encodeURIComponent(type)}`;
  return slug ? `${base}?bundle=${encodeURIComponent(slug)}` : base;
}

/** The plugins made from the skills of every bundle or of one. */
export function pluginsAddress(slug?: string | null): string {
  return slug ? `/plugins?bundle=${encodeURIComponent(slug)}` : "/plugins";
}

export function mediaAddress(slug: string, file: string, version?: string): string {
  return `/media/${encodeURIComponent(slug)}/${encodePath(file)}${version ? `?v=${version}` : ""}`;
}

/** The address of the local graph of a page, as `LocalGraph` loads it. */
export function localGraphAddress(slug: string, pageId: string): string {
  return `/api/graph?bundle=${encodeURIComponent(slug)}&page=${pageId}`;
}

export function folderAddress(id: string): string {
  return `/folders/${encodeURIComponent(id)}`;
}

export function folderImageAddress(id: string, version: string): string {
  return `/folder-image/${encodeURIComponent(id)}?v=${version}`;
}

/** The settings of the instance: the pages of the admin as tiles. */
export const SETTINGS_PATH = "/settings";

/** The settings of the sources, for the admin. */
export const SOURCES_PATH = "/settings/sources";

/** The settings of the folders, for the admin. */
export const FOLDERS_PATH = "/settings/folders";

/** What the viewer allows guests and which extensions are on, for the admin. */
export const VIEWER_PATH = "/settings/viewer";

/** The shared vocabulary of types and tags and what it lacks, for the admin. */
export const VOCABULARY_PATH = "/settings/vocabulary";

/** The rules for all bundles and every rule that counts, for the admin. */
export const RULES_PATH = "/settings/rules";

/** How a map is laid out for a PDF, for the admin. */
export const PRINT_LAYOUT_PATH = "/settings/print";

/** Which bundles guests and signed-in accounts see, for the admin. */
export const VISIBILITY_PATH = "/settings/visibility";

/** The settings of one folder. */
export function folderSettingsAddress(id: string): string {
  return `${FOLDERS_PATH}/${encodeURIComponent(id)}`;
}

/** A view of a map or an index; the root `index.md` has the empty route. */
function viewAddress(view: "reader" | "ebook" | "print", slug: string, route: string): string {
  return `${bundleAddress(slug)}/${view}${route ? `/${encodePath(route)}` : ""}`;
}

/** A map or an index with its concepts as one text to open and close, or with `anchor` one place in it. */
export function readerAddress(slug: string, map: string, anchor?: string | null): string {
  const base = viewAddress("reader", slug, map);
  return anchor ? `${base}#${encodeURIComponent(anchor)}` : base;
}

/** A map or an index as an e-book to download. */
export function ebookAddress(slug: string, map: string): string {
  return viewAddress("ebook", slug, map);
}

/** A map or an index laid out in pages, to print or to save as a PDF. */
export function printAddress(slug: string, map: string): string {
  return viewAddress("print", slug, map);
}
