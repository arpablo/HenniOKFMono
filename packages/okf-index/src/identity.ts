import { openIndex } from "./read.ts";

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
 * Each part carries its kind as prefix. A concept that the OKF Structured
 * Concept Profile gives a valid and unique id is named by it,
 * `id:<key of the id>#<language>` (the language left out when it has none;
 * a URN of the profile holds no `#`), and keeps its records when it moves
 * within its bundle. Every other page is `route:<route>`.
 */
export type PageIdentity = {
  /** The bundle: `dir:<directory>`. */
  bundle: string;
  /** The page in the bundle: `id:<key>#<lang>` or `route:<route>`. */
  page: string;
};

/** The address of a page: the slug of its bundle and its route. */
export type PageAddress = { bundle: string; route: string };

const DIR = "dir:";
const ROUTE = "route:";
const ID = "id:";

/** The identity of a bundle by its slug; null without an index or such a bundle. */
export function bundleIdentity(slug: string): string | null {
  const row = openIndex()?.prepare("SELECT directory FROM bundle WHERE slug = ?").get(slug) as
    { directory: string } | undefined;
  return row ? `${DIR}${row.directory}` : null;
}

/**
 * The identity of a page by its address. The bundle must be in the index.
 * A concept with an id is named by it; any other route is taken as it is,
 * so that a page that left its bundle keeps its identity.
 */
export function pageIdentity(slug: string, route: string): PageIdentity | null {
  const bundle = bundleIdentity(slug);
  if (!bundle) return null;
  const row = openIndex()
    ?.prepare("SELECT scp_key, scp_lang FROM page WHERE bundle = ? AND route = ?")
    .get(slug, route) as { scp_key: string | null; scp_lang: string | null } | undefined;
  if (row?.scp_key) {
    return { bundle, page: `${ID}${row.scp_key}${row.scp_lang ? `#${row.scp_lang}` : ""}` };
  }
  return { bundle, page: `${ROUTE}${route}` };
}

/** Whether the index holds a page at an address. */
export function pageAt(slug: string, route: string): boolean {
  return (
    openIndex()
      ?.prepare("SELECT 1 FROM page WHERE bundle = ? AND route = ?")
      .get(slug, route) !== undefined
  );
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
  const bundle = bundleSlugOf(identity.bundle);
  if (bundle === null) return null;
  if (identity.page.startsWith(ROUTE)) {
    return { bundle, route: identity.page.slice(ROUTE.length) };
  }
  if (!identity.page.startsWith(ID)) return null;
  const [key, lang] = identity.page.slice(ID.length).split("#");
  const row = openIndex()
    ?.prepare(
      "SELECT route FROM page WHERE bundle = ? AND scp_key = ? AND scp_lang IS ? ORDER BY route LIMIT 1",
    )
    .get(bundle, key, lang ?? null) as { route: string } | undefined;
  return row ? { bundle, route: row.route } : null;
}
