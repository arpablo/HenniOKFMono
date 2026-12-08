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
 * The page is `route:<route>` today. The resolver decides it; a later kind,
 * such as the id a profile gives a page, needs no change of the storage.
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
};

const SLUG = "slug:";
const ROUTE = "route:";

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
 * The records of a table whose identity is still their address, each with
 * the lasting identity the resolver gives it now; those it does not know
 * are left out.
 */
export function adoptable(
  d: Database.Database,
  table: string,
  key: string,
): { key: unknown; identity: PlaceIdentity }[] {
  const r = resolver();
  if (!r) return [];
  const rows = d
    .prepare(
      `SELECT ${key} AS key, bundle, route FROM ${table} WHERE bundle_ref LIKE '${SLUG}%'`,
    )
    .all() as { key: unknown; bundle: string; route: string }[];
  const found: { key: unknown; identity: PlaceIdentity }[] = [];
  for (const row of rows) {
    const identity = r.identify(row.bundle, row.route);
    if (identity && !isAddressIdentity(identity)) found.push({ key: row.key, identity });
  }
  return found;
}
