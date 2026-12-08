import { openIndex } from "./read";

/**
 * The lasting identity of a page, apart from its address. The address of a
 * page is the slug of its bundle and its route; the slug can change when
 * two bundles of the same name exchange their places in the list of
 * sources. The identity does not: a bundle is named by its source and its
 * name there (`directory` of the index, `dir:<source id>/<name>`), a page by
 * its route in the bundle (`route:<route>`). Records that an application
 * keeps about pages, such as comments and ratings, hang on the identity and
 * find the address anew through the index. Nothing is written into a
 * bundle.
 *
 * Each part carries its kind as prefix, so that further kinds can follow:
 * a page that a profile gives an id of its own can be named `id:<id>`,
 * and then keeps its records when it moves within its bundle.
 */
export type PageIdentity = {
  /** The bundle: `dir:<directory>`. */
  bundle: string;
  /** The page in the bundle: `route:<route>`. */
  page: string;
};

/** The address of a page: the slug of its bundle and its route. */
export type PageAddress = { bundle: string; route: string };

const DIR = "dir:";
const ROUTE = "route:";

/** The identity of a bundle by its slug; null without an index or such a bundle. */
export function bundleIdentity(slug: string): string | null {
  const row = openIndex()?.prepare("SELECT directory FROM bundle WHERE slug = ?").get(slug) as
    { directory: string } | undefined;
  return row ? `${DIR}${row.directory}` : null;
}

/**
 * The identity of a page by its address. The bundle must be in the index;
 * the route is taken as it is, so that a page that left its bundle keeps
 * its identity.
 */
export function pageIdentity(slug: string, route: string): PageIdentity | null {
  const bundle = bundleIdentity(slug);
  return bundle ? { bundle, page: `${ROUTE}${route}` } : null;
}

/** The slug of a bundle by its identity; null when it is not in the index. */
export function bundleSlugOf(identity: string): string | null {
  if (!identity.startsWith(DIR)) return null;
  const row = openIndex()
    ?.prepare("SELECT slug FROM bundle WHERE directory = ?")
    .get(identity.slice(DIR.length)) as { slug: string } | undefined;
  return row?.slug ?? null;
}

/**
 * The address of a page by its identity: the slug its bundle has now and
 * its route; null when the bundle is not in the index or the identity is of
 * a kind this index does not know.
 */
export function pageAddressOf(identity: PageIdentity): PageAddress | null {
  if (!identity.page.startsWith(ROUTE)) return null;
  const bundle = bundleSlugOf(identity.bundle);
  return bundle === null ? null : { bundle, route: identity.page.slice(ROUTE.length) };
}
