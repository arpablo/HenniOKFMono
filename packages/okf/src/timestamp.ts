/**
 * The one parser for every timestamp key of OKF §5 (`generated.at`,
 * `verified[].at`, `stale_after`, `sources[].last_modified`,
 * `usage_window.from`, `usage_window.to`) and the legacy `timestamp`.
 *
 * Accepted are exactly the two forms of RFC 3339: `date-time` with an offset
 * (`Z` or `±hh:mm`, fractions allowed) and `full-date`, which means 00:00 UTC
 * of that day. Lowercase `t` and `z` are accepted (RFC 3339 §5.6). A leap
 * second is read as the following second. Everything else is malformed, a
 * date-time without an offset and an impossible date included. Pure.
 */

export type Timestamp =
  | {
      state: "instant";
      /** Milliseconds since the epoch, UTC. */
      ms: number;
      /** The instant as ISO string in UTC. */
      iso: string;
      /** Whether only a date was given. */
      dateOnly: boolean;
      raw: string;
    }
  | { state: "malformed"; raw: string };

const FULL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$/;

function daysIn(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function validDate(y: number, m: number, d: number): boolean {
  return m >= 1 && m <= 12 && d >= 1 && d <= daysIn(y, m);
}

/** The raw text of a value as it stands in the front matter. */
export function rawText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

/** Reads one timestamp value. A value that is not a string is malformed. */
export function parseTimestamp(value: unknown): Timestamp {
  const raw = rawText(value);
  if (typeof value !== "string") return { state: "malformed", raw };
  const text = value.trim();
  const date = FULL_DATE.exec(text);
  if (date) {
    const [y, m, d] = [Number(date[1]), Number(date[2]), Number(date[3])];
    if (!validDate(y, m, d)) return { state: "malformed", raw };
    const ms = Date.UTC(y, m - 1, d);
    return { state: "instant", ms, iso: new Date(ms).toISOString(), dateOnly: true, raw };
  }
  const t = DATE_TIME.exec(text);
  if (!t) return { state: "malformed", raw };
  const [y, mo, d, h, mi, s] = t.slice(1, 7).map(Number);
  if (!validDate(y, mo, d) || h > 23 || mi > 59 || s > 60) return { state: "malformed", raw };
  let offset = 0;
  const zone = t[8];
  if (zone !== "Z" && zone !== "z") {
    const oh = Number(zone.slice(1, 3));
    const om = Number(zone.slice(4, 6));
    if (oh > 23 || om > 59) return { state: "malformed", raw };
    offset = (zone[0] === "-" ? -1 : 1) * (oh * 60 + om) * 60_000;
  }
  const fraction = t[7] ? Math.floor(Number(`0${t[7]}`) * 1000) : 0;
  // Date.UTC carries a second of 60 into the next minute: the following second.
  const ms = Date.UTC(y, mo - 1, d, h, mi, s, fraction) - offset;
  return { state: "instant", ms, iso: new Date(ms).toISOString(), dateOnly: false, raw };
}
