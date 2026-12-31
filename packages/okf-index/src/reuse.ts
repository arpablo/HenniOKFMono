import fs from "node:fs";
import Database from "better-sqlite3";
import { bundleDigest } from "@okfmono/okf/bundle";
import type { Check } from "@okfmono/okf/check-version";
import { type ExtensionSet, extensionList } from "@okfmono/okf/extensions";
import type { Finding } from "@okfmono/okf/findings";
import type { ScpEntry } from "./profile-check.ts";
import { SCHEMA_VERSION } from "./schema.ts";

/**
 * What a new index takes over from the one in use: the rows of every bundle
 * whose files did not change, so that only the others are parsed. The new
 * index is still a file of its own with every row in the order of a full
 * build. What depends on other bundles (the slug, the position, the findings
 * across bundles) and the media are never taken over but worked out again.
 */

/** A bundle in the index in use that a new index takes over. */
export type StoredBundle = {
  /** Its slug in the index in use; the new one may differ. */
  slug: string;
  title: string;
  /** The row of the table `bundle`. */
  row: Record<string, unknown>;
  /** The paths of its assets now. */
  assets: string[];
  pages: number;
  concepts: number;
};

/** The index in use, open for reading. */
export type StoredIndex = {
  file: string;
  /** The bundle of this directory when the files below `root` are those it was read from, else null. */
  unchanged(directory: string, root: string): StoredBundle | null;
  /** Its concepts with an id, for the rules across bundles. */
  entries(bundle: StoredBundle, slug: string, directory: string): ScpEntry[];
  /** What reading it alone found, under its new slug. */
  findings(bundle: StoredBundle, slug: string): Finding[];
  close(): void;
};

/**
 * Opens the index in use when its rows are what this reader would write: the
 * same schema, the same `reader` (`BuildOptions`), the same extensions, the same check, and a file
 * that is whole. Null otherwise.
 */
export function openStored(
  file: string | null,
  reader: string | null | undefined,
  extensions: ExtensionSet,
  check: Check = "latest",
): StoredIndex | null {
  if (!file || !reader || !fs.existsSync(file)) return null;
  let db: Database.Database | null = null;
  try {
    const open = (db = new Database(file, { readonly: true, fileMustExist: true }));
    const meta = open.prepare("SELECT value FROM meta WHERE key = ?").pluck();
    if (
      meta.get("schema") !== String(SCHEMA_VERSION) ||
      meta.get("reader") !== reader ||
      meta.get("extensions") !== JSON.stringify(extensionList(extensions)) ||
      (meta.get("check") ?? "latest") !== check ||
      open.pragma("quick_check(1)", { simple: true }) !== "ok"
    ) {
      open.close();
      return null;
    }
    const bundle = open.prepare("SELECT * FROM bundle WHERE directory = ?");
    // The search document of a page has the row id of the page (`build.ts`).
    const documents = open
      .prepare(
        `SELECT COUNT(*) AS pages, COUNT(s.rowid) AS documents
         FROM page p LEFT JOIN search s
           ON s.rowid = p.rowid AND s.bundle = p.bundle AND s.page_id = p.page_id
         WHERE p.bundle = ?`,
      )
      .raw();
    const entries = open.prepare(
      `SELECT file, scp_key AS key, scp_id AS id, scp_lang AS lang, scp_revision AS revision,
         scp_text AS text FROM page WHERE bundle = ? AND scp_id IS NOT NULL ORDER BY rowid`,
    );
    const findings = open.prepare(
      `SELECT code, severity, bundle, scope, file, line, text FROM finding
       WHERE bundle = ? AND own = 1 ORDER BY rowid`,
    );
    return {
      file,
      unchanged(directory, root) {
        const row = bundle.get(directory) as Record<string, unknown> | undefined;
        if (!row) return null;
        const now = bundleDigest(root);
        if (now.digest !== row.digest) return null;
        const slug = row.slug as string;
        const [pages, found] = documents.get(slug) as [number, number];
        if (pages !== found) return null;
        return {
          slug,
          title: row.title as string,
          row,
          assets: now.assets,
          pages,
          concepts: row.concepts as number,
        };
      },
      entries: (b, slug, directory) =>
        (entries.all(b.slug) as Omit<ScpEntry, "bundle" | "directory" | "bundleTitle">[]).map(
          (e) => ({ ...e, bundle: slug, directory, bundleTitle: b.title }),
        ),
      findings: (b, slug) =>
        (findings.all(b.slug) as Finding[]).map((f) => ({ ...f, bundle: slug })),
      close: () => open.close(),
    };
  } catch {
    // Damaged, or no index: everything is read.
    db?.close();
    return null;
  }
}

/** The tables whose rows of a bundle depend on its Markdown files alone. */
const COPIED = ["page", "edge", "page_link", "scp_relation", "map_entry", "node"] as const;

/**
 * Prepares taking over rows into `db` from the index `file`, which it
 * attaches; call it outside a transaction. The answer copies one bundle
 * under its new slug.
 */
export function copierInto(
  db: Database.Database,
  file: string,
): (from: string, to: string) => void {
  db.prepare("ATTACH DATABASE ? AS stored").run(file);
  const copies = COPIED.map((table) => {
    const columns = (db.pragma(`main.table_info(${table})`) as { name: string }[])
      .map((c) => c.name)
      .filter((c) => c !== "bundle")
      .join(", ");
    return db.prepare(
      `INSERT INTO main.${table} (bundle, ${columns})
       SELECT @to, ${columns} FROM stored.${table} WHERE bundle = @from ORDER BY rowid`,
    );
  });
  copies.push(
    db.prepare(
      `INSERT INTO main.search (bundle, page_id, title, location, tags, text)
       SELECT @to, s.page_id, s.title, s.location, s.tags, s.text
       FROM stored.page p CROSS JOIN stored.search s ON s.rowid = p.rowid
       WHERE p.bundle = @from ORDER BY p.rowid`,
    ),
  );
  return (from, to) => {
    for (const copy of copies) copy.run({ from, to });
  };
}
