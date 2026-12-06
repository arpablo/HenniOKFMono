/**
 * The addresses of this application. A bundle lives under
 * `/bundles/<slug>`: its root page there, every other page under
 * `/bundles/<slug>/read/<route>`, its graph under `/bundles/<slug>/graph`;
 * its files under `/media/<slug>/<path>`. A folder is `/folders/<id>`.
 */

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

export function bundleAddress(slug: string): string {
  return `/bundles/${encodeURIComponent(slug)}`;
}

export function pageAddress(slug: string, route: string, fragment?: string | null): string {
  const base = route ? `${bundleAddress(slug)}/read/${encodePath(route)}` : bundleAddress(slug);
  return fragment ? `${base}#${encodeURIComponent(fragment)}` : base;
}

export function graphAddress(slug: string): string {
  return `${bundleAddress(slug)}/graph`;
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

/** The photos of a folder and a bundle without a cover image of their own. */
export const FOLDER_PHOTO = "/illustrations/folder.webp";
export const BUNDLE_PHOTO = "/illustrations/bundle.webp";
