import { cookies, headers } from "next/headers";
import { type SignedIn, can } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import { knownStyle } from "@okfmono/okf-styles/store";
import { PERSONAL_STYLE_COOKIE, currentStyleId } from "@okfmono/okf-styles/style";

/**
 * The style variant a visitor chose for himself. It stands in the cookie
 * `PERSONAL_STYLE_COOKIE`, in the browser, for guests and accounts alike.
 * It applies only while the visitor has the permission `chooseStyle`
 * (every signed-in user and the admin; a guest when the admin allows it)
 * and while it names a known variant; otherwise the variant for everyone
 * applies. Only the admin changes the variants themselves.
 */

/** The value of the cookie in a `cookie` header, or null. */
export function personalCookie(cookie: string | null | undefined): string | null {
  for (const part of (cookie ?? "").split(";")) {
    const at = part.indexOf("=");
    if (at < 0 || part.slice(0, at).trim() !== PERSONAL_STYLE_COOKIE) continue;
    const value = part.slice(at + 1).trim();
    return value ? value : null;
  }
  return null;
}

/** Whether a visitor may choose a variant for himself. `null` is a guest. */
export function mayChooseStyle(who: SignedIn | null): boolean {
  return can(who?.role ?? null, "chooseStyle");
}

/** The own choice that applies for a visitor, or null. */
export function personalStyleFor(who: SignedIn | null, chosen: string | null): string | null {
  return chosen && mayChooseStyle(who) && knownStyle(chosen) ? currentStyleId(chosen) : null;
}

/** The own choice that applies for a request, or null. */
export async function personalStyleOf(request: Request): Promise<string | null> {
  return personalStyleFor(
    await identify(request),
    personalCookie(request.headers.get("cookie")),
  );
}

/** The own choice that applies for the visitor of a page, or null. */
export async function currentPersonalStyle(): Promise<string | null> {
  const chosen = (await cookies()).get(PERSONAL_STYLE_COOKIE)?.value ?? null;
  if (!chosen) return null;
  return personalStyleFor(await identify(await headers()), chosen);
}
