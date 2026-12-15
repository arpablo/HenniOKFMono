import type Database from "better-sqlite3";

/**
 * Which bundles of the index a reader may see. The application decides it,
 * per request, and tells this module through `configureScope()`: a function
 * that answers the scope of the reader at hand, or null for every bundle.
 * Without a provider every bundle is seen, as in the tests and the build.
 *
 * Every connection that `openIndex()` opens gets the scope at the level of
 * SQL (`installScope`): a temporary view by the name of each table that has
 * a column `bundle` takes the place of the table, and keeps only the rows of
 * bundles the reader sees. An unqualified name finds the temporary view
 * before the table, so that every query of this package, and of every
 * package that reads through it, leaves out a hidden bundle without a
 * condition of its own. The full-text table `search` has no view, since
 * MATCH needs the table itself; a query of it joins `page` or `bundle`, or
 * reads the pages of one bundle it was given. The file is never written.
 *
 * The provider is asked at every query and should answer the same function
 * for the same reader, so that the hidden bundles are worked out once.
 */

/** Whether a reader sees a bundle, by its slug and its source-qualified directory. */
export type BundleScope = (bundle: { slug: string; directory: string }) => boolean;

type Provider = () => BundleScope | null;

const KEY = Symbol.for("okfmono.index.scope");
const slot = globalThis as unknown as Record<symbol, Provider | undefined>;

/** Names the provider of the scope; null forgets it, and every bundle is seen. */
export function configureScope(provider: Provider | null): void {
  slot[KEY] = provider ?? undefined;
}

/** The scope of the reader at hand; null for every bundle. */
export function currentScope(): BundleScope | null {
  return slot[KEY]?.() ?? null;
}

/** A bundle in the index, as the scope judges it. */
export type ScopedBundle = { slug: string; directory: string };

type Judged = { hidden: ScopedBundle[]; slugs: Set<string> };

/**
 * What a scope hides on a connection, and the bundles of each connection,
 * on `globalThis`: Next.js loads this module once per bundle, and a
 * connection opened by one copy is read by the others.
 */
const MAPS = Symbol.for("okfmono.index.scope.maps");
const maps = ((globalThis as unknown as Record<symbol, unknown>)[MAPS] ??= {
  known: new WeakMap(),
  bundlesOf: new WeakMap(),
}) as {
  known: WeakMap<BundleScope, WeakMap<Database.Database, Judged>>;
  /** The bundles of each connection; the file of an index never changes once open. */
  bundlesOf: WeakMap<Database.Database, ScopedBundle[]>;
};
const { known, bundlesOf } = maps;

/** The bundles of the index that a scope hides, worked out once per scope and connection. */
export function hiddenIn(db: Database.Database, scope: BundleScope | null): ScopedBundle[] {
  return scope ? judged(db, scope).hidden : [];
}

function judged(db: Database.Database, scope: BundleScope) {
  let perDb = known.get(scope);
  if (!perDb) known.set(scope, (perDb = new WeakMap()));
  let found = perDb.get(db);
  if (!found) {
    // Read when the connection opened: a function of SQL may not query its own connection.
    const all = bundlesOf.get(db) ?? [];
    const hidden = all.filter((b) => {
      try {
        return !scope(b);
      } catch {
        // A scope that fails hides the bundle.
        return true;
      }
    });
    found = { hidden, slugs: new Set(hidden.map((b) => b.slug)) };
    perDb.set(db, found);
  }
  return found;
}

/** The tables with a column `bundle`, each shadowed by a view of the visible rows. */
const SCOPED = [
  ["bundle", "slug"],
  ["page", "bundle"],
  ["edge", "bundle"],
  ["page_link", "bundle"],
  ["scp_relation", "bundle"],
  ["map_entry", "bundle"],
  ["node", "bundle"],
  ["media", "bundle"],
] as const;

/** Gives a connection the scope of the reader at hand; see the comment of the module. */
export function installScope(db: Database.Database): void {
  bundlesOf.set(
    db,
    db.prepare("SELECT slug, directory FROM main.bundle").all() as ScopedBundle[],
  );
  db.function("okf_sees", { deterministic: false }, (slug: unknown) => {
    const scope = currentScope();
    if (!scope || typeof slug !== "string") return 1;
    return judged(db, scope).slugs.has(slug) ? 0 : 1;
  });
  const views = SCOPED.map(
    ([table, column]) =>
      `CREATE TEMP VIEW ${table} AS SELECT * FROM main.${table} WHERE okf_sees(${column});`,
  );
  // A finding about a source or the list of sources belongs to no bundle.
  views.push(
    "CREATE TEMP VIEW finding AS SELECT * FROM main.finding WHERE bundle IS NULL OR okf_sees(bundle);",
  );
  db.exec(views.join("\n"));
}
