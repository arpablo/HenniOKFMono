import type Database from "better-sqlite3";
import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { accountsDb } from "@okfmono/okf-accounts/users";

/**
 * Ratings with one to five stars on the pages of bundles, kept in the
 * database of the accounts beside the comments. A rating belongs to a page
 * by the slug of its bundle and its route, so that it outlives a new
 * index; each account gives a page at most one. Signed-in users and admins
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

const SCHEMA = `
CREATE TABLE IF NOT EXISTS rating (
  account TEXT NOT NULL,
  bundle TEXT NOT NULL,
  route TEXT NOT NULL,
  title TEXT NOT NULL,
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  at TEXT NOT NULL,
  PRIMARY KEY (account, bundle, route)
);
CREATE INDEX IF NOT EXISTS rating_page ON rating (bundle, route);
`;

const ready = new WeakSet<Database.Database>();

async function db(): Promise<Database.Database> {
  const d = await accountsDb();
  if (!ready.has(d)) {
    d.exec(SCHEMA);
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
  const rows = (await db())
    .prepare("SELECT stars FROM rating WHERE bundle = ? AND route = ?")
    .all(bundle, route) as Array<{ stars: number }>;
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
    const row = (await db())
      .prepare("SELECT stars FROM rating WHERE account = ? AND bundle = ? AND route = ?")
      .get(actor!.id, bundle, route) as { stars: number } | undefined;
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
  const d = await db();
  if (stars === null) {
    d.prepare("DELETE FROM rating WHERE account = ? AND bundle = ? AND route = ?").run(
      actor!.id,
      page.bundle,
      page.route,
    );
  } else {
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new RatingError("stars");
    d.prepare(
      `INSERT INTO rating (account, bundle, route, title, stars, at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (account, bundle, route) DO UPDATE SET
         title = excluded.title, stars = excluded.stars, at = excluded.at`,
    ).run(
      actor!.id,
      page.bundle,
      page.route,
      page.title.slice(0, TITLE_MAX),
      stars,
      new Date().toISOString(),
    );
  }
  return pageRating(actor, page.bundle, page.route);
}

/** The ratings of the signed-in account: the best and newest first. */
export async function ownRatings(actor: SignedIn | null): Promise<Rating[]> {
  if (!mayRate(actor)) return [];
  const rows = (await db())
    .prepare(
      "SELECT bundle, route, title, stars, at FROM rating WHERE account = ? ORDER BY stars DESC, at DESC, title",
    )
    .all(actor!.id) as Rating[];
  return rows;
}
