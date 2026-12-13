import fs from "node:fs";
import path from "node:path";
import { GUEST_OPTIONS, type GuestOption, isGuestOption } from "@okfmono/okf-accounts/roles";

/**
 * What the admin allows a guest beyond reading the bundles: reading the
 * comments and choosing a style variant for oneself (`GUEST_OPTIONS` of
 * `@okfmono/okf-accounts/roles`). The choice stands in `access.json` of the
 * data directory as the list `guests`. Without the file, and for whatever it
 * does not name, a guest may not: only signed-in accounts may, which is the
 * default. A file that cannot be read counts as absent.
 *
 * `configureInstance()` names the directory and hands `readGuestAccess` to
 * `configureGuests()`, so that every check of a permission reads the file
 * and a change applies with the next request.
 */

/** The file in the data directory. */
export const GUEST_ACCESS_FILE = "access.json";

const KEY = Symbol.for("okfmono.next.guest-access");
const slot = globalThis as unknown as Record<symbol, string | undefined>;

/** Names the data directory; null forgets it, for tests. */
export function configureGuestAccess(dataDirectory: string | null): void {
  slot[KEY] = dataDirectory ? path.join(dataDirectory, GUEST_ACCESS_FILE) : undefined;
}

/** What a guest may beyond reading, as the admin chose it; none without a file. */
export function readGuestAccess(): GuestOption[] {
  const file = slot[KEY];
  if (!file) return [];
  try {
    const data = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8")) as unknown;
    const guests =
      data && typeof data === "object" ? (data as { guests?: unknown }).guests : null;
    return Array.isArray(guests) ? GUEST_OPTIONS.filter((o) => guests.includes(o)) : [];
  } catch {
    return [];
  }
}

export class GuestAccessRejected extends Error {}

/** Allows a guest one option or takes it back, and writes the file; returns the new list. */
export function setGuestAccess(option: string, allowed: boolean): GuestOption[] {
  const file = slot[KEY];
  if (!file) throw new GuestAccessRejected("The access of guests is not configured.");
  if (!isGuestOption(option)) throw new GuestAccessRejected(`There is no option "${option}".`);
  const now = new Set(readGuestAccess());
  if (allowed) now.add(option);
  else now.delete(option);
  const guests = GUEST_OPTIONS.filter((o) => now.has(o));
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  const draft = `${file}.${process.pid}.new`;
  fs.writeFileSync(/*turbopackIgnore: true*/ draft, `${JSON.stringify({ guests }, null, 2)}\n`);
  fs.renameSync(/*turbopackIgnore: true*/ draft, file);
  return guests;
}
