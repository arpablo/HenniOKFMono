import { type Role, isRole, signsInWithPassword } from "./roles";
import { hashPassword, newId, passwordProblem } from "./secrets";
import { accountsDb, nowIso } from "./store";

/**
 * The accounts: create, list, change, lock and remove them. What changes an
 * account takes the acting account and checks that it may; the functions
 * throw an `AccountError` with a code the application turns into words.
 */

export type Account = {
  id: string;
  login: string;
  name: string;
  role: Role;
  locked: boolean;
  createdAt: string;
};

export const ACCOUNT_ERRORS = [
  "not-allowed",
  "not-found",
  "login-invalid",
  "login-taken",
  "name-invalid",
  "role-invalid",
  "password-short",
  "password-long",
  "password-not-for-agents",
  "last-admin",
  "self",
] as const;
export type AccountErrorCode = (typeof ACCOUNT_ERRORS)[number];

export class AccountError extends Error {
  constructor(readonly code: AccountErrorCode) {
    super(`Account error: ${code}`);
    this.name = "AccountError";
  }
}

/** A login: 2 to 40 letters, digits, `.`, `_` or `-`, starting with a letter or digit. */
export const LOGIN_PATTERN = /^[a-z0-9][a-z0-9._-]{1,39}$/i;
/** The longest display name, in characters. */
export const NAME_MAX = 80;

type Row = {
  id: string;
  login: string;
  name: string;
  role: Role;
  password: string | null;
  locked: number;
  created_at: string;
};

const account = (r: Row): Account => ({
  id: r.id,
  login: r.login,
  name: r.name,
  role: r.role,
  locked: r.locked === 1,
  createdAt: r.created_at,
});

function checkName(name: string): string {
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.length === 0 || [...clean].length > NAME_MAX || /\p{Cc}/u.test(clean)) {
    throw new AccountError("name-invalid");
  }
  return clean;
}

function requireAdmin(actor: Account | null): void {
  if (actor?.role !== "admin" || actor.locked) throw new AccountError("not-allowed");
}

const adminCount = () =>
  (
    accountsDb()
      .prepare("SELECT count(*) AS n FROM account WHERE role = 'admin' AND locked = 0")
      .get() as { n: number }
  ).n;

/** An account by its id, or null. */
export function accountById(id: string): Account | null {
  const row = accountsDb().prepare("SELECT * FROM account WHERE id = ?").get(id) as
    Row | undefined;
  return row ? account(row) : null;
}

/** An account by its login, case ignored, with its stored password; for signing in. */
export function accountRowByLogin(
  login: string,
): (Account & { password: string | null }) | null {
  const row = accountsDb().prepare("SELECT * FROM account WHERE login = ?").get(login) as
    Row | undefined;
  return row ? { ...account(row), password: row.password } : null;
}

/** Every account, by role (admins first) and login. */
export function listAccounts(): Account[] {
  const rows = accountsDb()
    .prepare(
      `SELECT * FROM account ORDER BY CASE role WHEN 'admin' THEN 0 WHEN 'user' THEN 1 ELSE 2 END,
       login COLLATE NOCASE`,
    )
    .all() as Row[];
  return rows.map(account);
}

export type NewAccount = { login: string; name: string; role: Role; password?: string | null };

async function insert(input: NewAccount): Promise<Account> {
  const login = input.login.trim();
  if (!LOGIN_PATTERN.test(login)) throw new AccountError("login-invalid");
  if (!isRole(input.role)) throw new AccountError("role-invalid");
  const name = checkName(input.name);
  let password: string | null = null;
  if (signsInWithPassword(input.role)) {
    const problem = passwordProblem(input.password ?? "");
    if (problem) throw new AccountError(problem);
    password = await hashPassword(input.password!);
  } else if (input.password) {
    throw new AccountError("password-not-for-agents");
  }
  if (accountRowByLogin(login)) throw new AccountError("login-taken");
  const id = newId();
  try {
    accountsDb()
      .prepare(
        "INSERT INTO account (id, login, name, role, password, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(id, login, name, input.role, password, nowIso());
  } catch (error) {
    if (String(error).includes("UNIQUE")) throw new AccountError("login-taken");
    throw error;
  }
  return accountById(id)!;
}

/** Creates an account; only an admin may. A user or admin needs a password, an agent has none. */
export async function createAccount(
  actor: Account | null,
  input: NewAccount,
): Promise<Account> {
  requireAdmin(actor);
  return insert(input);
}

/**
 * Creates the first admin when there is no admin yet, from the configuration
 * of the application; does nothing otherwise. Returns the account it created,
 * or null.
 */
export async function ensureFirstAdmin(input: {
  login: string;
  name?: string;
  password: string;
}): Promise<Account | null> {
  const any = accountsDb().prepare("SELECT 1 FROM account WHERE role = 'admin' LIMIT 1").get();
  if (any) return null;
  return insert({
    login: input.login,
    name: input.name ?? input.login,
    role: "admin",
    password: input.password,
  });
}

function existing(id: string): Account {
  const found = accountById(id);
  if (!found) throw new AccountError("not-found");
  return found;
}

/** Changes the role; an admin may, but not the last one away from admin, and not their own. */
export async function setRole(actor: Account | null, id: string, role: Role): Promise<Account> {
  requireAdmin(actor);
  if (!isRole(role)) throw new AccountError("role-invalid");
  const target = existing(id);
  if (target.id === actor!.id) throw new AccountError("self");
  if (target.role === role) return target;
  if (target.role === "admin" && !target.locked && adminCount() <= 1) {
    throw new AccountError("last-admin");
  }
  const db = accountsDb();
  db.transaction(() => {
    if (role === "agent") {
      // An agent has no password and no session.
      db.prepare("UPDATE account SET role = ?, password = NULL WHERE id = ?").run(role, id);
      db.prepare("DELETE FROM session WHERE account = ?").run(id);
    } else {
      db.prepare("UPDATE account SET role = ? WHERE id = ?").run(role, id);
      // Only an agent holds access tokens.
      db.prepare("DELETE FROM access_token WHERE account = ?").run(id);
    }
  })();
  return existing(id);
}

/** Locks or unlocks an account; a locked one cannot sign in and its tokens stop working. */
export function setLocked(actor: Account | null, id: string, locked: boolean): Account {
  requireAdmin(actor);
  const target = existing(id);
  if (target.id === actor!.id) throw new AccountError("self");
  if (locked && target.role === "admin" && !target.locked && adminCount() <= 1) {
    throw new AccountError("last-admin");
  }
  const db = accountsDb();
  db.transaction(() => {
    db.prepare(
      "UPDATE account SET locked = ?, failures = 0, blocked_until = NULL WHERE id = ?",
    ).run(locked ? 1 : 0, id);
    if (locked) db.prepare("DELETE FROM session WHERE account = ?").run(id);
  })();
  return existing(id);
}

/** Changes the display name; an admin for anyone, an account for itself. */
export function rename(actor: Account | null, id: string, name: string): Account {
  if (!actor || (actor.id !== id && actor.role !== "admin"))
    throw new AccountError("not-allowed");
  existing(id);
  accountsDb().prepare("UPDATE account SET name = ? WHERE id = ?").run(checkName(name), id);
  return existing(id);
}

/**
 * Sets a new password; an admin for any user or admin, an account for itself.
 * Every session of the account ends, except the one named in `keepSession`.
 */
export async function setPassword(
  actor: Account | null,
  id: string,
  password: string,
  keepSessionHash: string | null = null,
): Promise<void> {
  if (!actor || (actor.id !== id && actor.role !== "admin"))
    throw new AccountError("not-allowed");
  const target = existing(id);
  if (!signsInWithPassword(target.role)) throw new AccountError("password-not-for-agents");
  const problem = passwordProblem(password);
  if (problem) throw new AccountError(problem);
  const stored = await hashPassword(password);
  const db = accountsDb();
  db.transaction(() => {
    db.prepare(
      "UPDATE account SET password = ?, failures = 0, blocked_until = NULL WHERE id = ?",
    ).run(stored, id);
    db.prepare("DELETE FROM session WHERE account = ? AND hash IS NOT ?").run(
      id,
      keepSessionHash,
    );
  })();
}

/** Removes an account with its sessions and tokens; an admin may, not their own nor the last admin. */
export function removeAccount(actor: Account | null, id: string): void {
  requireAdmin(actor);
  const target = existing(id);
  if (target.id === actor!.id) throw new AccountError("self");
  if (target.role === "admin" && !target.locked && adminCount() <= 1) {
    throw new AccountError("last-admin");
  }
  accountsDb().prepare("DELETE FROM account WHERE id = ?").run(id);
}
