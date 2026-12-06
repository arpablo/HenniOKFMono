import type Database from "better-sqlite3";
import { type Account, AccountError } from "@okfmono/okf-accounts/accounts";
import { can } from "@okfmono/okf-accounts/roles";
import { newId } from "@okfmono/okf-accounts/secrets";
import { accountsDb, nowIso } from "@okfmono/okf-accounts/store";

/**
 * Comments on the pages of bundles, kept in the database of the accounts.
 * A comment belongs to a page by the slug of its bundle and its route, so
 * that it outlives a new index. The text is plain: an application shows it
 * as text, never as HTML or Markdown.
 *
 * Signed-in users and admins read and write comments; a comment is changed
 * or removed by its author, and removed by an admin. Agents and readers who
 * are not signed in see none.
 */

/** The longest comment, in characters. */
export const COMMENT_MAX = 4000;

export type Comment = {
  id: string;
  bundle: string;
  route: string;
  /** The id of the author, or null when the account was removed. */
  author: string | null;
  /** The name of the author, or null when the account was removed. */
  authorName: string | null;
  body: string;
  createdAt: string;
  editedAt: string | null;
};

const SCHEMA = `
CREATE TABLE IF NOT EXISTS comment (
  id TEXT PRIMARY KEY,
  bundle TEXT NOT NULL,
  route TEXT NOT NULL,
  author TEXT REFERENCES account (id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  edited_at TEXT
);
CREATE INDEX IF NOT EXISTS comment_page ON comment (bundle, route, created_at);
`;

const ready = new WeakSet<Database.Database>();

function db(): Database.Database {
  const d = accountsDb();
  if (!ready.has(d)) {
    d.exec(SCHEMA);
    ready.add(d);
  }
  return d;
}

type Row = {
  id: string;
  bundle: string;
  route: string;
  author: string | null;
  author_name: string | null;
  body: string;
  created_at: string;
  edited_at: string | null;
};

const comment = (r: Row): Comment => ({
  id: r.id,
  bundle: r.bundle,
  route: r.route,
  author: r.author,
  authorName: r.author_name,
  body: r.body,
  createdAt: r.created_at,
  editedAt: r.edited_at,
});

const SELECT = `SELECT c.*, a.name AS author_name FROM comment c LEFT JOIN account a ON a.id = c.author`;

/** Whether an account may read and write comments. */
export function mayComment(actor: Account | null): boolean {
  return !!actor && !actor.locked && can(actor.role, "comment");
}

/** Whether an account may change a comment (its author) or remove it (its author or an admin). */
export function mayChange(
  actor: Account | null,
  c: Comment,
  action: "edit" | "remove",
): boolean {
  if (!mayComment(actor)) return false;
  if (c.author === actor!.id) return true;
  return action === "remove" && can(actor!.role, "moderate");
}

function cleanBody(body: string): string {
  // Line ends become \n; other control characters but tab go.
  const clean = body
    .replace(/\r\n?/g, "\n")
    .replace(/[^\P{Cc}\n\t]/gu, "")
    .trim();
  if (clean.length === 0) throw new CommentError("empty");
  if ([...clean].length > COMMENT_MAX) throw new CommentError("too-long");
  return clean;
}

export class CommentError extends Error {
  constructor(readonly code: "empty" | "too-long" | "not-found") {
    super(`Comment error: ${code}`);
    this.name = "CommentError";
  }
}

/** The comments on a page, oldest first; empty for an account that may not read them. */
export function commentsOn(actor: Account | null, bundle: string, route: string): Comment[] {
  if (!mayComment(actor)) return [];
  const rows = db()
    .prepare(`${SELECT} WHERE c.bundle = ? AND c.route = ? ORDER BY c.created_at, c.id`)
    .all(bundle, route) as Row[];
  return rows.map(comment);
}

/** A comment by its id, or null. */
export function commentById(id: string): Comment | null {
  const row = db().prepare(`${SELECT} WHERE c.id = ?`).get(id) as Row | undefined;
  return row ? comment(row) : null;
}

/** Writes a comment on a page. */
export function addComment(
  actor: Account | null,
  page: { bundle: string; route: string },
  body: string,
): Comment {
  if (!mayComment(actor)) throw new AccountError("not-allowed");
  const id = newId();
  db()
    .prepare(
      "INSERT INTO comment (id, bundle, route, author, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(id, page.bundle, page.route, actor!.id, cleanBody(body), nowIso());
  return commentById(id)!;
}

/** Changes the text of a comment; only its author may. */
export function editComment(actor: Account | null, id: string, body: string): Comment {
  const found = commentById(id);
  if (!found) throw new CommentError("not-found");
  if (!mayChange(actor, found, "edit")) throw new AccountError("not-allowed");
  db()
    .prepare("UPDATE comment SET body = ?, edited_at = ? WHERE id = ?")
    .run(cleanBody(body), nowIso(), id);
  return commentById(id)!;
}

/** Removes a comment; its author or an admin may. */
export function removeComment(actor: Account | null, id: string): void {
  const found = commentById(id);
  if (!found) throw new CommentError("not-found");
  if (!mayChange(actor, found, "remove")) throw new AccountError("not-allowed");
  db().prepare("DELETE FROM comment WHERE id = ?").run(id);
}

/** The number of comments per route of a bundle; for an account that may read them. */
export function commentCounts(actor: Account | null, bundle: string): Map<string, number> {
  if (!mayComment(actor)) return new Map();
  const rows = db()
    .prepare("SELECT route, count(*) AS n FROM comment WHERE bundle = ? GROUP BY route")
    .all(bundle) as Array<{ route: string; n: number }>;
  return new Map(rows.map((r) => [r.route, r.n]));
}
