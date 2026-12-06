/**
 * The addresses of this application. It shows one bundle, so no address
 * names the bundle: the root page of the bundle is `/`, every other page
 * `/read/<route>`, a file of the bundle `/media/<path>`.
 */

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

export function pageAddress(route: string, fragment?: string | null): string {
  const base = route ? `/read/${encodePath(route)}` : "/";
  return fragment ? `${base}#${encodeURIComponent(fragment)}` : base;
}

export function mediaAddress(file: string, version?: string): string {
  return `/media/${encodePath(file)}${version ? `?v=${version}` : ""}`;
}

/** The pages of a tag. */
export function tagAddress(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}`;
}

/** The address of the local graph of a page, as `LocalGraph` loads it. */
export function localGraphAddress(pageId: string): string {
  return `/api/graph?page=${pageId}`;
}
