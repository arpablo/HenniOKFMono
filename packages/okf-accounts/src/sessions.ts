import { type Account, accountById, accountRowByLogin } from "./accounts";
import { signsInWithPassword } from "./roles";
import { newToken, tokenHash, verifyPassword } from "./secrets";
import { accountsDb, now } from "./store";

/**
 * Signing in with login and password, and the sessions that follow. The
 * token of a session goes to the browser once, in a cookie the application
 * sets; the database keeps only its hash.
 */

/** The name of the cookie an application keeps the session token in. */
export const SESSION_COOKIE = "okf_session";
/** How long a session lasts. */
export const SESSION_DAYS = 14;
/** After this many failed attempts in a row the login is blocked for a while. */
export const MAX_FAILURES = 10;
/** How long a blocked login waits, in minutes. */
export const BLOCK_MINUTES = 15;

const DAY = 24 * 60 * 60 * 1000;

export type SignInResult =
  | { ok: true; account: Account; token: string; expiresAt: number }
  | { ok: false; reason: "invalid" | "blocked" };

// A hash to compare against when the login is unknown, so that both cases take as long.
const DUMMY =
  "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

/**
 * Checks login and password and opens a session. An unknown login, a wrong
 * password, an agent and a locked account all give "invalid"; too many
 * failures give "blocked" until the block ends.
 */
export async function signIn(login: string, password: string): Promise<SignInResult> {
  const row = accountRowByLogin(login.trim());
  const t = now();
  const db = accountsDb();
  if (row) {
    const { blocked_until } = db
      .prepare("SELECT blocked_until FROM account WHERE id = ?")
      .get(row.id) as { blocked_until: number | null };
    if (blocked_until !== null && blocked_until > t) return { ok: false, reason: "blocked" };
  }
  const matches = await verifyPassword(password, row?.password ?? DUMMY);
  if (!row || !matches || row.locked || !signsInWithPassword(row.role)) {
    if (row) {
      const { failures } = db
        .prepare("UPDATE account SET failures = failures + 1 WHERE id = ? RETURNING failures")
        .get(row.id) as { failures: number };
      if (failures >= MAX_FAILURES) {
        db.prepare("UPDATE account SET failures = 0, blocked_until = ? WHERE id = ?").run(
          t + BLOCK_MINUTES * 60 * 1000,
          row.id,
        );
      }
    }
    return { ok: false, reason: "invalid" };
  }
  const token = newToken("okfs_");
  const expiresAt = t + SESSION_DAYS * DAY;
  db.transaction(() => {
    db.prepare("UPDATE account SET failures = 0, blocked_until = NULL WHERE id = ?").run(
      row.id,
    );
    db.prepare("DELETE FROM session WHERE expires_at <= ?").run(t);
    db.prepare(
      "INSERT INTO session (hash, account, created_at, expires_at) VALUES (?, ?, ?, ?)",
    ).run(tokenHash(token), row.id, t, expiresAt);
  })();
  const account: Account = {
    id: row.id,
    login: row.login,
    name: row.name,
    role: row.role,
    locked: row.locked,
    createdAt: row.createdAt,
  };
  return { ok: true, account, token, expiresAt };
}

/** The account of a session token, or null when it is unknown, over, or the account is locked. */
export function sessionAccount(token: string | null | undefined): Account | null {
  if (!token) return null;
  const row = accountsDb()
    .prepare("SELECT account, expires_at FROM session WHERE hash = ?")
    .get(tokenHash(token)) as { account: string; expires_at: number } | undefined;
  if (!row || row.expires_at <= now()) return null;
  const account = accountById(row.account);
  if (!account || account.locked || !signsInWithPassword(account.role)) return null;
  return account;
}

/** Ends the session of a token. */
export function signOut(token: string | null | undefined): void {
  if (token) accountsDb().prepare("DELETE FROM session WHERE hash = ?").run(tokenHash(token));
}
