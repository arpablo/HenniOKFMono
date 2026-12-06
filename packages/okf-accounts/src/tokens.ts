import { type Account, AccountError, accountById } from "./accounts";
import { can } from "./roles";
import { newId, newToken, tokenHash } from "./secrets";
import { accountsDb, nowIso } from "./store";

/**
 * The access tokens of agents. An admin issues one for an agent account;
 * the token is shown once and kept only as its hash. An agent sends it as
 * `Authorization: Bearer <token>` to the MCP endpoint.
 */

/** The prefix of an access token, so that it can be recognised in a leak. */
export const TOKEN_PREFIX = "okfa_";
/** The longest name of a token, in characters. */
export const TOKEN_NAME_MAX = 60;

export type AccessToken = {
  id: string;
  account: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
};

type Row = {
  id: string;
  account: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
};

const token = (r: Row): AccessToken => ({
  id: r.id,
  account: r.account,
  name: r.name,
  createdAt: r.created_at,
  lastUsedAt: r.last_used_at,
});

function requireAdmin(actor: Account | null): void {
  if (actor?.role !== "admin" || actor.locked) throw new AccountError("not-allowed");
}

/** Issues a token for an agent account; returns its record and, this once, the token itself. */
export function issueToken(
  actor: Account | null,
  accountId: string,
  name: string,
): { record: AccessToken; token: string } {
  requireAdmin(actor);
  const target = accountById(accountId);
  if (!target) throw new AccountError("not-found");
  if (target.role !== "agent") throw new AccountError("role-invalid");
  const clean = name.trim().replace(/\s+/g, " ") || "token";
  if ([...clean].length > TOKEN_NAME_MAX) throw new AccountError("name-invalid");
  const value = newToken(TOKEN_PREFIX);
  const id = newId();
  accountsDb()
    .prepare(
      "INSERT INTO access_token (id, account, name, hash, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .run(id, accountId, clean, tokenHash(value), nowIso());
  return { record: tokensOf(actor, accountId).find((t) => t.id === id)!, token: value };
}

/** The tokens of an account, newest first; for an admin. */
export function tokensOf(actor: Account | null, accountId: string): AccessToken[] {
  requireAdmin(actor);
  const rows = accountsDb()
    .prepare("SELECT * FROM access_token WHERE account = ? ORDER BY created_at DESC, id")
    .all(accountId) as Row[];
  return rows.map(token);
}

/** Revokes a token. */
export function revokeToken(actor: Account | null, id: string): void {
  requireAdmin(actor);
  const result = accountsDb().prepare("DELETE FROM access_token WHERE id = ?").run(id);
  if (result.changes === 0) throw new AccountError("not-found");
}

/**
 * The agent of an access token, or null when the token is unknown, the
 * account is locked or no longer an agent. Notes when the token was used.
 */
export function agentOfToken(
  value: string | null | undefined,
): { account: Account; tokenId: string } | null {
  if (!value || !value.startsWith(TOKEN_PREFIX)) return null;
  const row = accountsDb()
    .prepare("SELECT id, account FROM access_token WHERE hash = ?")
    .get(tokenHash(value)) as { id: string; account: string } | undefined;
  if (!row) return null;
  const account = accountById(row.account);
  if (!account || account.locked || !can(account.role, "use-mcp")) return null;
  accountsDb()
    .prepare("UPDATE access_token SET last_used_at = ? WHERE id = ?")
    .run(nowIso(), row.id);
  return { account, tokenId: row.id };
}
