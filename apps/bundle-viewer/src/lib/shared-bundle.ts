import fs from "node:fs";
import path from "node:path";
import type { ScopedBundle } from "@okfmono/okf-index/scope";
import { visibilityKey } from "@okfmono/okf-next/bundle-visibility";
import type { Config } from "./config";
import { writeWhole } from "./store";

/**
 * One bundle that counts for the whole library, and the bundles left out of
 * it, in a file of the data directory: `shared`, the key of a bundle or null,
 * and `exempt`, a list of keys. A key is that of the visibility, the hash of
 * the source-qualified directory, so that the choice survives a new slug.
 * Without the file, or with one that cannot be read, nothing is shared. The
 * index does not depend on it: a change counts at once.
 */

export type SharedBundle = { shared: string | null; exempt: ReadonlySet<string> };

const isKey = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f]{64}$/.test(value);

/** The choice that stands in one file. */
export function sharedBundle(name: string) {
  const fileOf = (config: Config) => path.join(config.data, name);

  const read = (config: Config): SharedBundle => {
    try {
      const data = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ fileOf(config), "utf8"),
      ) as { shared?: unknown; exempt?: unknown } | null;
      return {
        shared: isKey(data?.shared) ? data.shared : null,
        exempt: new Set(Array.isArray(data?.exempt) ? data.exempt.filter(isKey) : []),
      };
    } catch {
      return { shared: null, exempt: new Set() };
    }
  };

  return {
    read,
    /** Writes the choice; false, and nothing written, when a value is no key. */
    set(config: Config, shared: string | null, exempt: readonly string[]): boolean {
      if ((shared !== null && !isKey(shared)) || !exempt.every(isKey)) return false;
      // The shared bundle itself cannot be left out of itself.
      const list = [...new Set(exempt)].filter((key) => key !== shared).sort();
      writeWhole(fileOf(config), `${JSON.stringify({ shared, exempt: list }, null, 2)}\n`);
      return true;
    },
    /** The choice as the index asks for it. */
    choice(config: Config) {
      const { shared, exempt } = read(config);
      if (shared === null) return null;
      return {
        shared: (b: ScopedBundle) => visibilityKey(b.directory) === shared,
        exempt: (b: ScopedBundle) => exempt.has(visibilityKey(b.directory)),
      };
    },
  };
}
