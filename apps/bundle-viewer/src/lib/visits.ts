import fs from "node:fs";
import path from "node:path";
import { writeWhole } from "./store";
import type { VisitPage } from "./visit-page";

/**
 * The daily counter of the start page and the welcome page: `visits.json` in
 * the data directory. It holds a date and numbers and nothing else, no
 * account, no address and no browser, so it says how often a page was
 * opened and never by whom (decision 134). A day is a day in UTC, as every time
 * the viewer shows.
 */

export const VISITS_FILE = "visits.json";

/** How many days are kept; older ones leave with the next visit. */
export const KEPT_DAYS = 400;

export type DayCount = {
  /** The start page, opened by guests. */
  homeGuests: number;
  /** The start page, opened by signed-in accounts. */
  homeSignedIn: number;
  welcome: number;
  /** Of `welcome`: the browsers the start page led there on their first visit. */
  welcomeFirst: number;
};

export type Day = DayCount & { date: string };

const NONE: DayCount = { homeGuests: 0, homeSignedIn: 0, welcome: 0, welcomeFirst: 0 };
const KEYS = Object.keys(NONE) as Array<keyof DayCount>;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

const dateOf = (at: Date, daysBefore = 0) =>
  new Date(at.getTime() - daysBefore * DAY_MS).toISOString().slice(0, 10);

function readDays(data: string): Record<string, DayCount> {
  let days: unknown;
  try {
    const file = path.join(/*turbopackIgnore: true*/ data, VISITS_FILE);
    days = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8"))?.days;
  } catch (error) {
    // Not there yet, or no JSON: the count starts anew. Any other error of
    // the file system must not replace the numbers that are there.
    if (!(error instanceof SyntaxError) && (error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }
  }
  const known: Record<string, DayCount> = {};
  if (!days || typeof days !== "object") return known;
  for (const [date, raw] of Object.entries(days)) {
    if (!DATE.test(date) || !raw || typeof raw !== "object") continue;
    const count = { ...NONE };
    for (const key of KEYS) {
      const n = (raw as Record<string, unknown>)[key];
      if (Number.isSafeInteger(n) && (n as number) > 0) count[key] = n as number;
    }
    known[date] = count;
  }
  return known;
}

/**
 * Counts one opened page. Reading and writing happen without a pause in
 * between, so two visits at once are both counted in the one process of the
 * viewer.
 */
export function countVisit(
  data: string,
  visit: { page: VisitPage; signedIn: boolean; first: boolean },
  now = new Date(),
): void {
  const days = readDays(data);
  const day = (days[dateOf(now)] ??= { ...NONE });
  if (visit.page === "home") day[visit.signedIn ? "homeSignedIn" : "homeGuests"] += 1;
  else {
    day.welcome += 1;
    if (visit.first) day.welcomeFirst += 1;
  }
  const oldest = dateOf(now, KEPT_DAYS - 1);
  const kept = Object.entries(days)
    .filter(([date]) => date >= oldest)
    .sort(([a], [b]) => a.localeCompare(b));
  writeWhole(
    path.join(/*turbopackIgnore: true*/ data, VISITS_FILE),
    `${JSON.stringify({ days: Object.fromEntries(kept) })}\n`,
  );
}

/** The last days, the newest first, days without a visit among them, and the sum of the last `sumDays`. */
export function visitSummary(
  data: string,
  { listed, sumDays }: { listed: number; sumDays: number },
  now = new Date(),
): { days: Day[]; sum: DayCount } {
  let known: Record<string, DayCount> = {};
  try {
    known = readDays(data);
  } catch (error) {
    console.error("The visits cannot be read:", error);
  }
  const all = Array.from({ length: Math.max(listed, sumDays) }, (_, i) => {
    const date = dateOf(now, i);
    return { date, ...(known[date] ?? NONE) };
  });
  const sum = { ...NONE };
  for (const day of all.slice(0, sumDays)) for (const key of KEYS) sum[key] += day[key];
  return { days: all.slice(0, listed), sum };
}

/** A program that says in its name that it is none of a reader; a rough sieve. */
export function isBot(userAgent: string | null): boolean {
  return (
    !userAgent || /bot|crawl|spider|slurp|preview|headlesschrome|lighthouse/i.test(userAgent)
  );
}
