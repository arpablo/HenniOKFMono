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
    // Only the kind 'recent' is written; 'saved' held the bookmarks of an
    // earlier version, which stay stored and are no longer read.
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

export async function readingState() {
  const owner = await reader();
  if (!owner) return null;
  return { enabled: owner.enabled(), admin: owner.admin };
}

/** Records a visit in the reading history, when the account enabled it. */
export async function recordPage(bundle: string, route: string) {
  if (typeof bundle !== "string" || typeof route !== "string") return false;
  const owner = await reader();
  if (!owner) return false;
  const { db, account, enabled } = owner;
  const loaded = await loadLibrary();
  const page = bundleOf(loaded, bundle) && pageByRoute(bundle, route);
  if (!page) return false;
  const ref = identityOf(bundle, route);
  return db.transaction(() => {
    if (!enabled()) return false;
    const result = db
      .prepare(
        "INSERT OR REPLACE INTO reading_entry(account,kind,bundle_ref,page_ref,bundle,route,title) VALUES(?,'recent',?,?,?,?,?)",
      )
      .run(account, ref.bundle, ref.page, bundle, route, page.title);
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
  const recent = (
    owner.db
      .prepare("SELECT * FROM reading_entry WHERE account=? AND kind='recent' ORDER BY id DESC")
      .all(owner.account) as Row[]
  )
    // An entry of a bundle the admin hid from the account stays stored, unseen.
    .filter((row) => visibleRef(row.bundle_ref))
    .map(resolve);
  return { recent, enabled: owner.enabled() };
}
