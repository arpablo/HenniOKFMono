import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Account } from "@okfmono/okf-accounts/accounts";
import { type Permission, can } from "@okfmono/okf-accounts/roles";
import { tokenHash } from "@okfmono/okf-accounts/secrets";
import { SESSION_COOKIE, sessionAccount } from "@okfmono/okf-accounts/sessions";
import { signInPath } from "./paths";

/**
 * The session of the request in Next.js: the cookie, the account it names,
 * and the gates of a page. The cookie is HttpOnly and SameSite=Lax, and
 * Secure when the request came over HTTPS (also behind a proxy that says so
 * in `X-Forwarded-Proto`).
 */

/** The session token of the request, or null. */
export async function sessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** The hash of the session of the request, for keeping it when the password changes. */
export async function sessionHash(): Promise<string | null> {
  const token = await sessionToken();
  return token ? tokenHash(token) : null;
}

/** The signed-in account of the request, or null. */
export async function currentAccount(): Promise<Account | null> {
  return sessionAccount(await sessionToken());
}

async function secure(): Promise<boolean> {
  const h = await headers();
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  return proto === "https";
}

export async function setSessionCookie(token: string, expiresAt: number): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: await secure(),
    expires: new Date(expiresAt),
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * The signed-in account, for a page that needs one: without a session the
 * reader goes to sign in and returns to `here`; without the permission the
 * page is not found.
 */
export async function requireAccount(here: string, permission?: Permission): Promise<Account> {
  const account = await currentAccount();
  if (!account) redirect(signInPath(here));
  if (permission && !can(account.role, permission)) notFound();
  return account;
}
