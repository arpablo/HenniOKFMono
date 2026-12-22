import Database from "better-sqlite3";
import type { Finding } from "@okfmono/okf/findings";
import { SCHEMA_VERSION } from "./schema.ts";

/**
 * Whether an index file from an earlier run can stay in use. `buildIndex()`
 * writes the `origin` an application gives it, a text that stands for
 * everything the index was built from, and the time. The application
 * compares it at its start and builds anew when it differs.
 */

/** What an index says of its own build. */
export type StoredBuild = {
  /** When it was built, ISO. */
  builtAt: string;
  /** The findings of the build, in its order. */
  findings: Finding[];
};

/**
 * The build of the index `file` when it was built from `origin` with this
 * schema and is whole, else null: no file, another origin, an earlier
 * schema, or a file that is damaged. Opens the file on its own and closes
 * it again; needs no configuration of the index.
 */
export function storedBuild(file: string, origin: string): StoredBuild | null {
  let db: Database.Database | null = null;
  try {
    db = new Database(file, { readonly: true, fileMustExist: true });
    const rows = db.prepare("SELECT key, value FROM meta").all() as {
      key: string;
      value: string;
    }[];
    const meta = new Map(rows.map((r) => [r.key, r.value]));
    const builtAt = meta.get("built_at");
    if (meta.get("schema") !== String(SCHEMA_VERSION)) return null;
    if (meta.get("origin") !== origin || !builtAt) return null;
    if (db.pragma("quick_check(1)", { simple: true }) !== "ok") return null;
    const findings = db
      .prepare(
        "SELECT code, severity, bundle, scope, file, line, text FROM finding ORDER BY rowid",
      )
      .all() as Finding[];
    return { builtAt, findings };
  } catch {
    // Missing or damaged: the caller builds a new one.
    return null;
  } finally {
    db?.close();
  }
}
