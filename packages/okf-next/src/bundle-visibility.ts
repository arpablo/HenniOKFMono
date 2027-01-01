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
 * `everyone` (guests too), `signed-in` (every signed-in account: users and
 * agents alike) or `admin` (the admins only). A bundle the admin has not
 * set has the default level: `everyone`, so that a new bundle is visible
 * until an admin hides it. With `OKF_VISIBILITY_STRICT=true` the installation is
 * strict: the default is `admin`, and a new bundle stays with the admins
 * until an admin releases it. An admin sees every bundle.
 * The levels stand in `visibility.json` of the data directory, keyed by the
 * hash of the source-qualified directory of a bundle, as `featured.json`
 * keys it, so that a level survives a new slug and no path of the server
 * stands in a form. `holdBack()` makes an exception: a bundle it names, such
 * as one a web service adds by itself, starts with the level `admin` in
 * every installation, until an admin releases it. When the file cannot be read, every bundle is seen by
 * the admins only, strict or not.
 *
 * The file of version 1 named only the levels other than `everyone`, which
 * was then the default. `settleVisibility()` turns it, once, into one of
 * version 2 that names the level of every bundle of the library, so that
 * no bundle a reader saw before disappears, should the installation be
 * strict.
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
 * a forgotten case hides rather than shows. Without a data directory
 * (`configureVisibility` not called, as in the tests of other packages)
 * every bundle is seen.
 */

export const VISIBILITY_FILE = "visibility.json";

/** The version of the file this module writes. */
const VERSION = 2;

/** The levels, from the widest to the narrowest. */
export const VISIBILITY_LEVELS = ["everyone", "signed-in", "admin"] as const;

export type VisibilityLevel = (typeof VISIBILITY_LEVELS)[number];

/** The name of the setting that makes the installation strict. */
export const STRICT_ENV = "OKF_VISIBILITY_STRICT";

/** Whether a value of `OKF_VISIBILITY_STRICT` makes the installation strict: only `true`. */
export function isStrict(value: string | undefined | null): boolean {
  return value?.trim().toLowerCase() === "true";
}

export function isVisibilityLevel(value: unknown): value is VisibilityLevel {
  return VISIBILITY_LEVELS.includes(value as VisibilityLevel);
}

/** The key of a bundle in the file: the hash of its source-qualified directory. */
export function visibilityKey(directory: string): string {
  return createHash("sha256").update(directory).digest("hex");
}

const FILE = Symbol.for("okfmono.next.visibility");
const STRICT = Symbol.for("okfmono.next.visibility.strict");
const fileSlot = globalThis as unknown as Record<symbol, string | undefined>;
const strictSlot = globalThis as unknown as Record<symbol, boolean | undefined>;

/**
 * Names the data directory; null forgets it, for tests. `strict` makes
 * `admin` the default level, as `OKF_VISIBILITY_STRICT=true` asks.
 */
export function configureVisibility(
  dataDirectory: string | null,
  options: { strict?: boolean } = {},
): void {
  fileSlot[FILE] = dataDirectory ? path.join(dataDirectory, VISIBILITY_FILE) : undefined;
  strictSlot[STRICT] = dataDirectory ? options.strict === true : undefined;
  held().clear();
}

/** Whether the installation is strict: a new bundle stays with the admins. */
export function visibilityStrict(): boolean {
  return strictSlot[STRICT] === true;
}

/**
 * The keys of the bundles held back until an admin releases them. A scope
 * asks at every bundle, so that also a request that began before a bundle
 * arrived does not see it.
 */
const HELD = Symbol.for("okfmono.next.visibility.held");
const heldSlot = globalThis as unknown as Record<symbol, Set<string> | undefined>;
const held = () => (heldSlot[HELD] ??= new Set());

/** The level of a bundle the admin has not set: `everyone`, or `admin` when strict. */
export function defaultLevel(): VisibilityLevel {
  return visibilityStrict() ? "admin" : "everyone";
}

type Stored = { version: number; levels: Map<string, VisibilityLevel>; broken?: true } | null;

/**
 * The file as it stands: its version and its levels, null when it is
 * missing, and no levels with `broken` when it cannot be read.
 */
function readFile(): Stored {
  const file = fileSlot[FILE];
  if (!file) return null;
  const broken = {
    version: VERSION,
    levels: new Map<string, VisibilityLevel>(),
    broken: true,
  } as const;
  try {
    if (!fs.existsSync(/*turbopackIgnore: true*/ file)) return null;
    const data = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8")) as unknown;
    if (!data || typeof data !== "object") return broken;
    const { version, bundles } = data as { version?: unknown; bundles?: unknown };
    const levels = new Map<string, VisibilityLevel>();
    if (bundles && typeof bundles === "object") {
      for (const [key, level] of Object.entries(bundles)) {
        if (isVisibilityLevel(level)) levels.set(key, level);
      }
    }
    return { version: typeof version === "number" ? version : 1, levels };
  } catch {
    return broken;
  }
}

/**
 * The levels the file names, by key; empty without a file. A file of
 * version 1 that has not been settled yet keeps its meaning: what it does
 * not name is seen by everyone, until `settleVisibility()` writes it anew.
 */
export function readVisibility(): Map<string, VisibilityLevel> {
  return readFile()?.levels ?? new Map();
}

/** The level of a bundle by its directory, from levels as `readVisibility` gives them. */
export function levelIn(levels: ReadonlyMap<string, VisibilityLevel>, directory: string) {
  const key = visibilityKey(directory);
  return levels.get(key) ?? (held().has(key) ? "admin" : defaultLevel());
}

export class VisibilityRejected extends Error {}

function writeLevels(levels: ReadonlyMap<string, VisibilityLevel>): void {
  const file = fileSlot[FILE];
  if (!file) throw new VisibilityRejected("The visibility of bundles is not configured.");
  const bundles = Object.fromEntries([...levels].sort(([a], [b]) => a.localeCompare(b)));
  fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(file), { recursive: true });
  const draft = `${file}.${process.pid}.new`;
  fs.writeFileSync(
    /*turbopackIgnore: true*/ draft,
    `${JSON.stringify({ version: VERSION, bundles }, null, 2)}\n`,
  );
  fs.renameSync(/*turbopackIgnore: true*/ draft, file);
}

/**
 * Sets the levels of bundles by key and writes the file whole, every level
 * named, `admin` too. Keys of bundles that left the library stay, so that a
 * bundle that comes back keeps its level.
 */
export function setVisibility(changes: ReadonlyMap<string, VisibilityLevel>): void {
  if (!fileSlot[FILE])
    throw new VisibilityRejected("The visibility of bundles is not configured.");
  const levels = readVisibility();
  for (const [key, level] of changes) {
    if (!/^[0-9a-f]{64}$/.test(key)) throw new VisibilityRejected(`"${key}" is no key.`);
    if (!isVisibilityLevel(level)) throw new VisibilityRejected(`"${level}" is no level.`);
    levels.set(key, level);
  }
  writeLevels(levels);
}

/**
 * Holds bundles back, by their source-qualified directories: each one the
 * file does not name gets the level `admin`. A level that was set stays,
 * `everyone` too. The library calls it before the bundles stand in the
 * index. A file that `settleVisibility()` has yet to bring to version 2
 * gets the levels there; one that cannot be read shows them to the admins
 * only and is not overwritten.
 */
export function holdBack(directories: readonly string[]): void {
  if (!fileSlot[FILE]) return;
  for (const directory of directories) held().add(visibilityKey(directory));
  const stored = readFile();
  if (!stored || stored.broken || stored.version < VERSION) return;
  const missing = directories.map(visibilityKey).filter((key) => !stored.levels.has(key));
  if (missing.length === 0) return;
  writeLevels(new Map([...stored.levels, ...missing.map((key) => [key, "admin"] as const)]));
}

/**
 * Brings the file to version 2, once, after the library read its bundles
 * (their source-qualified directories). A file of version 1 comes from the
 * time when `everyone` was the default: each bundle it does not name gets
 * `everyone` now, so that it stays visible, strict or not. Without a file,
 * `earlier` tells whether the library was there before this start (an
 * installation from that time, whose bundles stay visible to everyone too)
 * or is new (its bundles keep the default level). A bundle that is held
 * back gets `admin` either way. A file of version 2 stays as it is.
 */
export function settleVisibility(directories: readonly string[], earlier: boolean): void {
  if (!fileSlot[FILE]) return;
  const stored = readFile();
  if (stored && stored.version >= VERSION) return;
  const levels = new Map(stored?.levels ?? []);
  for (const key of held()) if (!levels.has(key)) levels.set(key, "admin");
  if (stored || earlier) {
    for (const directory of directories) {
      const key = visibilityKey(directory);
      if (!levels.has(key)) levels.set(key, "everyone");
    }
  }
  writeLevels(levels);
}

/** Whether a role sees a bundle of a level. Null is a guest; users and agents are alike. */
export function roleSees(role: Role | null, level: VisibilityLevel): boolean {
  if (level === "everyone" || role === "admin") return true;
  return level === "signed-in" && role !== null;
}

/**
 * The scope of a role, from the file as it is now; null (every bundle) for
 * an admin and without a data directory. Until the file is settled, a file
 * of version 1 keeps `everyone` as the default. A file that cannot be read
 * hides every bundle from all but the admins.
 */
export function scopeOf(role: Role | null): BundleScope | null {
  if (role === "admin" || !fileSlot[FILE]) return null;
  const stored = readFile();
  const levels = stored?.levels ?? new Map<string, VisibilityLevel>();
  const fallback: VisibilityLevel = stored?.broken
    ? "admin"
    : stored && stored.version < VERSION
      ? "everyone"
      : defaultLevel();
  return (b) => {
    const key = visibilityKey(b.directory);
    return roleSees(role, levels.get(key) ?? (held().has(key) ? "admin" : fallback));
  };
}

type Audience = {
  scope: BundleScope | null;
  /** The bundle `leaveOut()` took away. */
  without?: string;
};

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

/**
 * Leaves one more bundle out of everything the request at hand reads, by its
 * source-qualified directory: for a bundle that is there for another one and
 * not to be listed. Calling it again changes nothing.
 */
export function leaveOut(directory: string): void {
  const audience = store().getStore() ?? renderedAudience();
  if (!audience || audience.without === directory) return;
  const { scope } = audience;
  audience.scope = (b) => b.directory !== directory && (scope?.(b) ?? true);
  audience.without = directory;
}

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
