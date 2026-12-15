import type Database from "better-sqlite3";

/**
 * Where comments and ratings hang: on the lasting identity of a page, not on
 * its address. The address (the slug of the bundle and the route) is what a
 * reader sees and what the routes take; the identity is what is stored. An
 * application hands over a `PlaceResolver` that turns the one into the other
 * through its index (`@okfmono/okf-next` does so with `identity` of
 * `@okfmono/okf-index`): a bundle is then `dir:<source id>/<name>`, which
 * does not change when two bundles of the same name exchange their places
 * in the list of sources. Without a resolver, and for records written
 * before there was one, the identity is the address itself
 * (`slug:<slug>`); `adoptPlaces()` turns such records into lasting ones
 * where the index knows their bundle.
 *
 * The page is `route:<route>`, or `id:<id>` for a concept with an id of
 * the OKF Structured Concept Profile. The resolver decides it; a record
 * whose page gets another kind of identity is adopted anew. A record on an
 * id the resolver no longer finds (the language was added, the id changed
 * or left) is found again by the address beside it, which is kept up to
 * date while the id leads to its page.
 */

export type PlaceIdentity = { bundle: string; page: string };
export type PlaceAddress = { bundle: string; route: string };

export type PlaceResolver = {
  /** The lasting identity of a page by its address; null when the index does not know its bundle. */
  identify: (bundle: string, route: string) => PlaceIdentity | null;
  /** The lasting identity of a bundle by its slug; null when the index does not know it. */
  identifyBundle: (bundle: string) => string | null;
  /** The address of a lasting identity now; null when the index does not know it. */
  locate: (identity: PlaceIdentity) => PlaceAddress | null;
  /**
   * Whether there is a page at an address now. Without it, a record whose
   * identity is no longer found stays as it is.
   */
  exists?: (bundle: string, route: string) => boolean;
  /**
   * The bundles the reader at hand may not see, by slug and source-qualified
   * directory. Their records stay stored and are left out of every list and
   * lookup. Without it every record is seen.
   */
  hidden?: () => readonly { slug: string; directory: string }[];
};

const SLUG = "slug:";
/** The lasting identity of a bundle, as `@okfmono/okf-index/identity` gives it. */
const DIR = "dir:";
const ROUTE = "route:";
const ID = "id:";

const KEY = Symbol.for("okfmono.comments.places");
const slot = globalThis as unknown as Record<symbol, PlaceResolver | null | undefined>;

/** Sets the resolver of the application; null forgets it. */
export function configurePlaces(resolver: PlaceResolver | null): void {
  slot[KEY] = resolver;
}

const resolver = () => slot[KEY] ?? null;

/** The identity that is the address itself, as records before a resolver have it. */
export function addressIdentity(bundle: string, route: string): PlaceIdentity {
  return { bundle: `${SLUG}${bundle}`, page: `${ROUTE}${route}` };
}

/** Whether an identity is the address itself, not a lasting one. */
export function isAddressIdentity(identity: PlaceIdentity): boolean {
  return identity.bundle.startsWith(SLUG);
}

/** The identity to store for a page: the lasting one where the resolver knows it. */
export function identityOf(bundle: string, route: string): PlaceIdentity {
  return resolver()?.identify(bundle, route) ?? addressIdentity(bundle, route);
}

/**
 * The identities under which the records of a page may stand: the lasting
 * one and, for records not yet adopted, the address itself.
 */
export function identitiesOf(bundle: string, route: string): PlaceIdentity[] {
  const lasting = resolver()?.identify(bundle, route) ?? null;
  const own = addressIdentity(bundle, route);
  return lasting && lasting.bundle !== own.bundle ? [lasting, own] : [own];
}

/** The identities under which the records of a bundle may stand. */
export function bundleIdentitiesOf(bundle: string): string[] {
  const lasting = resolver()?.identifyBundle(bundle) ?? null;
  const own = `${SLUG}${bundle}`;
  return lasting && lasting !== own ? [lasting, own] : [own];
}

/**
 * The address of a record now: through the resolver for a lasting identity,
 * else the address it was written at (`stored`).
 */
export function addressOf(identity: PlaceIdentity, stored: PlaceAddress): PlaceAddress {
  if (isAddressIdentity(identity)) return stored;
  return resolver()?.locate(identity) ?? stored;
}

/**
 * A condition on the column `bundle_ref` that leaves out the records of the
 * bundles the reader may not see (`PlaceResolver.hidden`), under their
 * lasting identity and their address; null when nothing is hidden.
 */
export function visibleCondition(): { sql: string; values: string[] } | null {
  const hidden = resolver()?.hidden?.() ?? [];
  if (hidden.length === 0) return null;
  const refs = hidden.flatMap((b) => [`${DIR}${b.directory}`, `${SLUG}${b.slug}`]);
  // A JSON array keeps the number of parameters at one, however many bundles.
  return {
    sql: "bundle_ref NOT IN (SELECT value FROM json_each(?))",
    values: [JSON.stringify(refs)],
  };
}

/** Whether the reader may see a record by the identity of its bundle. */
export function visibleRef(bundleRef: string): boolean {
  const hidden = resolver()?.hidden?.() ?? [];
  return !hidden.some(
    (b) => bundleRef === `${DIR}${b.directory}` || bundleRef === `${SLUG}${b.slug}`,
  );
}

/** A condition on the columns `bundle_ref` and `page_ref` for any of the identities. */
export function placeCondition(identities: PlaceIdentity[]): { sql: string; values: string[] } {
  return {
    sql: `(${identities.map(() => "(bundle_ref = ? AND page_ref = ?)").join(" OR ")})`,
    values: identities.flatMap((i) => [i.bundle, i.page]),
  };
}

/**
 * Gives a table of records the columns of the identity, where it lacks
 * them: every record then has the identity of its address.
 */
export function addPlaceColumns(d: Database.Database, table: string): void {
  const columns = d.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (columns.some((c) => c.name === "bundle_ref")) return;
  d.transaction(() => {
    d.exec(`
      ALTER TABLE ${table} ADD COLUMN bundle_ref TEXT NOT NULL DEFAULT '';
      ALTER TABLE ${table} ADD COLUMN page_ref TEXT NOT NULL DEFAULT '';
      UPDATE ${table} SET bundle_ref = '${SLUG}' || bundle, page_ref = '${ROUTE}' || route;
    `);
  })();
}

/**
 * The records of a table whose identity is not the one the resolver gives
 * their page now: those still on their address, those on a route of a
 * page that has an id by now, and those on an id the resolver no longer
 * finds while a page still stands at the address they were last seen at.
 * Each comes with its identity now; those the resolver does not know are
 * left out. Along the way, the address beside a record on an id is set to
 * where its page is now, so that it is the last one known when the id is
 * lost. Each place is asked once, however many records hang on it.
 */
export function adoptable(
  d: Database.Database,
  table: string,
  key: string,
): { key: unknown; identity: PlaceIdentity }[] {
  const r = resolver();
  if (!r) return [];
  const rows = d
    .prepare(`SELECT ${key} AS key, bundle, route, bundle_ref, page_ref FROM ${table}`)
    .all() as {
    key: unknown;
    bundle: string;
    route: string;
    bundle_ref: string;
    page_ref: string;
  }[];
  type Now = { identity: PlaceIdentity | null; moved: PlaceAddress | null };
  const places = new Map<string, Now>();
  const now = (row: (typeof rows)[number]): Now => {
    const stored = { bundle: row.bundle_ref, page: row.page_ref };
    const written = { bundle: row.bundle, route: row.route };
    let address = isAddressIdentity(stored) ? written : r.locate(stored);
    let moved: PlaceAddress | null = null;
    if (stored.page.startsWith(ID) && !isAddressIdentity(stored)) {
      if (address) {
        if (address.bundle !== written.bundle || address.route !== written.route) {
          moved = address;
        }
      } else {
        // The id is lost: the page at the last address known, in the bundle as it is named now.
        const last = r.locate({ bundle: stored.bundle, page: `${ROUTE}${row.route}` });
        if (last && r.exists?.(last.bundle, last.route)) address = last;
      }
    }
    if (!address) return { identity: null, moved };
    const identity = r.identify(address.bundle, address.route);
    const other =
      identity &&
      !isAddressIdentity(identity) &&
      (identity.bundle !== stored.bundle || identity.page !== stored.page);
    return { identity: other ? identity : null, moved };
  };
  const found: { key: unknown; identity: PlaceIdentity }[] = [];
  const move = d.prepare(`UPDATE ${table} SET bundle = ?, route = ? WHERE ${key} = ?`);
  d.transaction(() => {
    for (const row of rows) {
      const place = [row.bundle_ref, row.page_ref, row.bundle, row.route].join("\u0001");
      let n = places.get(place);
      if (!n) places.set(place, (n = now(row)));
      if (n.moved) move.run(n.moved.bundle, n.moved.route, row.key);
      if (n.identity) found.push({ key: row.key, identity: n.identity });
    }
  })();
  return found;
}
