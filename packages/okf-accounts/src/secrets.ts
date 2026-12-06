import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/**
 * Passwords and tokens. A password is kept as an scrypt hash with its own
 * salt; a session or access token is random, handed out once, and kept only
 * as its SHA-256.
 */

/** The shortest and the longest password, in characters. */
export const PASSWORD_LENGTH = { min: 12, max: 200 } as const;

/** The cost of scrypt: 16 MiB of memory per hash. */
const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 } as const;

function derive(password: string, salt: Buffer, n: number, r: number, p: number) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFC"), salt, SCRYPT.keylen, { N: n, r, p }, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );
}

/** Why a password is not accepted, or null. */
export function passwordProblem(password: string): "password-short" | "password-long" | null {
  const length = [...password].length;
  if (length < PASSWORD_LENGTH.min) return "password-short";
  if (length > PASSWORD_LENGTH.max) return "password-long";
  return null;
}

/** The stored form of a password: `scrypt$N$r$p$salt$hash`, salt and hash in base64url. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, SCRYPT.N, SCRYPT.r, SCRYPT.p);
  return [
    "scrypt",
    SCRYPT.N,
    SCRYPT.r,
    SCRYPT.p,
    salt.toString("base64url"),
    key.toString("base64url"),
  ].join("$");
}

/** Whether a password matches its stored form; false for a malformed one. */
export async function verifyPassword(
  password: string,
  stored: string | null,
): Promise<boolean> {
  const parts = stored?.split("$") ?? [];
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [n, r, p] = parts.slice(1, 4).map(Number);
  if (![n, r, p].every((v) => Number.isInteger(v) && v > 0) || n > 2 ** 20) return false;
  const expected = Buffer.from(parts[5], "base64url");
  if (expected.length !== SCRYPT.keylen) return false;
  const key = await derive(password, Buffer.from(parts[4], "base64url"), n, r, p);
  return timingSafeEqual(key, expected);
}

/** A random token with a prefix that names its kind, 32 bytes in base64url. */
export function newToken(prefix: string): string {
  return `${prefix}${randomBytes(32).toString("base64url")}`;
}

/** The SHA-256 of a token, in hex: the only form a token is kept in. */
export function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** A random id of 16 bytes in hex. */
export function newId(): string {
  return randomBytes(16).toString("hex");
}
