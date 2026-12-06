import { timingSafeEqual } from "node:crypto";

/** Compares a presented secret with the expected one in constant time. */
export function secretEquals(presented: string, expected: string): boolean {
  const a = Buffer.from(presented, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** The token of the header `Authorization: Bearer …`, or null. */
export function bearerToken(headers: Headers): string | null {
  const header = headers.get("authorization");
  if (!header) return null;
  const found = header.match(/^Bearer\s+(.+)$/i);
  return found ? found[1].trim() : null;
}
