import type Database from "better-sqlite3";
import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { accountsDb } from "@okfmono/okf-accounts/users";
import {
  type PlaceIdentity,
  addPlaceColumns,
  addressOf,
  adoptable,
  bundleIdentitiesOf,
  identitiesOf,
  identityOf,
  placeCondition,
  visibleCondition,
  visibleRef,
} from "./places";
import {
  type Comment,
  type CommentKind,
  type CommentState,
  COMMENT_LIMITS,
  CommentRejected,
  type HistoryEntry,
  checkChange,
  checkInput,
} from "./model";

export * from "./model";

/**
 * Comments on the pages of bundles, kept in the database of the accounts.
 * A comment hangs on a page by its lasting identity (`places`), so that it
 * outlives a new index and stays with its bundle when the slugs change; it
 * keeps the address it was written at beside it. On a place of the page it
 * hangs by the element ID the renderer gives it, with the text of the
 * place as excerpt, or on the page as a whole. Its text is plain:
 * an application shows it as text, never as HTML or Markdown.
 *
 * Whoever has the permission `readComments` sees every comment with its
 * replies: every signed-in account, and guests when the admin allows it
 * (`configureGuests()` of `@okfmono/okf-accounts/roles`). Whoever has
 * `comment` writes comments and replies to his own; whoever also has
 * `review` replies to every one, and whoever has `moderate` (the admin)
 * archives and reopens. For a visitor without `readComments` there are no
 * comments. Nothing is removed: a comment is archived.
 *
 * The author is kept as the id of the account and its name at writing,
 * without a foreign key: the accounts' tables belong to the library of the
 * accounts. A comment whose account was removed stays.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS page_comment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bundle TEXT NOT NULL,
  route TEXT NOT NULL,
  page_title TEXT NOT NULL,
  element TEXT NOT NULL,
  kind TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  text TEXT NOT NULL,
  account TEXT NOT NULL,
  account_name TEXT NOT NULL,
  state TEXT NOT NULL,
  created TEXT NOT NULL,
  changed TEXT NOT NULL,
  bundle_ref TEXT NOT NULL DEFAULT '',
  page_ref TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS page_comment_page ON page_comment (bundle, route);
CREATE INDEX IF NOT EXISTS page_comment_changed ON page_comment (changed, id);
CREATE TABLE IF NOT EXISTS page_comment_reply (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  comment INTEGER NOT NULL REFERENCES page_comment (id),
  at TEXT NOT NULL,
  account TEXT NOT NULL,
  account_name TEXT NOT NULL,
  text TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS page_comment_reply_comment ON page_comment_reply (comment);
`;

/**
 * The comments of the earlier, simpler form (table `comment`: one text per
 * page, no place, no state) become open comments on the page as a whole,
 * with their edited time as the last change; then the old table goes.
 */
function migrate(d: Database.Database): void {
  const old = d
    .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'comment'")
    .get();
  if (!old) return;
  d.transaction(() => {
    d.exec(`
      INSERT INTO page_comment (bundle, route, page_title, element, kind, excerpt, text,
        account, account_name, state, created, changed, bundle_ref, page_ref)
      SELECT c.bundle, c.route, c.route, '', 'page', '', c.body, c.author,
        coalesce(substr(a.name, 1, ${COMMENT_LIMITS.name}), ''), 'open', c.created_at,
        coalesce(c.edited_at, c.created_at), 'slug:' || c.bundle, 'route:' || c.route
      FROM comment c LEFT JOIN "user" a ON a.id = c.author
      ORDER BY c.created_at, c.id;
      DROP TABLE comment;
    `);
  })();
}

const ready = new WeakSet<Database.Database>();

async function db(): Promise<Database.Database> {
  const d = await accountsDb();
  if (!ready.has(d)) {
    d.exec(SCHEMA);
    migrate(d);
    addPlaceColumns(d, "page_comment");
    d.exec(
      "CREATE INDEX IF NOT EXISTS page_comment_place ON page_comment (bundle_ref, page_ref)",
    );
    ready.add(d);
  }
  return d;
}

type Row = {
  id: number;
  bundle: string;
  route: string;
  page_title: string;
  element: string;
  kind: string;
  excerpt: string;
  text: string;
  account: string;
  account_name: string;
  state: string;
  created: string;
  changed: string;
  bundle_ref: string;
  page_ref: string;
};

type HistoryRow = { comment: number; at: string; account_name: string; text: string };

const SELECT = "SELECT * FROM page_comment";

function withHistory(d: Database.Database, rows: Row[]): Comment[] {
  if (rows.length === 0) return [];
  const history = new Map<number, HistoryEntry[]>();
  const all = d
    .prepare(
      `SELECT comment, at, account_name, text FROM page_comment_reply
       WHERE comment IN (${rows.map(() => "?").join(",")}) ORDER BY id`,
    )
    .all(...rows.map((r) => r.id)) as HistoryRow[];
  for (const h of all) {
    const list = history.get(h.comment) ?? [];
    list.push({ at: h.at, name: h.account_name, text: h.text });
    history.set(h.comment, list);
  }
  return rows.map((r) => ({
    id: r.id,
    ...addressOf(
      { bundle: r.bundle_ref, page: r.page_ref },
      { bundle: r.bundle, route: r.route },
    ),
    pageTitle: r.page_title,
    element: r.element,
    kind: r.kind as CommentKind,
    excerpt: r.excerpt,
    text: r.text,
    account: r.account,
    name: r.account_name,
    state: r.state === "archived" ? "archived" : "open",
    created: r.created,
    changed: r.changed,
    history: history.get(r.id) ?? [],
  }));
}

/** Whether a visitor sees the comments: every signed-in account, a guest when the admin allows it. */
export function mayRead(actor: SignedIn | null): boolean {
  return can(actor?.role ?? null, "readComments");
}

/** Whether an account may write comments and reply to its own. */
export function mayComment(actor: SignedIn | null): boolean {
  return !!actor && can(actor.role, "comment");
}

/** Whether an account answers every comment, not only its own. */
export function answersAll(actor: SignedIn | null): boolean {
  return mayComment(actor) && can(actor!.role, "review");
}

/** Whether an account archives and reopens comments. */
export function moderates(actor: SignedIn | null): boolean {
  return answersAll(actor) && can(actor!.role, "moderate");
}

/** Whether an account may reply to a comment: its own, or every one when it reviews. */
export function mayAnswer(actor: SignedIn | null, c: Pick<Comment, "account">): boolean {
  return answersAll(actor) || (mayComment(actor) && c.account === actor!.id);
}

export type CommentFilter = {
  /** The comments of one page. */
  page?: { bundle: string; route: string } | null;
  states?: readonly CommentState[] | null;
  /** Only the comments on these bundles, by slug; null for every bundle. */
  bundles?: readonly string[] | null;
  /** Only the comments of this account, by its id. */
  account?: string | null;
};

/** The condition of the comments that match a filter. */
function whereOf(filter: CommentFilter): { sql: string; values: string[] } {
  const where: string[] = [];
  const values: string[] = [];
  if (filter.page) {
    const place = placeCondition(identitiesOf(filter.page.bundle, filter.page.route));
    where.push(place.sql);
    values.push(...place.values);
  }
  if (filter.states && filter.states.length > 0) {
    where.push(`state IN (${filter.states.map(() => "?").join(",")})`);
    values.push(...filter.states);
  }
  if (filter.bundles) {
    // A JSON array keeps the number of parameters at one, however many bundles.
    where.push("bundle_ref IN (SELECT value FROM json_each(?))");
    values.push(JSON.stringify(filter.bundles.flatMap(bundleIdentitiesOf)));
  }
  if (filter.account) {
    where.push("account = ?");
    values.push(filter.account);
  }
  const visible = visibleCondition();
  if (visible) {
    where.push(visible.sql);
    values.push(...visible.values);
  }
  return { sql: where.length ? `WHERE ${where.join(" AND ")}` : "", values };
}

const LATEST_FIRST = "ORDER BY changed DESC, id DESC";

/**
 * The comments that match a filter, the latest change first; none for a
 * visitor who may not read comments.
 */
export async function listComments(
  actor: SignedIn | null,
  filter: CommentFilter = {},
): Promise<Comment[]> {
  if (!mayRead(actor)) return [];
  const d = await db();
  const where = whereOf(filter);
  const rows = d
    .prepare(`${SELECT} ${where.sql} ${LATEST_FIRST}`)
    .all(...where.values) as Row[];
  return withHistory(d, rows);
}

/** One page of the comments that match a filter, and how many match in all. */
export type CommentPage = { total: number; comments: Comment[] };

/**
 * One page of the comments a visitor may see, the latest change first, as
 * `listComments` orders them: the database counts, skips `offset` and takes
 * `limit`, and reads the replies of these comments only.
 */
export async function pageOfComments(
  actor: SignedIn | null,
  filter: CommentFilter,
  { limit, offset }: { limit: number; offset: number },
): Promise<CommentPage> {
  if (!mayRead(actor)) return { total: 0, comments: [] };
  const d = await db();
  const where = whereOf(filter);
  const { total } = d
    .prepare(`SELECT COUNT(*) AS total FROM page_comment ${where.sql}`)
    .get(...where.values) as { total: number };
  const rows = d
    .prepare(`${SELECT} ${where.sql} ${LATEST_FIRST} LIMIT ? OFFSET ?`)
    .all(
      ...where.values,
      Math.max(0, Math.floor(limit)),
      Math.max(0, Math.floor(offset)),
    ) as Row[];
  return { total, comments: withHistory(d, rows) };
}

/**
 * How many open comments a visitor may see on each of these pages, in their
 * order: as many as `listComments` gives for the page and the state open,
 * counted in one query and without their replies. Zeros for a visitor who
 * may not read comments.
 */
export async function countOpenComments(
  actor: SignedIn | null,
  pages: readonly { bundle: string; route: string }[],
): Promise<number[]> {
  const counts = pages.map(() => 0);
  if (pages.length === 0 || !mayRead(actor)) return counts;
  const d = await db();
  // A page may have records under its lasting identity and under its address.
  // One JSON array keeps the number of parameters at one, however many pages.
  const targets = pages.flatMap((p, i) =>
    identitiesOf(p.bundle, p.route).map((id) => [i, id.bundle, id.page]),
  );
  const visible = visibleCondition();
  const rows = d
    .prepare(
      `SELECT target.at, COUNT(*) AS count
       FROM (SELECT value ->> 0 AS at, value ->> 1 AS in_bundle, value ->> 2 AS on_page
             FROM json_each(?)) AS target
       CROSS JOIN page_comment
         ON bundle_ref = target.in_bundle AND page_ref = target.on_page
       WHERE state = 'open' ${visible ? `AND ${visible.sql}` : ""}
       GROUP BY target.at`,
    )
    .all(JSON.stringify(targets), ...(visible?.values ?? [])) as {
    at: number;
    count: number;
  }[];
  for (const r of rows) counts[r.at] = r.count;
  return counts;
}

/** What the comments a visitor may see can be filtered by. */
export type CommentChoices = {
  /** The slugs of the bundles that hold any of them. */
  bundles: string[];
  /** Their authors, each with the name of his latest change. */
  authors: { account: string; name: string }[];
};

/** The bundles and authors of every comment a visitor may see, of every state. */
export async function commentChoices(actor: SignedIn | null): Promise<CommentChoices> {
  if (!mayRead(actor)) return { bundles: [], authors: [] };
  const d = await db();
  const where = whereOf({});
  const refs = d
    .prepare(
      `SELECT bundle_ref, MAX(bundle) AS bundle FROM page_comment ${where.sql} GROUP BY bundle_ref`,
    )
    .all(...where.values) as { bundle_ref: string; bundle: string }[];
  const bundles = [
    ...new Set(
      refs.map(
        (r) =>
          addressOf({ bundle: r.bundle_ref, page: "" }, { bundle: r.bundle, route: "" }).bundle,
      ),
    ),
  ].sort();
  // With MAX, SQLite takes the other columns from the row of the maximum.
  const authors = d
    .prepare(
      `SELECT account, account_name, MAX(changed) AS latest FROM page_comment ${where.sql}
       GROUP BY account ORDER BY account`,
    )
    .all(...where.values) as { account: string; account_name: string }[];
  return {
    bundles,
    authors: authors.map((a) => ({ account: a.account, name: a.account_name })),
  };
}

/** A comment by its number, whoever may see it; null if there is none. */
export async function getComment(id: number): Promise<Comment | null> {
  const d = await db();
  const row = d.prepare(`${SELECT} WHERE id = ?`).get(id) as Row | undefined;
  // A comment on a bundle the reader may not see does not exist for him.
  return row && visibleRef(String(row.bundle_ref)) ? withHistory(d, [row])[0] : null;
}

const FORBIDDEN = () => new CommentRejected(403, "forbidden", "This account does not comment.");
const NONE = () => new CommentRejected(404, "notFound", "This comment does not exist.");

/**
 * Creates a comment. `pageTitle` gives the title of the page from the
 * index, null when there is no such page; the author is the account.
 */
export async function createComment(
  actor: SignedIn | null,
  input: unknown,
  pageTitle: (bundle: string, route: string) => string | null,
  now = new Date(),
): Promise<Comment> {
  if (!mayComment(actor)) throw FORBIDDEN();
  const e = checkInput(input);
  const title = pageTitle(e.bundle, e.route);
  if (title === null) throw new CommentRejected(404, "pageGone", "There is no such page.");
  const d = await db();
  const at = now.toISOString();
  const place: PlaceIdentity = identityOf(e.bundle, e.route);
  const created = d
    .prepare(
      `INSERT INTO page_comment (bundle, route, page_title, element, kind, excerpt, text,
         account, account_name, state, created, changed, bundle_ref, page_ref)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?)`,
    )
    .run(
      e.bundle,
      e.route,
      title,
      e.element,
      e.kind,
      e.excerpt,
      e.text,
      actor!.id,
      actor!.name.slice(0, COMMENT_LIMITS.name),
      at,
      at,
      place.bundle,
      place.page,
    );
  return (await getComment(Number(created.lastInsertRowid)))!;
}

/**
 * A change by a person: a reply, or archiving and reopening by hand. A
 * reply goes to the own comments, or to every one with `review`; another
 * comment does not exist for the account. Archiving needs `moderate`.
 */
export async function changeComment(
  actor: SignedIn | null,
  id: number,
  input: unknown,
  now = new Date(),
): Promise<Comment> {
  if (!mayComment(actor)) throw FORBIDDEN();
  const e = checkChange(input);
  const before = await getComment(id);
  if (!before || !mayRead(actor)) throw NONE();
  if (e.text && !mayAnswer(actor, before)) {
    throw new CommentRejected(403, "forbidden", "Only the author or a reviewer replies.");
  }
  if (e.state !== undefined) {
    if (!moderates(actor)) {
      throw new CommentRejected(403, "forbidden", "Only an admin archives and reopens.");
    }
    if (e.state === before.state) {
      throw new CommentRejected(409, "already", `The comment is ${before.state} already.`);
    }
  }
  const d = await db();
  const at = now.toISOString();
  d.transaction(() => {
    if (e.state !== undefined) {
      d.prepare("UPDATE page_comment SET state = ?, changed = ? WHERE id = ?").run(
        e.state,
        at,
        id,
      );
    }
    if (e.text) {
      d.prepare("UPDATE page_comment SET changed = ? WHERE id = ?").run(at, id);
      d.prepare(
        `INSERT INTO page_comment_reply (comment, at, account, account_name, text)
         VALUES (?, ?, ?, ?, ?)`,
      ).run(id, at, actor!.id, actor!.name.slice(0, COMMENT_LIMITS.name), e.text);
    }
  })();
  return (await getComment(id))!;
}

/** The open comments on another copy of a concept: where it is now and how many. */
export type CopyComments = { bundle: string; route: string; count: number };

/**
 * The open comments a visitor may see on the other copies of the concept
 * of a page: the same id and language in other bundles (OKF Structured
 * Concept Profile, decision 62). A comment stays with the bundle it was
 * written in; a copy only says how many there are. Empty for a page that
 * has no id, and for a visitor who may not read comments.
 */
export async function commentsOnCopies(
  actor: SignedIn | null,
  bundle: string,
  route: string,
): Promise<CopyComments[]> {
  if (!mayRead(actor)) return [];
  const own = identityOf(bundle, route);
  if (!own.page.startsWith("id:")) return [];
  const d = await db();
  const where = ["page_ref = ?", "bundle_ref <> ?", "state = 'open'"];
  const values: string[] = [own.page, own.bundle];
  const visible = visibleCondition();
  if (visible) {
    where.push(visible.sql);
    values.push(...visible.values);
  }
  const rows = d
    .prepare(
      `SELECT bundle_ref, MIN(bundle) AS bundle, MIN(route) AS route, COUNT(*) AS count
       FROM page_comment WHERE ${where.join(" AND ")} GROUP BY bundle_ref`,
    )
    .all(...values) as { bundle_ref: string; bundle: string; route: string; count: number }[];
  return rows
    .map((r) => ({
      ...addressOf({ bundle: r.bundle_ref, page: own.page }, r),
      count: r.count,
    }))
    .filter((r) => r.bundle !== bundle);
}

/**
 * Gives the comments that still hang on the address they were written at
 * their lasting identity, where the resolver knows their bundle now, and
 * those on the route of a page that has an id by now; the
 * number of comments it changed. An application calls it after it built its
 * index.
 */
export async function adoptCommentPlaces(): Promise<number> {
  const d = await db();
  const found = adoptable(d, "page_comment", "id");
  const update = d.prepare("UPDATE page_comment SET bundle_ref = ?, page_ref = ? WHERE id = ?");
  d.transaction(() => {
    for (const f of found) update.run(f.identity.bundle, f.identity.page, f.key);
  })();
  return found.length;
}
