import { accountsDb } from "@okfmono/okf-accounts/users";
import { addressOf, identityOf, visibleRef } from "@okfmono/okf-comments/places";
import { mayRate } from "@okfmono/okf-comments/ratings";
import { pageByRoute } from "@okfmono/okf-index/read";
import { currentVisitor } from "@okfmono/okf-next/session";
import { pageAddress } from "./addresses";
import { ensureInstance } from "./instance";
import { bundleOf, type Loaded, loadLibrary } from "./load";

const ready = new WeakSet<object>();

/** Derive ownership on each request, including every server action. */
export async function reader() {
  await ensureInstance();
  const who = await currentVisitor();
  if (!who || !mayRate(who)) return null;
  const db = await accountsDb();
  if (!ready.has(db)) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS reading_opt_in (
        account TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS reading_entry (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        account TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
        kind TEXT NOT NULL CHECK(kind IN ('saved','recent')),
        bundle_ref TEXT NOT NULL, page_ref TEXT NOT NULL,
        bundle TEXT NOT NULL, route TEXT NOT NULL, title TEXT NOT NULL,
        UNIQUE(account, kind, bundle_ref, page_ref)
      );
      CREATE INDEX IF NOT EXISTS reading_order ON reading_entry(account,kind,id);
    `);
    db.transaction(() => {
      if (
        !db
          .prepare("SELECT 1 FROM pragma_table_info('reading_entry') WHERE name='section'")
          .get()
      ) {
        db.exec("ALTER TABLE reading_entry ADD COLUMN section TEXT");
      }
    }).immediate();
    ready.add(db);
  }
  const account = who.id;
  const enabled = () =>
    !!db.prepare("SELECT 1 FROM reading_opt_in WHERE account = ?").get(account);
  return { db, account, enabled, admin: who.role === "admin" };
}

export async function readingState(bundle: string, route: string) {
  const owner = await reader();
  if (!owner) return null;
  const ref = identityOf(bundle, route);
  const saved = !!owner.db
    .prepare(
      "SELECT 1 FROM reading_entry WHERE account=? AND kind='saved' AND bundle_ref=? AND page_ref=?",
    )
    .get(owner.account, ref.bundle, ref.page);
  return { saved, enabled: owner.enabled(), admin: owner.admin };
}

export async function recordPage(
  bundle: string,
  route: string,
  kind: "saved" | "recent" | "remove",
) {
  if (typeof bundle !== "string" || typeof route !== "string") return false;
  const owner = await reader();
  if (!owner) return false;
  const { db, account, enabled } = owner;
  const loaded = await loadLibrary();
  const page = bundleOf(loaded, bundle) && pageByRoute(bundle, route);
  if (!page) return false;
  const ref = identityOf(bundle, route);
  return db.transaction(() => {
    if (kind === "remove") {
      db.prepare(
        "DELETE FROM reading_entry WHERE account=? AND kind='saved' AND bundle_ref=? AND page_ref=?",
      ).run(account, ref.bundle, ref.page);
      return true;
    }
    if (kind === "recent" && !enabled()) return false;
    const result = db
      .prepare(
        "INSERT OR REPLACE INTO reading_entry(account,kind,bundle_ref,page_ref,bundle,route,title) VALUES(?,?,?,?,?,?,?)",
      )
      .run(account, kind, ref.bundle, ref.page, bundle, route, page.title);
    if (kind === "recent")
      db.prepare(
        "DELETE FROM reading_entry WHERE id IN (SELECT id FROM reading_entry WHERE account=? AND kind='recent' ORDER BY id DESC LIMIT -1 OFFSET 50)",
      ).run(account);
    return Number(result.lastInsertRowid);
  })();
}

type Row = {
  section: string | null;
  id: number;
  bundle: string;
  route: string;
  bundle_ref: string;
  page_ref: string;
  title: string;
};

export async function readingLists(loaded: Loaded) {
  const owner = await reader();
  if (!owner) return null;
  function resolve(row: Row) {
    const { bundle, route } = addressOf({ bundle: row.bundle_ref, page: row.page_ref }, row);
    const source = bundleOf(loaded, bundle);
    const page = source && pageByRoute(bundle, route);
    const ref = identityOf(bundle, route);
    if (!page || ref.bundle !== row.bundle_ref || ref.page !== row.page_ref)
      return { id: row.id, bundle, title: row.title, context: row.bundle, href: null };
    return {
      id: row.id,
      bundle,
      title: page.title,
      context: source.title,
      href: pageAddress(bundle, route, row.section),
    };
  }
  const list = (kind: string) =>
    (
      owner.db
        .prepare("SELECT * FROM reading_entry WHERE account=? AND kind=? ORDER BY id DESC")
        .all(owner.account, kind) as Row[]
    )
      // An entry of a bundle the admin hid from the account stays stored, unseen.
      .filter((row) => visibleRef(row.bundle_ref))
      .map(resolve);
  return { saved: list("saved"), recent: list("recent"), enabled: owner.enabled() };
}
