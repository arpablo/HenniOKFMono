import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { assembleMarketplace, sha256, type MarketplaceInfo } from "@okfmono/okf-plugins/export";
import type { Plugin } from "@okfmono/okf-plugins/plugins";
import type { ReleaseReview } from "@okfmono/okf-plugins/releases";
import { zipFiles } from "@okfmono/okf-plugins/zip";
import { dataDirectory } from "./config";

type DB = Database.Database;
type Approved = Extract<ReleaseReview, { ok: true }>;
export type Change =
  | { kind: "approve"; review: Approved; market: MarketplaceInfo }
  | { kind: "withdraw"; id: string }
  | { kind: "rollback" | "block"; id: string; version: string }
  | { kind: "deprecate" | "rename"; id: string; successor: string }
  | { kind: "removal-policy"; force: boolean };
export class ReleaseConflict extends Error {}
const reject = (message: string): never => {
  throw new ReleaseConflict(message);
};
const maxArchive = 16 * 1024 * 1024;
const maxCatalog = 64 * 1024 * 1024;

export const releaseFile = () => path.join(dataDirectory(), "plugin-releases", "store.sqlite");
// The two ZIPs, combined catalog and pointers share one durable SQLite commit.
// SQLite recovers interrupted staging through its own rollback journal.
export function withReleases<T>(file: string, write: boolean, run: (db: DB) => T): T {
  if (write && file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  // A reader may be the first connection after a crash. Allow SQLite to recover
  // a hot journal, but forbid SQL writes on the read path.
  const db = new Database(file, { fileMustExist: !write });
  try {
    if (!write) db.pragma("query_only = ON");
    if (write) {
      db.pragma("synchronous = FULL");
      db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        singleton INTEGER PRIMARY KEY CHECK(singleton=1), revision INTEGER NOT NULL,
        origin TEXT, market TEXT, force INTEGER NOT NULL, catalog BLOB, digest TEXT
      );
      INSERT OR IGNORE INTO settings(singleton,revision,force) VALUES(1,0,0);
      CREATE TABLE IF NOT EXISTS releases (
        seq INTEGER PRIMARY KEY, id TEXT NOT NULL, version TEXT NOT NULL,
        fingerprint TEXT NOT NULL, sources TEXT NOT NULL, definition TEXT NOT NULL,
        files TEXT, plugin BLOB, marketplace BLOB, pluginHash TEXT NOT NULL, marketHash TEXT NOT NULL,
        pluginSize INTEGER NOT NULL, marketSize INTEGER NOT NULL, bundles TEXT, UNIQUE(id,version)
      );
      CREATE TABLE IF NOT EXISTS previews (
        pluginHash TEXT PRIMARY KEY, textHash TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS selection (
        id TEXT PRIMARY KEY, version TEXT NOT NULL, state TEXT NOT NULL, successor TEXT,
        FOREIGN KEY(id,version) REFERENCES releases(id,version)
      );
      CREATE TABLE IF NOT EXISTS events (
        revision INTEGER PRIMARY KEY, actor TEXT NOT NULL, at TEXT NOT NULL,
        action TEXT NOT NULL,id TEXT,version TEXT,digest TEXT,detail TEXT
      );`);
      if (!storesBundles(db)) db.exec("ALTER TABLE releases ADD COLUMN bundles TEXT");
    }
    return run(db);
  } finally {
    db.close();
  }
}

/** Whether the store has the column `bundles`: one from before gets it with its next change. */
const storesBundles = (db: DB) =>
  (db.pragma("table_info(releases)") as { name: string }[]).some((c) => c.name === "bundles");
const bundlesColumn = (db: DB) => (storesBundles(db) ? "r.bundles" : "NULL AS bundles");

type Settings = {
  revision: number;
  origin: string | null;
  market: string | null;
  force: number;
};
type Row = {
  /** Counts the approvals: the higher, the later. */
  seq: number;
  id: string;
  version: string;
  state: "published" | "deprecated" | "withdrawn" | "renamed";
  successor: string | null;
  definition: string;
  /** The digest of every page the files were made from, by `<bundle>/<file>`, as JSON. */
  sources: string;
  /** The directory of every bundle of `sources`, by slug, as JSON; null in an older release. */
  bundles: string | null;
  fingerprint: string;
  pluginHash: string;
  pluginSize: number;
  marketHash: string;
  marketSize: number;
};
function settings(db: DB) {
  const row = db
    .prepare("SELECT revision,origin,market,force FROM settings WHERE singleton=1")
    .get() as Settings;
  if (!row) reject("Missing release settings");
  return row;
}
const selected = `FROM selection s JOIN releases r USING(id,version)`;
export function releaseView(db: DB) {
  const config = settings(db);
  const rows = db
    .prepare(
      `SELECT r.seq,id,version,state,successor,definition,sources,${bundlesColumn(db)},fingerprint,pluginHash,pluginSize,marketHash,marketSize ${selected} ORDER BY id`,
    )
    .all() as Row[];
  const history = db
    .prepare(
      "SELECT id,version,pluginHash FROM releases WHERE plugin IS NOT NULL ORDER BY seq DESC",
    )
    .all() as { id: string; version: string; pluginHash: string }[];
  // A blocked or expired version keeps its number: the next one counts on from the newest.
  const numbered = db.prepare("SELECT id,version FROM releases ORDER BY seq DESC").all() as {
    id: string;
    version: string;
  }[];
  const versions = new Map<string, string>();
  for (const { id, version } of numbered)
    if (!versions.has(id)) {
      const [major, minor, patch] = version.split(".");
      versions.set(id, `${major}.${minor}.${Number(patch) + 1}`);
    }
  return {
    revision: config.revision,
    origin: config.origin,
    market: config.market ? (JSON.parse(config.market) as MarketplaceInfo) : null,
    force: !!config.force,
    rows,
    history,
    versions,
    plugins: rows
      .filter((r) => r.state === "published" || r.state === "deprecated")
      .map((r) => JSON.parse(r.definition) as Plugin),
    renames: Object.fromEntries(
      rows
        .filter((r) => r.state === "withdrawn" || r.state === "renamed")
        .map((r) => [r.id, r.successor]),
    ),
  };
}

/**
 * The bundles a version was made from: the slug and the source-qualified
 * directory, by which the visibility is kept. The directory is null in a
 * version approved before it was stored.
 */
export type SourceBundles = ReadonlyMap<string, string | null>;

export function sourceBundles(row: Pick<Row, "sources" | "bundles">): SourceBundles {
  const directories = JSON.parse(row.bundles ?? "{}") as Record<string, string>;
  const files = Object.keys(JSON.parse(row.sources) as Record<string, string>);
  const slugs = files.map((file) => file.slice(0, file.indexOf("/")));
  return new Map(slugs.map((slug) => [slug, directories[slug] ?? null]));
}

/** The bundles of one version, which may differ from those of the selected one; null when unknown. */
export function versionBundles(db: DB, id: string, version: string): SourceBundles | null {
  const row = db
    .prepare(`SELECT sources,${bundlesColumn(db)} FROM releases r WHERE id=? AND version=?`)
    .get(id, version) as Pick<Row, "sources" | "bundles"> | undefined;
  return row ? sourceBundles(row) : null;
}

function checked(bytes: Buffer, digest: string) {
  if (!bytes || sha256(bytes) !== digest) reject("Archive digest mismatch");
  return bytes;
}

export function storedArchive(
  db: DB,
  id: string,
  version: string | null,
  kind: "plugin" | "marketplace",
) {
  const row = db
    .prepare(
      `SELECT ${kind === "plugin" ? "r.plugin AS bytes,r.pluginHash AS digest" : "r.marketplace AS bytes,r.marketHash AS digest"}
    FROM releases r JOIN selection s ON r.id=s.id WHERE r.id=? AND r.version=coalesce(?,s.version)
    AND s.state IN ('published','deprecated') AND r.plugin IS NOT NULL`,
    )
    .get(id, version) as { bytes: Buffer; digest: string } | undefined;
  if (!row) return null;
  return checked(row.bytes, row.digest);
}
export function storedCatalog(db: DB) {
  const row = db.prepare("SELECT catalog,digest FROM settings").get() as {
    catalog: Buffer;
    digest: string;
  };
  return checked(row.catalog, row.digest);
}

function rebuild(db: DB, market: MarketplaceInfo, base: string) {
  const { plugins } = releaseView(db);
  const size = db
    .prepare(
      `SELECT coalesce(sum(pluginSize),0) ${selected} WHERE state IN ('published','deprecated')`,
    )
    .pluck()
    .get() as number;
  if (size > maxCatalog) reject("Catalog too large");
  const read = db.prepare("SELECT files,pluginHash FROM releases WHERE id=? AND version=?");
  const files = assembleMarketplace(market, plugins, { base }, (p) => {
    const row = read.get(p.name, p.version) as { files: string; pluginHash: string };
    const contents = JSON.parse(row.files) as Record<string, string>;
    checked(zipFiles(contents), row.pluginHash);
    return contents;
  });
  const bytes = zipFiles(files);
  if (bytes.length > maxCatalog) reject("Catalog too large");
  db.prepare("UPDATE settings SET catalog=?,digest=?").run(bytes, sha256(bytes));
}

export function changeRelease(
  db: DB,
  actor: string,
  base: string,
  expected: number,
  change: Change,
) {
  db.transaction(() => writeChange(db, actor, base, expected, change)).immediate();
}

function writeChange(db: DB, actor: string, base: string, expected: number, change: Change) {
  const view = releaseView(db);
  if (!actor || view.revision !== expected || (view.origin && view.origin !== base))
    reject("Stale review");
  const market =
    view.market ??
    (change.kind === "approve" ? change.market : reject("Approve a release first"));
  const id =
    change.kind === "approve"
      ? change.review.id
      : change.kind === "removal-policy"
        ? null
        : change.id;
  const current = view.rows.find((r) => r.id === id);
  const active = (name: string) => view.plugins.some((p) => p.name === name);
  if (change.kind === "approve") {
    const r = change.review;
    if (
      current?.state === "renamed" ||
      current?.state === "withdrawn" ||
      current?.fingerprint === r.fingerprint ||
      r.version !== (view.versions.get(r.id) ?? "1.0.0") ||
      market.name !== change.market.name
    )
      reject("Stale candidate");
    if (r.plugin.bytes.length > maxArchive || r.marketplace.bytes.length > maxArchive)
      reject("Release too large");
    checked(r.plugin.bytes, r.plugin.sha256);
    checked(r.marketplace.bytes, r.marketplace.sha256);
    const texts = JSON.stringify(r.files);
    db.prepare("INSERT OR IGNORE INTO previews VALUES(?,?)").run(
      r.plugin.sha256,
      sha256(Buffer.from(texts)),
    );
    db.prepare(
      `INSERT INTO releases(id,version,fingerprint,sources,definition,files,plugin,marketplace,pluginHash,marketHash,pluginSize,marketSize,bundles)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(
      r.id,
      r.version,
      r.fingerprint,
      JSON.stringify(r.sourceHashes),
      JSON.stringify(r.definition),
      texts,
      r.plugin.bytes,
      r.marketplace.bytes,
      r.plugin.sha256,
      r.marketplace.sha256,
      r.plugin.bytes.length,
      r.marketplace.bytes.length,
      JSON.stringify(r.sourceBundles),
    );
    db.prepare(
      `INSERT INTO selection VALUES(?,?,'published',NULL) ON CONFLICT(id) DO UPDATE SET version=excluded.version,state='published',successor=NULL`,
    ).run(id, r.version);
    db.prepare("UPDATE settings SET origin=?,market=?").run(base, JSON.stringify(market));
    // Retain historical identities and digests even when the bytes expire.
    db.prepare(
      `UPDATE releases SET files=NULL,plugin=NULL,marketplace=NULL WHERE id=? AND seq NOT IN
         (SELECT seq FROM releases WHERE id=? ORDER BY seq DESC LIMIT 5)`,
    ).run(id, id);
  } else if (change.kind === "removal-policy") {
    db.prepare("UPDATE settings SET force=?").run(Number(change.force));
  } else {
    if (!current || !active(change.id)) return reject("Not published");
    if ("version" in change) {
      if (change.kind === "block") {
        // One bad version leaves, the id and the other versions stay. The
        // bytes go for good, identity and digest remain like after pruning.
        if (change.version === current.version) reject("Activate another version first");
        const gone = db
          .prepare(
            "UPDATE releases SET files=NULL,plugin=NULL,marketplace=NULL WHERE id=? AND version=? AND plugin IS NOT NULL",
          )
          .run(id, change.version);
        if (!gone.changes) reject("Version unavailable");
      } else {
        if (
          !storedArchive(db, change.id, change.version, "plugin") ||
          !storedArchive(db, change.id, change.version, "marketplace")
        )
          reject("Version unavailable");
        db.prepare(
          "UPDATE selection SET version=?,state='published',successor=NULL WHERE id=?",
        ).run(change.version, id);
      }
    } else {
      const target = change.kind === "withdraw" ? null : change.successor;
      if (target !== null && (target === id || !active(target))) reject("Invalid successor");
      if (target !== null && view.rows.find((r) => r.id === target)?.state !== "published")
        reject("Successor deprecated");
      const state =
        change.kind === "withdraw"
          ? "withdrawn"
          : change.kind === "rename"
            ? "renamed"
            : "deprecated";
      db.prepare("UPDATE selection SET state=?,successor=? WHERE id=?").run(state, target, id);
      // Never leave dangling aliases on withdrawal or rename.
      if (state !== "deprecated") {
        db.prepare(
          "UPDATE selection SET successor=?,state=CASE WHEN ? IS NULL THEN 'withdrawn' ELSE state END WHERE successor=? AND state='renamed'",
        ).run(target, target, id);
        db.prepare(
          "UPDATE selection SET successor=?,state=CASE WHEN ? IS NULL THEN 'published' ELSE state END WHERE successor=? AND state='deprecated'",
        ).run(target, target, id);
      }
    }
  }
  rebuild(db, market, base);
  const after = releaseView(db).rows.find((r) => r.id === id);
  // A block names the version that left, every other change the one selected.
  const blocked =
    change.kind === "block"
      ? (db
          .prepare("SELECT version,pluginHash FROM releases WHERE id=? AND version=?")
          .get(id, change.version) as { version: string; pluginHash: string })
      : null;
  db.prepare("INSERT INTO events VALUES(?,?,?,?,?,?,?,?)").run(
    expected + 1,
    actor,
    new Date().toISOString(),
    change.kind,
    id,
    (blocked ?? after)?.version ?? null,
    (blocked ?? after)?.pluginHash ?? null,
    change.kind === "removal-policy" ? String(change.force) : (after?.successor ?? null),
  );
  db.prepare("UPDATE settings SET revision=revision+1").run();
}

/** The approved files of a version by their path, checked against the digest of the approval. */
export function releaseTexts(db: DB, id: string, version: string, digest: string) {
  const row = db
    .prepare("SELECT files FROM releases WHERE id=? AND version=?")
    .get(id, version) as { files: string };
  // The digest of the texts was stored with the approval of this archive.
  const expected = db
    .prepare("SELECT textHash FROM previews WHERE pluginHash=?")
    .pluck()
    .get(digest);
  checked(Buffer.from(row.files), String(expected));
  return JSON.parse(row.files) as Record<string, string>;
}

/** Only render text from the approved snapshot. Bound the total HTML preview size. */
export function releaseFiles(db: DB, id: string, version: string, digest: string) {
  const files = releaseTexts(db, id, version, digest);
  let remaining = 65536;
  return Object.keys(files)
    .sort()
    .map((path) => {
      const body = files[path];
      const preview = body.slice(0, Math.min(8192, remaining));
      remaining -= preview.length;
      return {
        path,
        bytes: Buffer.byteLength(body),
        preview,
        partial: preview.length < body.length,
      };
    });
}
