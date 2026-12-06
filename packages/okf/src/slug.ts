/**
 * The slug rule: lowercase,
 * diacritics removed, `ß` as `ss`, every other character a hyphen, at most 80
 * characters. Slugs of bundles come from the name of their directory, the
 * identifiers of Git sources follow the same pattern.
 */

/** A valid slug: lowercase letters and digits, joined by single hyphens. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const SLUG_LENGTH = 80;

export function slugify(text: string, atMost = SLUG_LENGTH): string {
  const plain = text
    .replace(/ß/g, "ss")
    .replace(/ẞ/g, "SS")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "");
  const slug = plain
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  return atMost ? slug.slice(0, atMost).replace(/^-+|-+$/g, "") : slug;
}

export function isSlug(value: string, atMost = SLUG_LENGTH + 41): boolean {
  return value.length <= atMost && SLUG.test(value);
}
