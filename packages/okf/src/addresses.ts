/**
 * The addresses of bundles, pages and media. The application looks every
 * address up in the index and never assembles a file path from it; these
 * functions only build addresses from values of the index.
 */

const encodePath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

/** The bundle page. */
export function bundleHref(slug: string): string {
  return `/bundles/${slug}`;
}

/** A page in the reading view; the root page is `/read/<bundle>`. */
export function readHref(slug: string, route: string, fragment?: string | null): string {
  const base = route ? `/read/${slug}/${encodePath(route)}` : `/read/${slug}`;
  return fragment ? `${base}#${encodeURIComponent(fragment)}` : base;
}

/** A file of a bundle. With `version` the browser may keep it without limit. */
export function mediaHref(slug: string, file: string, version?: string): string {
  return `/media/${slug}/${encodePath(file)}${version ? `?v=${version}` : ""}`;
}

/** The segments of an address as they arrive, decoded once; invalid encoding stays as it is. */
export function decodeSegments(segments: string[]): string {
  return segments
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    })
    .join("/");
}
