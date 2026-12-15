import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { cache } from "react";
import type { Role, SignedIn } from "@okfmono/okf-accounts/roles";
import { type BundleScope, configureScope } from "@okfmono/okf-index/scope";
import { identify } from "@okfmono/okf-accounts/users";
import { currentVisitor } from "./session";

/**
 * Who sees which bundle. The admin gives each bundle one of three levels:
 * `everyone` (guests too, the default), `signed-in` (every signed-in
 * account: users and agents alike) or `admin` (the admins only). An admin
 * sees every bundle. The levels stand in `visibility.json` of the data
 * directory, keyed by the hash of the source-qualified directory of a
 * bundle, as `featured.json` keys it, so that a level survives a new slug
 * and no path of the server stands in a form. A bundle the file does not
 * name is seen by everyone; a file that cannot be read counts as absent.
 *
 * The level becomes a scope of `@okfmono/okf-index/scope` per request: the
 * index then leaves a hidden bundle out of every list, search, page, file,
 * graph and tool, as if it were not in the library. Where the request
 * comes from decides how the scope is found:
 *
 * - A page (a server component) calls `establishAudience()` before it reads;
 *   `loadLibrary` of the application does so. The scope is kept for the
 *   request in a `cache` of React.
 * - A route or a server action runs its work in `asVisitor()` with the
 *   account of the request.
 * - The work of the library itself, reading the sources and building the
 *   index, runs in `asLibrary()`, which sees every bundle.
 *
 * Whatever reads the index outside of these sees what a guest sees, so that
 * a forgotten case hides rather than shows.
 */

export const VISIBILITY_FILE = "visibility.json";

/** The levels, from the widest to the narrowest. */
export const VISIBILITY_LEVELS = ["everyone", "signed-in", "admin"] as const;

export type VisibilityLevel = (typeof VISIBILITY_LEVELS)[number];

export function isVisibilityLevel(value: unknown): value is VisibilityLevel {
  return VISIBILITY_LEVELS.includes(value as VisibilityLevel);
}

/** The key of a bundle in the file: the hash of its source-qualified directory. */
export function visibilityKey(directory: string): string {
  return createHash("sha256").update(directory).digest("hex");
}

const FILE = Symbol.for("okfmono.next.visibility");
const fileSlot = globalThis as unknown as Record<symbol, string | undefined>;

/** Names the data directory; null forgets it, for tests. */
export function configureVisibility(dataDirectory: string | null): void {
  fileSlot[FILE] = dataDirectory ? path.join(dataDirectory, VISIBILITY_FILE) : undefined;
}

/** The levels other than `everyone`, by key; empty without a file. */
export function readVisibility(): Map<string, VisibilityLevel> {
  const file = fileSlot[FILE];
  const levels = new Map<string, VisibilityLevel>();
  if (!file) return levels;
  try {
    const data = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8")) as unknown;
    const bundles =
      data && typeof data === "object" ? (data as { bundles?: unknown }).bundles : null;
    if (bundles && typeof bundles === "object") {
      for (const [key, level] of Object.entries(bundles)) {
        if (isVisibilityLevel(level) && level !== "everyone") levels.set(key, level);
      }
    }
  } catch {
    // A missing or broken file hides nothing.
  }
  return levels;
}

export class VisibilityRejected extends Error {}

/**
 * Sets the levels of bundles by key and writes the file whole; `everyone`
 * takes a bundle out of the file. Keys of bundles that left the library
 * stay, so that a bundle that comes back keeps its level.
 */
export function setVisibility(changes: ReadonlyMap<string, VisibilityLevel>): void {
  const file = fileSlot[FILE];
  if (!file) throw new VisibilityRejected("The visibility of bundles is not configured.");
  const levels = readVisibility();
  for (const [key, level] of changes) {
    if (!/^[0-9a-f]{64}$/.test(key)) throw new VisibilityRejected(`"${key}" is no key.`);
    if (!isVisibilityLevel(level)) throw new VisibilityRejected(`"${level}" is no level.`);
    if (level === "everyone") levels.delete(key);
    else levels.set(key, level);
  }
  const bundles = Object.fromEntries([...levels].sort(([a], [b]) => a.localeCompare(b)));
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  const draft = `${file}.${process.pid}.new`;
  fs.writeFileSync(
    /*turbopackIgnore: true*/ draft,
    `${JSON.stringify({ bundles }, null, 2)}\n`,
  );
  fs.renameSync(/*turbopackIgnore: true*/ draft, file);
}

/** Whether a role sees a bundle of a level. Null is a guest; users and agents are alike. */
export function roleSees(role: Role | null, level: VisibilityLevel): boolean {
  if (level === "everyone" || role === "admin") return true;
  return level === "signed-in" && role !== null;
}

/** The scope of a role, from the file as it is now; null (every bundle) for an admin. */
export function scopeOf(role: Role | null): BundleScope | null {
  if (role === "admin") return null;
  const levels = readVisibility();
  if (levels.size === 0) return null;
  return (b) => roleSees(role, levels.get(visibilityKey(b.directory)) ?? "everyone");
}

type Audience = { scope: BundleScope | null };

const STORE = Symbol.for("okfmono.next.audience");
const storeSlot = globalThis as unknown as Record<
  symbol,
  AsyncLocalStorage<Audience> | undefined
>;
const store = () => (storeSlot[STORE] ??= new AsyncLocalStorage<Audience>());

/** The scope a page found for its request; outside a render of React a new, empty one. */
const rendering = cache((): { audience?: Audience } => ({}));

/**
 * Next.js loads this module once per bundle, each with its own React. Only
 * the copy of the pages has the `cache` of a render, so every copy adds its
 * own, and the index asks each of them.
 */
const RENDERINGS = Symbol.for("okfmono.next.audience.renderings");
const renderingSlot = globalThis as unknown as Record<
  symbol,
  Set<() => { audience?: Audience }> | undefined
>;
(renderingSlot[RENDERINGS] ??= new Set()).add(rendering);

function renderedAudience(): Audience | undefined {
  for (const r of renderingSlot[RENDERINGS] ?? []) {
    const audience = r().audience;
    if (audience) return audience;
  }
  return undefined;
}

/**
 * Tells the index to ask for the scope of the request at hand. The
 * application calls it once, before the index is read.
 */
export function installAudience(): void {
  configureScope(() => {
    const own = store().getStore() ?? renderedAudience();
    return own ? own.scope : guestScope();
  });
}

/**
 * The scope of a guest outside of a request, kept for a second: the index
 * asks for it at every row it reads, and a new function each time would
 * work the hidden bundles out each time.
 */
let guest: { at: number; scope: BundleScope | null } | null = null;
function guestScope(): BundleScope | null {
  const now = Date.now();
  if (!guest || now - guest.at > 1000) guest = { at: now, scope: scopeOf(null) };
  return guest.scope;
}

/**
 * For a page: finds the account of the request and keeps its scope for the
 * rest of the render. Once per request; the visitor, or null for a guest.
 */
export const establishAudience = cache(async (): Promise<SignedIn | null> => {
  // Outside of a request, as in a test, the visitor is a guest.
  const who = await currentVisitor().catch(() => null);
  rendering().audience = { scope: scopeOf(who?.role ?? null) };
  return who;
});

/** Runs work with the scope of an account; null is a guest. */
export function asVisitor<T>(who: SignedIn | null, work: () => T): T {
  return store().run({ scope: scopeOf(who?.role ?? null) }, work);
}

/** Runs work with the scope of the account of the request, for a route or a server action. */
export async function asRequest<T>(work: () => Promise<T>): Promise<T> {
  return asVisitor(await currentVisitor(), work);
}

/** Runs the work of the library, which sees every bundle. */
export function asLibrary<T>(work: () => T): T {
  return store().run({ scope: null }, work);
}

type Handler<C extends unknown[]> = (request: Request, ...rest: C) => Promise<Response>;

/**
 * The handlers of a route, each run with the scope of the account that
 * sends the request: its session or its API key, else a guest.
 */
export function scopedRoute<H extends Record<string, Handler<never[]>>>(handlers: H): H {
  const out: Record<string, Handler<never[]>> = {};
  for (const [method, handler] of Object.entries(handlers)) {
    out[method] = async (request, ...rest) =>
      asVisitor(await identify(request).catch(() => null), () => handler(request, ...rest));
  }
  return out as H;
}
