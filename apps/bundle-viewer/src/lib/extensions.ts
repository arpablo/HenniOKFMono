import fs from "node:fs";
import path from "node:path";
import {
  type ExtensionId,
  type ExtensionSet,
  ALL_EXTENSIONS,
  EXTENSION_IDS,
  extensionList,
  isExtensionId,
} from "@okfmono/okf/extensions";
import { type Config, readConfig } from "./config";

/**
 * The extensions of this instance: which parts of the register of
 * `@okfmono/okf/extensions` are on. The admin switches them at
 * `/settings/extensions`; the choice stands in `extensions.json` of the data
 * directory as the list `off` of the extensions that are switched off.
 * Without that file, and for whatever it does not name, an extension is on,
 * so that one added later is on at once. A file that cannot be read counts
 * as absent.
 *
 * The index is built with the extensions that are on (`library.ts`): a
 * change builds it anew with the next request.
 */

const FILE = "extensions.json";

export class ExtensionRejected extends Error {}

const fileOf = (config: Config) => path.join(config.data, FILE);

/** The extensions that are on. */
export function readExtensions(config: Config): ExtensionSet {
  let off: unknown;
  try {
    const data = JSON.parse(
      fs.readFileSync(/*turbopackIgnore: true*/ fileOf(config), "utf8"),
    ) as unknown;
    off = data && typeof data === "object" ? (data as { off?: unknown }).off : null;
  } catch {
    return ALL_EXTENSIONS;
  }
  if (!Array.isArray(off)) return ALL_EXTENSIONS;
  return new Set(EXTENSION_IDS.filter((id) => !off.includes(id)));
}

/** Switches one extension on or off and writes the file; returns the new set. */
export function switchExtension(config: Config, id: string, on: boolean): ExtensionSet {
  if (!isExtensionId(id)) throw new ExtensionRejected(`There is no extension "${id}".`);
  const next = new Set(readExtensions(config));
  if (on) next.add(id);
  else next.delete(id);
  const off = EXTENSION_IDS.filter((e) => !next.has(e));
  fs.mkdirSync(config.data, { recursive: true });
  const file = fileOf(config);
  const draft = `${file}.${process.pid}.new`;
  fs.writeFileSync(draft, `${JSON.stringify({ off }, null, 2)}\n`);
  fs.renameSync(draft, file);
  return next;
}

/** The extensions that are on in this instance; all of them while no library is configured. */
export function readExtensionsNow(): ExtensionSet {
  try {
    return readExtensions(readConfig());
  } catch {
    return ALL_EXTENSIONS;
  }
}

/** Whether an extension is on in this instance, as the admin chose it. */
export function extensionActive(id: ExtensionId): boolean {
  return readExtensionsNow().has(id);
}

/** The key of a set, for comparing two of them. */
export const extensionsKey = (on: ExtensionSet) => extensionList(on).join(",");
