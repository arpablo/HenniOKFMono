import fs from "node:fs";
import Database from "better-sqlite3";
import { type Finding, type FindingCode, severityOf } from "@okfmono/okf/findings";

/**
 * The rules of the OKF Structured Concept Profile that need more than one
 * bundle or an earlier reading (decision 62): copies of a concept with the
 * same id, language and revision must read the same
 * (`scp-revision-diverged`); a translation behind the newest revision of
 * its concept is outdated (`scp-translation-outdated`); a revision must not
 * go down (`scp-revision-decreased`, reported once and then taken over,
 * decision 67). `buildIndex()` calls it with the concepts of every bundle
 * it reads.
 */

/** A concept with an id as the check needs it. */
export type ScpEntry = {
  /** The slug of its bundle. */
  bundle: string;
  /** The directory of its bundle: the name under which findings name it. */
  directory: string;
  /** The title of its bundle, for the text of a finding. */
  bundleTitle: string;
  file: string;
  /** The key of the id (`urnKey`). */
  key: string;
  id: string;
  lang: string | null;
  revision: number;
  text: string;
};

/** The revision a bundle showed at the reading before, by its directory, the key and the language. */
export type Seen = Map<string, number>;

export const seenKey = (directory: string, key: string, lang: string | null) =>
  `${directory}\u0001${key}\u0001${lang ?? ""}`;

const finding = (e: ScpEntry, code: FindingCode, text: string): Finding => ({
  code,
  severity: severityOf(code),
  bundle: e.bundle,
  scope: e.directory,
  file: e.file,
  line: null,
  text,
});

const langName = (lang: string | null) => lang ?? "no language";

/** The findings across bundles, each on the page it concerns. */
export function checkAcrossBundles(entries: readonly ScpEntry[], seen: Seen): Finding[] {
  const out: Finding[] = [];
  const byKey = new Map<string, ScpEntry[]>();
  for (const e of entries) byKey.set(e.key, [...(byKey.get(e.key) ?? []), e]);

  for (const group of byKey.values()) {
    // Copies: the same language and revision in other bundles, with another text.
    for (const e of group) {
      const differing = group.filter(
        (o) =>
          o.bundle !== e.bundle &&
          o.lang === e.lang &&
          o.revision === e.revision &&
          o.text !== e.text,
      );
      if (differing.length > 0) {
        const names = [...new Set(differing.map((o) => o.bundleTitle))].join(", ");
        out.push(
          finding(
            e,
            "scp-revision-diverged",
            `The concept ${e.id} at revision ${e.revision} in ${langName(e.lang)} reads differently in ${names}.`,
          ),
        );
      }
    }
    // Translations: a lower revision than one in another language.
    for (const e of group) {
      const newer = group
        .filter((o) => o.lang !== e.lang && o.revision > e.revision)
        .sort((a, b) => b.revision - a.revision)[0];
      if (newer) {
        out.push(
          finding(
            e,
            "scp-translation-outdated",
            `This translation follows revision ${e.revision} of ${e.id}; the concept is at revision ${newer.revision} in ${langName(newer.lang)}.`,
          ),
        );
      }
    }
  }

  // A revision lower than the bundle showed before.
  for (const e of entries) {
    const before = seen.get(seenKey(e.directory, e.key, e.lang));
    if (before !== undefined && e.revision < before) {
      out.push(
        finding(
          e,
          "scp-revision-decreased",
          `The revision of ${e.id} is ${e.revision}; this bundle showed revision ${before} before.`,
        ),
      );
    }
  }
  return out;
}

/**
 * What the next reading compares with: the revision each bundle shows now,
 * also where it went down, so that a decrease is reported once and then
 * taken over. What a bundle does not show now keeps what was seen before.
 */
export function nextSeen(entries: readonly ScpEntry[], seen: Seen): Seen {
  const now: Seen = new Map();
  for (const e of entries) {
    const k = seenKey(e.directory, e.key, e.lang);
    now.set(k, Math.max(now.get(k) ?? 0, e.revision));
  }
  return new Map([...seen, ...now]);
}

/**
 * What an earlier index remembers. Empty when there is none, or when it is
 * of a schema without the table `scp_seen`.
 */
export function readSeen(file: string | null): Seen {
  const seen: Seen = new Map();
  if (!file || !fs.existsSync(file)) return seen;
  let db: Database.Database | null = null;
  try {
    db = new Database(file, { readonly: true, fileMustExist: true });
    const rows = db.prepare("SELECT directory, key, lang, revision FROM scp_seen").all() as {
      directory: string;
      key: string;
      lang: string;
      revision: number;
    }[];
    for (const r of rows) seen.set(seenKey(r.directory, r.key, r.lang || null), r.revision);
  } catch {
    // An index of an earlier schema, or no index: nothing was seen.
  } finally {
    db?.close();
  }
  return seen;
}
