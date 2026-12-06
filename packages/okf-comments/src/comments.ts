import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { accountsDb } from "@okfmono/okf-accounts/users";

/**
 * Comments on the pages of bundles, kept in the database of the accounts.
 * A comment belongs to a page by the slug of its bundle and its route, so
 * that it outlives a new index. The text is plain: an application shows it
 * as text, never as HTML or Markdown.
 *
 * Signed-in users and admins read and write comments (the permission
 * `comment`); a comment is changed or removed by its author, and removed by
 * an admin (`moderate`). Agents and readers who are not signed in see none.
 * The author is kept as the id of the account, without a foreign key: the
 * accounts' tables belong to the library of the accounts. A comment whose
 * account was removed stays, without a name.
 */

/** The longest comment, in characters. */
export const COMMENT_MAX = 4000;

export type Comment = {
  id: string;
  bundle: string;
  route: string;
  /** The id of the account of the author. */
  author: string;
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
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  edited_at TEXT
);
CREATE INDEX IF NOT EXISTS comment_page ON comment (bundle, route, created_at);
`;

const ready = new WeakSet<Database.Database>();

async function db(): Promise<Database.Database> {
  const d = await accountsDb();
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
  author: string;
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

const SELECT = `SELECT c.*, a.name AS author_name FROM comment c LEFT JOIN "user" a ON a.id = c.author`;

/** Whether an account may read and write comments. */
export function mayComment(actor: SignedIn | null): boolean {
  return !!actor && can(actor.role, "comment");
}

/** Whether an account may change a comment (its author) or remove it (its author or an admin). */
export function mayChange(
  actor: SignedIn | null,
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
  constructor(readonly code: "empty" | "too-long" | "not-found" | "not-allowed") {
    super(`Comment error: ${code}`);
    this.name = "CommentError";
  }
}

const now = () => new Date().toISOString();

/** The comments on a page, oldest first; empty for an account that may not read them. */
export async function commentsOn(
  actor: SignedIn | null,
  bundle: string,
  route: string,
): Promise<Comment[]> {
  if (!mayComment(actor)) return [];
  const rows = (await db())
    .prepare(`${SELECT} WHERE c.bundle = ? AND c.route = ? ORDER BY c.created_at, c.id`)
    .all(bundle, route) as Row[];
  return rows.map(comment);
}

/** A comment by its id, or null. */
export async function commentById(id: string): Promise<Comment | null> {
  const row = (await db()).prepare(`${SELECT} WHERE c.id = ?`).get(id) as Row | undefined;
  return row ? comment(row) : null;
}

/** Writes a comment on a page. */
export async function addComment(
  actor: SignedIn | null,
  page: { bundle: string; route: string },
  body: string,
): Promise<Comment> {
  if (!mayComment(actor)) throw new CommentError("not-allowed");
  const id = randomUUID();
  (await db())
    .prepare(
      "INSERT INTO comment (id, bundle, route, author, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(id, page.bundle, page.route, actor!.id, cleanBody(body), now());
  return (await commentById(id))!;
}

/** Changes the text of a comment; only its author may. */
export async function editComment(
  actor: SignedIn | null,
  id: string,
  body: string,
): Promise<Comment> {
  const found = await commentById(id);
  if (!found) throw new CommentError("not-found");
  if (!mayChange(actor, found, "edit")) throw new CommentError("not-allowed");
  (await db())
    .prepare("UPDATE comment SET body = ?, edited_at = ? WHERE id = ?")
    .run(cleanBody(body), now(), id);
  return (await commentById(id))!;
}

/** Removes a comment; its author or an admin may. */
export async function removeComment(actor: SignedIn | null, id: string): Promise<void> {
  const found = await commentById(id);
  if (!found) throw new CommentError("not-found");
  if (!mayChange(actor, found, "remove")) throw new CommentError("not-allowed");
  (await db()).prepare("DELETE FROM comment WHERE id = ?").run(id);
}

/** The number of comments per route of a bundle; for an account that may read them. */
export async function commentCounts(
  actor: SignedIn | null,
  bundle: string,
): Promise<Map<string, number>> {
  if (!mayComment(actor)) return new Map();
  const rows = (await db())
    .prepare("SELECT route, count(*) AS n FROM comment WHERE bundle = ? GROUP BY route")
    .all(bundle) as Array<{ route: string; n: number }>;
  return new Map(rows.map((r) => [r.route, r.n]));
}
