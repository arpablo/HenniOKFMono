import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { type Permission, type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import { signInPath } from "./paths";

/** Who calls the page, or null for a guest. */
export async function currentVisitor(): Promise<SignedIn | null> {
  return identify(await headers());
}

/**
 * For pages that require signing in: a guest goes to the page to sign in and
 * comes back afterwards; whoever lacks the permission goes to the start page.
 */
export async function pageRequires(permission: Permission, back: string): Promise<SignedIn> {
  const who = await currentVisitor();
  if (!who) redirect(signInPath(back));
  if (!can(who.role, permission)) redirect("/");
  return who;
}
