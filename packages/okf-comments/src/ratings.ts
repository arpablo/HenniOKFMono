import type Database from "better-sqlite3";
import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { accountsDb } from "@okfmono/okf-accounts/users";
import {
  addressOf,
  adoptable,
  identitiesOf,
  identityOf,
  placeCondition,
  visibleRef,
} from "./places";

/**
 * Ratings with one to five stars on the pages of bundles, kept in the
 * database of the accounts beside the comments. A rating belongs to a page
 * by its lasting identity (`places`), so that it outlives a new index and
 * stays with its bundle when the slugs change, with the address it was
 * given at beside it; each account gives a page at most one. Signed-in users and admins
 * rate (the permission `rate`); the average and the number of ratings of a
 * page are open to everyone. The title of the page is kept with the rating,
 * so that a favorite whose page left the index still has a name. The rater
 * is kept as the id of the account; the ratings of a removed account go
 * with it from the average only when the application removes them.
 */

export const STARS = [1, 2, 3, 4, 5] as const;
export type Stars = (typeof STARS)[number];

/** From so many stars a page is a favorite when the address says nothing else. */
export const FAVORITE_FROM: Stars = 4;

/** The longest title kept with a rating. */
const TITLE_MAX = 300;

export type Rating = {
  bundle: string;
  route: string;
  /** The title of the page when it was rated. */
  title: string;
  stars: Stars;
  at: string;
};

/** What everyone sees of a page: the number of ratings and their average, rounded to one decimal. */
export type RatingSummary = { count: number; average: number | null };

/** What the line at the end of a page shows: the own stars of the signed-in account, and the summary. */
export type PageRating = { stars: Stars | null; summary: RatingSummary };

const TABLE = (name: string) => `
CREATE TABLE IF NOT EXISTS ${name} (
  account TEXT NOT NULL,
  bundle_ref TEXT NOT NULL,
  page_ref TEXT NOT NULL,
  bundle TEXT NOT NULL,
  route TEXT NOT NULL,
  title TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  at TEXT NOT NULL,
  PRIMARY KEY (account, bundle_ref, page_ref)
);`;

/**
 * The table of the earlier form, keyed by the address, becomes the table
 * keyed by the identity; every rating then has the identity of its
 * address, until `adoptRatingPlaces()` gives it the lasting one.
 */
function migrate(d: Database.Database): void {
  const columns = d.prepare("PRAGMA table_info(rating)").all() as { name: string }[];
  if (columns.length === 0 || columns.some((c) => c.name === "bundle_ref")) return;
  d.transaction(() => {
    d.exec(`
      ${TABLE("rating_new")}
      INSERT INTO rating_new (account, bundle_ref, page_ref, bundle, route, title, stars, at)
      SELECT account, 'slug:' || bundle, 'route:' || route, bundle, route, title, stars, at
      FROM rating;
      DROP TABLE rating;
      ALTER TABLE rating_new RENAME TO rating;
    `);
  })();
}

const ready = new WeakSet<Database.Database>();

async function db(): Promise<Database.Database> {
  const d = await accountsDb();
  if (!ready.has(d)) {
    migrate(d);
    d.exec(TABLE("rating"));
    d.exec("DROP INDEX IF EXISTS rating_page");
    d.exec("CREATE INDEX IF NOT EXISTS rating_place ON rating (bundle_ref, page_ref)");
    ready.add(d);
  }
  return d;
}

export class RatingError extends Error {
  constructor(readonly code: "stars" | "not-allowed") {
    super(`Rating error: ${code}`);
    this.name = "RatingError";
  }
}

/** Whether an account may rate. */
export function mayRate(actor: SignedIn | null): boolean {
  return !!actor && can(actor.role, "rate");
}

/** `min` from the address: 1 to 5, otherwise the default. */
export function minFromAddress(raw: string | string[] | undefined | null): Stars {
  return (
    typeof raw === "string" && /^[1-5]$/.test(raw) ? Number(raw) : FAVORITE_FROM
  ) as Stars;
}

/** The average of a list of stars, rounded to one decimal, with its count. */
export function summaryOf(stars: number[]): RatingSummary {
  const sum = stars.reduce((a, b) => a + b, 0);
  return {
    count: stars.length,
    average: stars.length ? Math.round((sum / stars.length) * 10) / 10 : null,
  };
}

/** The number and average of the ratings of a page; open to everyone. */
export async function ratingSummary(bundle: string, route: string): Promise<RatingSummary> {
  const place = placeCondition(identitiesOf(bundle, route));
  const rows = (await db())
    .prepare(`SELECT stars FROM rating WHERE ${place.sql}`)
    .all(...place.values) as Array<{ stars: number }>;
  return summaryOf(rows.map((r) => r.stars));
}

/** The own stars of an account on a page, and the summary. */
export async function pageRating(
  actor: SignedIn | null,
  bundle: string,
  route: string,
): Promise<PageRating> {
  let stars: Stars | null = null;
  if (mayRate(actor)) {
    const place = placeCondition(identitiesOf(bundle, route));
    const row = (await db())
      .prepare(`SELECT stars FROM rating WHERE account = ? AND ${place.sql} ORDER BY at DESC`)
      .get(actor!.id, ...place.values) as { stars: number } | undefined;
    stars = row ? (row.stars as Stars) : null;
  }
  return { stars, summary: await ratingSummary(bundle, route) };
}

/** Sets the rating of the signed-in account for a page; null removes it. */
export async function rate(
  actor: SignedIn | null,
  page: { bundle: string; route: string; title: string },
  stars: number | null,
): Promise<PageRating> {
  if (!mayRate(actor)) throw new RatingError("not-allowed");
  if (stars !== null && (!Number.isInteger(stars) || stars < 1 || stars > 5)) {
    throw new RatingError("stars");
  }
  const d = await db();
  const place = placeCondition(identitiesOf(page.bundle, page.route));
  const identity = identityOf(page.bundle, page.route);
  d.transaction(() => {
    // The rating of the page goes, under each identity it may stand under.
    d.prepare(`DELETE FROM rating WHERE account = ? AND ${place.sql}`).run(
      actor!.id,
      ...place.values,
    );
    if (stars === null) return;
    d.prepare(
      `INSERT INTO rating (account, bundle_ref, page_ref, bundle, route, title, stars, at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      actor!.id,
      identity.bundle,
      identity.page,
      page.bundle,
      page.route,
      page.title.slice(0, TITLE_MAX),
      stars,
      new Date().toISOString(),
    );
  })();
  return pageRating(actor, page.bundle, page.route);
}

/** The ratings of the signed-in account: the best and newest first. */
export async function ownRatings(actor: SignedIn | null): Promise<Rating[]> {
  if (!mayRate(actor)) return [];
  const rows = (await db())
    .prepare(
      `SELECT bundle_ref, page_ref, bundle, route, title, stars, at FROM rating
       WHERE account = ? ORDER BY stars DESC, at DESC, title`,
    )
    .all(actor!.id) as (Rating & { bundle_ref: string; page_ref: string })[];
  return rows
    .filter((r) => visibleRef(r.bundle_ref))
    .map((r) => ({
      ...addressOf(
        { bundle: r.bundle_ref, page: r.page_ref },
        { bundle: r.bundle, route: r.route },
      ),
      title: r.title,
      stars: r.stars,
      at: r.at,
    }));
}

/**
 * Gives the ratings that still hang on the address they were given at
 * their lasting identity, where the resolver knows their bundle now; where
 * the account rated the page under its lasting identity already, the newer
 * rating stays. The number of ratings it changed.
 */
export async function adoptRatingPlaces(): Promise<number> {
  const d = await db();
  const found = adoptable(d, "rating", "rowid");
  d.transaction(() => {
    for (const f of found) {
      const row = d.prepare("SELECT account, at FROM rating WHERE rowid = ?").get(f.key) as {
        account: string;
        at: string;
      };
      const there = d
        .prepare(
          "SELECT rowid, at FROM rating WHERE account = ? AND bundle_ref = ? AND page_ref = ?",
        )
        .get(row.account, f.identity.bundle, f.identity.page) as
        { rowid: number; at: string } | undefined;
      if (there && there.at >= row.at) {
        d.prepare("DELETE FROM rating WHERE rowid = ?").run(f.key);
        continue;
      }
      if (there) d.prepare("DELETE FROM rating WHERE rowid = ?").run(there.rowid);
      d.prepare("UPDATE rating SET bundle_ref = ?, page_ref = ? WHERE rowid = ?").run(
        f.identity.bundle,
        f.identity.page,
        f.key,
      );
    }
  })();
  return found.length;
}
