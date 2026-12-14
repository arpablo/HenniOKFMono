import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { checkVector } from "./encoder";

/**
 * The vectors of the passages, in one SQLite file. It is derived data:
 * deleting the file costs a rebuild and nothing else. A vector is stored
 * under the fingerprint of its profile as little-endian Float32.
 */

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS passage (
    fingerprint TEXT NOT NULL,
    bundle      TEXT NOT NULL,
    page_id     TEXT NOT NULL,
    ordinal     INTEGER NOT NULL,
    start       INTEGER NOT NULL,
    input_hash  TEXT NOT NULL,
    vector      BLOB NOT NULL,
    PRIMARY KEY (fingerprint, bundle, page_id, ordinal)
  );
  CREATE INDEX IF NOT EXISTS passage_input ON passage (fingerprint, input_hash);
  -- The text a page had when its passages were stored: the same text needs
  -- no second cut. A page stored before this table has no row and is cut once more.
  CREATE TABLE IF NOT EXISTS page (
    fingerprint TEXT NOT NULL,
    bundle      TEXT NOT NULL,
    page_id     TEXT NOT NULL,
    text_hash   TEXT NOT NULL,
    PRIMARY KEY (fingerprint, bundle, page_id)
  );
  -- Which index the vectors of a fingerprint match, and whether all are there.
  CREATE TABLE IF NOT EXISTS state (
    fingerprint TEXT PRIMARY KEY,
    index_stamp TEXT NOT NULL,
    complete    INTEGER NOT NULL
  );
`;

export type StoredPassage = {
  ordinal: number;
  start: number;
  hash: string;
  vector: Float32Array;
};

/** The vectors of one fingerprint in memory, one after the other. */
export type Matrix = {
  dimensions: number;
  /** The page and the start of each row. */
  rows: Array<{ bundle: string; pageId: string; start: number }>;
  /** `rows.length × dimensions` numbers. */
  data: Float32Array;
};

export type VectorStore = ReturnType<typeof openStore>;

function toBlob(v: Float32Array): Buffer {
  const buffer = Buffer.alloc(v.length * 4);
  for (let i = 0; i < v.length; i++) buffer.writeFloatLE(v[i], i * 4);
  return buffer;
}

function fromBlob(blob: Buffer, dimensions: number): Float32Array | null {
  if (blob.length !== dimensions * 4) return null;
  const v = new Float32Array(dimensions);
  for (let i = 0; i < dimensions; i++) v[i] = blob.readFloatLE(i * 4);
  return v;
}

/** Opens the store, creating file and tables; `:memory:` for a test. */
export function openStore(file: string, fingerprint: string, dimensions: number) {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma("journal_mode = WAL");
  db.exec(SCHEMA);
  const byHash = db.prepare(
    "SELECT vector FROM passage WHERE fingerprint = ? AND input_hash = ? LIMIT 1",
  );
  const hashesOfPage = db.prepare(
    "SELECT input_hash FROM passage WHERE fingerprint = ? AND bundle = ? AND page_id = ? ORDER BY ordinal",
  );
  const deletePage = db.prepare(
    "DELETE FROM passage WHERE fingerprint = ? AND bundle = ? AND page_id = ?",
  );
  const textHashOfPage = db.prepare(
    "SELECT text_hash FROM page WHERE fingerprint = ? AND bundle = ? AND page_id = ?",
  );
  const deleteText = db.prepare(
    "DELETE FROM page WHERE fingerprint = ? AND bundle = ? AND page_id = ?",
  );
  const insertText = db.prepare(
    `INSERT INTO page (fingerprint, bundle, page_id, text_hash) VALUES (?, ?, ?, ?)
     ON CONFLICT (fingerprint, bundle, page_id) DO UPDATE SET text_hash = excluded.text_hash`,
  );
  const insert = db.prepare(
    `INSERT INTO passage (fingerprint, bundle, page_id, ordinal, start, input_hash, vector)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const replace = db.transaction(
    (bundle: string, pageId: string, list: StoredPassage[], textHash: string | undefined) => {
      deletePage.run(fingerprint, bundle, pageId);
      if (textHash === undefined) deleteText.run(fingerprint, bundle, pageId);
      else insertText.run(fingerprint, bundle, pageId, textHash);
      for (const p of list) {
        insert.run(
          fingerprint,
          bundle,
          pageId,
          p.ordinal,
          p.start,
          p.hash,
          toBlob(checkVector(p.vector, dimensions)),
        );
      }
    },
  );
  return {
    fingerprint,
    dimensions,
    /** The vector an input already has under this fingerprint, on whatever page. */
    vectorOf(hash: string): Float32Array | null {
      const row = byHash.get(fingerprint, hash) as { vector: Buffer } | undefined;
      return row ? fromBlob(row.vector, dimensions) : null;
    },
    /** The hashes of the passages stored for a page, in their order. */
    hashesOf(bundle: string, pageId: string): string[] {
      return (hashesOfPage.all(fingerprint, bundle, pageId) as { input_hash: string }[]).map(
        (r) => r.input_hash,
      );
    },
    /**
     * Puts the passages of a page in place of what was stored for it, in one
     * transaction, with the hash of the text they were cut from.
     */
    replacePage(
      bundle: string,
      pageId: string,
      list: StoredPassage[],
      textHash?: string,
    ): void {
      replace(bundle, pageId, list, textHash);
    },
    /** The hash of the text the stored passages of a page were cut from, if known. */
    textHashOf(bundle: string, pageId: string): string | null {
      const row = textHashOfPage.get(fingerprint, bundle, pageId) as
        { text_hash: string } | undefined;
      return row?.text_hash ?? null;
    },
    /** Notes the hash of the text for a page whose passages stay as they are. */
    setTextHash(bundle: string, pageId: string, textHash: string): void {
      insertText.run(fingerprint, bundle, pageId, textHash);
    },
    /** Removes the pages that are not among `keep` (`bundle`, a char 1, `pageId`). */
    prune(keep: ReadonlySet<string>): number {
      const pages = db
        .prepare("SELECT DISTINCT bundle, page_id FROM passage WHERE fingerprint = ?")
        .all(fingerprint) as { bundle: string; page_id: string }[];
      let removed = 0;
      db.transaction(() => {
        for (const p of pages) {
          if (keep.has(`${p.bundle}\u0001${p.page_id}`)) continue;
          deletePage.run(fingerprint, p.bundle, p.page_id);
          deleteText.run(fingerprint, p.bundle, p.page_id);
          removed++;
        }
      })();
      return removed;
    },
    /** Removes the vectors and states of every other fingerprint. */
    dropOthers(): void {
      db.prepare("DELETE FROM passage WHERE fingerprint <> ?").run(fingerprint);
      db.prepare("DELETE FROM page WHERE fingerprint <> ?").run(fingerprint);
      db.prepare("DELETE FROM state WHERE fingerprint <> ?").run(fingerprint);
    },
    /** Says which index the vectors match and whether all of them are there. */
    setState(stamp: string, complete: boolean): void {
      db.prepare(
        `INSERT INTO state (fingerprint, index_stamp, complete) VALUES (?, ?, ?)
         ON CONFLICT (fingerprint) DO UPDATE SET index_stamp = excluded.index_stamp,
           complete = excluded.complete`,
      ).run(fingerprint, stamp, complete ? 1 : 0);
    },
    state(): { stamp: string; complete: boolean } | null {
      const row = db
        .prepare("SELECT index_stamp, complete FROM state WHERE fingerprint = ?")
        .get(fingerprint) as { index_stamp: string; complete: number } | undefined;
      return row ? { stamp: row.index_stamp, complete: row.complete === 1 } : null;
    },
    /** How many pages have vectors. */
    pages(): number {
      const row = db
        .prepare(
          "SELECT count(*) AS n FROM (SELECT DISTINCT bundle, page_id FROM passage WHERE fingerprint = ?)",
        )
        .get(fingerprint) as { n: number };
      return row.n;
    },
    /** Every vector of this fingerprint, for the scan of a query. */
    matrix(): Matrix {
      const all = db
        .prepare(
          "SELECT bundle, page_id, start, vector FROM passage WHERE fingerprint = ? ORDER BY bundle, page_id, ordinal",
        )
        .all(fingerprint) as {
        bundle: string;
        page_id: string;
        start: number;
        vector: Buffer;
      }[];
      const rows: Matrix["rows"] = [];
      const data = new Float32Array(all.length * dimensions);
      for (const r of all) {
        const v = fromBlob(r.vector, dimensions);
        if (!v) continue;
        data.set(v, rows.length * dimensions);
        rows.push({ bundle: r.bundle, pageId: r.page_id, start: r.start });
      }
      return { dimensions, rows, data: data.subarray(0, rows.length * dimensions) };
    },
    close(): void {
      db.close();
    },
  };
}
