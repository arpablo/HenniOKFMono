/**
 * The three roles of an account and what each may do. Pure: no import, so a
 * component in the browser may use it.
 *
 * - `user` reads and comments.
 * - `admin` does what a user does, removes any comment, and manages the
 *   accounts: creates users, admins and agents, changes their role, locks
 *   them, sets passwords and issues the access tokens of agents.
 * - `agent` signs in nowhere; it reaches the content over MCP with an access
 *   token.
 */

export const ROLES = ["user", "admin", "agent"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS = ["comment", "moderate", "manage-accounts", "use-mcp"] as const;
export type Permission = (typeof PERMISSIONS)[number];

const GRANTS: Record<Role, readonly Permission[]> = {
  user: ["comment"],
  admin: ["comment", "moderate", "manage-accounts"],
  agent: ["use-mcp"],
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/** Whether a role holds a permission; no role (signed out) holds none. */
export function can(role: Role | null | undefined, permission: Permission): boolean {
  return role ? GRANTS[role].includes(permission) : false;
}

/** Whether accounts of a role sign in with a password; agents use access tokens instead. */
export function signsInWithPassword(role: Role): boolean {
  return role !== "agent";
}
