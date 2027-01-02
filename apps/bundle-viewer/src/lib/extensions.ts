import fs from "node:fs";
import path from "node:path";
import {
  type ExtensionId,
  type ExtensionSet,
  EXTENSION_IDS,
  extensionList,
  extensionSet,
} from "@okfmono/okf/extensions";
import { isDesktop } from "@okfmono/okf-next/instance";
import type { Check } from "@okfmono/okf/check-version";
import { type Config, readConfig } from "./config";

/**
 * What this instance does beyond plain OKF: which parts of the register of
 * `@okfmono/okf/extensions` are on, and which features of the viewer itself,
 * `FEATURE_IDS`. The admin switches both at `/settings/viewer`; the choice stands in `extensions.json` of the data
 * directory as the list `off` of what is switched off.
 * What that file does not name is on, so that an extension added later is on
 * at once. The features of `OFF_AT_FIRST` are the exception: they are off
 * until the list `on` of the file or `OKF_EXTENSIONS` names them. Without the file `OKF_EXTENSIONS` says which are on, a list such
 * as `maps,hazards` or `none`; without that every extension is on, save those of `OFF_AT_FIRST`. A file
 * that cannot be read counts as absent.
 *
 * The index is built with the extensions that are on (`library.ts`): a
 * change builds it anew with the next request. A feature changes nothing in
 * the index, which knows none and stays as it is, save `declared-version`,
 * which decides the findings that are stored there.
 */

/**
 * The features of the viewer the admin can switch like an extension:
 * `ratings`, the stars below a page and the own favorites, `related`,
 * the pages close in meaning below a page and in `read_page` of MCP,
 * `svg-images`, the pictures inside an SVG file that is opened on its own,
 * `reader`, a map as one text; it needs the extension `maps` as well,
 * `ebook`, that text as an e-book; it needs `reader`,
 * `pdf`, that text laid out in pages to print or save as a PDF; it needs `reader`,
 * `bundle-layout`, the layout a bundle names itself (`bundle-layout.ts`), and
 * `page-turn`, the leaf that turns with previous and next and the concepts
 * of the reader that unfold,
 * `declared-version`, whether a bundle is checked against the version it
 * declares and not always against OKF 0.3, and
 * `older-versions`, what a reader of OKF 0.1 or 0.2 would find in a bundle, on the page of its findings,
 * `web-images`, the images of a text whose address leads to another server.
 */
export const FEATURE_IDS = [
  "ratings",
  "related",
  "svg-images",
  "reader",
  "ebook",
  "pdf",
  "bundle-layout",
  "page-turn",
  "declared-version",
  "older-versions",
  "web-images",
] as const;
export type FeatureId = (typeof FEATURE_IDS)[number];

/**
 * What is off until the admin switches it on: checks only some libraries need,
 * and the images from other servers, which then learn who reads. In the desktop
 * app those images are on at first, since its one reader opens a bundle of their own.
 */
const OFF_AT_FIRST: readonly SwitchId[] = ["declared-version", "older-versions", "web-images"];
const offAtFirst = (id: SwitchId): boolean =>
  OFF_AT_FIRST.includes(id) && !(id === "web-images" && isDesktop());

/** Everything the admin can switch, in the order of the settings page. */
export type SwitchId = ExtensionId | FeatureId;
export const SWITCH_IDS: readonly SwitchId[] = [...EXTENSION_IDS, ...FEATURE_IDS];
export type SwitchSet = ReadonlySet<SwitchId>;
const onAtFirst = (): SwitchSet => new Set(SWITCH_IDS.filter((id) => !offAtFirst(id)));

const isSwitchId = (id: string): id is SwitchId =>
  (SWITCH_IDS as readonly string[]).includes(id);
export const isFeatureId = (id: string): id is FeatureId =>
  (FEATURE_IDS as readonly string[]).includes(id);

const FILE = "extensions.json";

export class ExtensionRejected extends Error {}

const fileOf = (config: Config) => path.join(config.data, FILE);

/**
 * What is on while the admin has switched none, from
 * `OKF_EXTENSIONS`: names separated by commas, or `none`. Unset, empty or
 * without any name it knows, everything is on that is not off at first.
 */
export function initialSwitches(
  env: Record<string, string | undefined> = process.env,
): SwitchSet {
  const names = (env.OKF_EXTENSIONS ?? "")
    .toLowerCase()
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  if (names.length === 1 && names[0] === "none") return new Set();
  const on = new Set(names.filter(isSwitchId));
  return on.size > 0 ? on : onAtFirst();
}

/** The extensions and features that are on. */
export function readSwitches(config: Config): SwitchSet {
  return withoutDesktopOff(storedSwitches(config));
}

function storedSwitches(config: Config): SwitchSet {
  let off: unknown;
  let chosen: unknown;
  try {
    const data = JSON.parse(
      fs.readFileSync(/*turbopackIgnore: true*/ fileOf(config), "utf8"),
    ) as unknown;
    if (data && typeof data === "object") {
      ({ off, on: chosen } = data as { off?: unknown; on?: unknown });
    }
  } catch {
    return initialSwitches();
  }
  if (!Array.isArray(off)) return initialSwitches();
  const without: unknown[] = off;
  const added: unknown[] = Array.isArray(chosen) ? chosen : [];
  return new Set(
    SWITCH_IDS.filter((id) => (offAtFirst(id) ? added.includes(id) : !without.includes(id))),
  );
}

/** The extensions that are on, as the index is built with them. */
export function readExtensions(config: Config): ExtensionSet {
  return extensionSet([...readSwitches(config)]);
}

/** Against which version of OKF the bundles are checked, as the index is built with it. */
export function readCheck(config: Config): Check {
  return readSwitches(config).has("declared-version") ? "declared" : "latest";
}

/** Whether switching this builds the index anew. */
export const changesIndex = (id: string) => !isFeatureId(id) || id === "declared-version";

/** Switches one extension or feature on or off and writes the file; returns the new set. */
export function switchExtension(config: Config, id: string, on: boolean): SwitchSet {
  if (!isSwitchId(id)) throw new ExtensionRejected(`There is no extension "${id}".`);
  const next = new Set(readSwitches(config));
  if (on) next.add(id);
  else next.delete(id);
  const off = SWITCH_IDS.filter((e) => !offAtFirst(e) && !next.has(e));
  const added = SWITCH_IDS.filter((e) => offAtFirst(e) && next.has(e));
  fs.mkdirSync(config.data, { recursive: true });
  const file = fileOf(config);
  const draft = `${file}.${process.pid}.new`;
  fs.writeFileSync(
    draft,
    `${JSON.stringify(added.length > 0 ? { off, on: added } : { off }, null, 2)}\n`,
  );
  fs.renameSync(draft, file);
  return new Set(SWITCH_IDS.filter((e) => next.has(e)));
}

/**
 * What is always off in the desktop app, which shows one bundle to one reader
 * without an account: no one rates, and there is no library whose bundles a
 * shared vocabulary would bring together.
 */
export const DESKTOP_OFF: ReadonlySet<SwitchId> = new Set<SwitchId>(["ratings", "vocabulary"]);

/** What is on in this instance; what is on at first while no library is configured. */
function switchesNow(): SwitchSet {
  try {
    return readSwitches(readConfig());
  } catch {
    return withoutDesktopOff(onAtFirst());
  }
}

/** The switches without those the desktop app keeps off, when it is the desktop app. */
function withoutDesktopOff(on: SwitchSet): SwitchSet {
  return isDesktop() ? new Set([...on].filter((id) => !DESKTOP_OFF.has(id))) : on;
}

/** The extensions that are on in this instance; all of them while no library is configured. */
export function readExtensionsNow(): ExtensionSet {
  return extensionSet([...switchesNow()]);
}

/** Whether an extension is on in this instance, as the admin chose it. */
export function extensionActive(id: ExtensionId): boolean {
  return readExtensionsNow().has(id);
}

/** Whether a feature of the viewer is on in this instance, as the admin chose it. */
export function featureActive(id: FeatureId): boolean {
  return switchesNow().has(id);
}

/** The key of a set, for comparing two of them. */
export const extensionsKey = (on: ExtensionSet) => extensionList(on).join(",");
