/**
 * Request limits per minute. Each limit counts the requests of one key (an
 * account, an instance, a user name) in a sliding window of one minute; a
 * request over the limit is refused with HTTP 429 and the seconds until the
 * next one is allowed. The counts live in the memory of the process, on
 * `globalThis`, so that every bundle of a framework such as Next.js counts
 * together; a restart forgets them. That fits one process per instance, as
 * the image of the viewer runs it.
 *
 * The application sets the limits once with `configureLimits()`; until then
 * the defaults apply.
 */

/** The window of every limit. */
export const LIMIT_WINDOW_MS = 60_000;

/** What is limited, and by which key. */
export type LimitName =
  /** Attempts to sign in with a password, per user name (besides the limit per address). */
  | "accountSignIn"
  /** Requests to MCP, per account of an API key. */
  | "mcp"
  /** Requests to MCP without a key (`OKF_MCP_PUBLIC`), per address. */
  | "mcpGuest"
  /** Comments written or changed, per account. */
  | "comments"
  /** Readings of the sources through `POST /sync`, per instance. */
  | "sync"
  /** Uploaded files, per account. */
  | "uploads";

/** The limits per minute when the application sets none. */
export const LIMIT_DEFAULTS: Readonly<Record<LimitName, number>> = {
  accountSignIn: 5,
  mcp: 120,
  mcpGuest: 30,
  comments: 20,
  sync: 5,
  uploads: 10,
};

/** MCP requests of one account that may run at the same time. */
export const MCP_CONCURRENT_DEFAULT = 4;

type Slot = {
  limits: Record<LimitName, number>;
  mcpConcurrent: number;
  hits: Map<string, number[]>;
  running: Map<string, number>;
};

const KEY = Symbol.for("okfmono.accounts.limits");
const slot = ((globalThis as unknown as Record<symbol, Slot>)[KEY] ??= {
  limits: { ...LIMIT_DEFAULTS },
  mcpConcurrent: MCP_CONCURRENT_DEFAULT,
  hits: new Map(),
  running: new Map(),
});

export type LimitsConfig = Partial<Record<LimitName, number>> & { mcpConcurrent?: number };

const valid = (n: number | undefined): n is number => Number.isInteger(n) && (n as number) >= 1;

/** Sets the limits; a missing or invalid value keeps its default. The counts start anew. */
export function configureLimits(config: LimitsConfig = {}): void {
  const limits = { ...LIMIT_DEFAULTS };
  for (const name of Object.keys(LIMIT_DEFAULTS) as LimitName[]) {
    const n = config[name];
    if (valid(n)) limits[name] = n;
  }
  slot.limits = limits;
  slot.mcpConcurrent = valid(config.mcpConcurrent)
    ? config.mcpConcurrent
    : MCP_CONCURRENT_DEFAULT;
  clearLimits();
}

/** The limit per minute that applies now. */
export function limitOf(name: LimitName): number {
  return slot.limits[name];
}

/** Forgets every count; for tests and a new configuration. */
export function clearLimits(): void {
  slot.hits.clear();
  slot.running.clear();
}

/** Allowed, or refused with the whole seconds until the next request is allowed. */
export type LimitResult = { ok: true } | { ok: false; retryAfter: number };

/** Keys beyond which expired windows are dropped. */
const PRUNE_ABOVE = 10_000;

function prune(now: number): void {
  for (const [k, times] of slot.hits) {
    if (times.length === 0 || times[times.length - 1] <= now - LIMIT_WINDOW_MS) {
      slot.hits.delete(k);
    }
  }
}

/** Counts one request of `key` under the limit `name`; a refused request is not counted. */
export function hit(name: LimitName, key: string, now: number = Date.now()): LimitResult {
  const max = slot.limits[name];
  const id = `${name}\u0000${key}`;
  const since = now - LIMIT_WINDOW_MS;
  const times = (slot.hits.get(id) ?? []).filter((t) => t > since);
  if (times.length >= max) {
    slot.hits.set(id, times);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((times[0] - since) / 1000)) };
  }
  times.push(now);
  slot.hits.set(id, times);
  if (slot.hits.size > PRUNE_ABOVE) prune(now);
  return { ok: true };
}

/**
 * Enters one MCP request of `key`: returns the function that leaves it, or
 * null while the account already runs as many as allowed at the same time.
 */
export function enterMcp(key: string): (() => void) | null {
  const n = slot.running.get(key) ?? 0;
  if (n >= slot.mcpConcurrent) return null;
  slot.running.set(key, n + 1);
  let left = false;
  return () => {
    if (left) return;
    left = true;
    const now = (slot.running.get(key) ?? 1) - 1;
    if (now <= 0) slot.running.delete(key);
    else slot.running.set(key, now);
  };
}

/** The answer 429 with `Retry-After`; `body` becomes JSON. */
export function tooManyRequests(
  retryAfter: number,
  body: Record<string, unknown> = { error: "Too many requests. Please wait a moment." },
): Response {
  return Response.json(body, {
    status: 429,
    headers: { "cache-control": "no-store", "retry-after": String(retryAfter) },
  });
}
