import fs from "node:fs";
import path from "node:path";
import { ICON_HEIGHT } from "@okfmono/okf-react/icon-height";
import { type Config, readConfig } from "./config";
import { writeWhole } from "./store";

/**
 * How the text of a page is shown, as the admin chose it at
 * `/settings/viewer`. It stands in `display.json` of the data directory; so
 * far that is `iconHeight`, the height in pixels up to which an image in a
 * sentence stays in its line. Without the file, or with a value that is no
 * height, the default of the renderer counts.
 */

const FILE = "display.json";

/** The largest height the admin can set, in pixels. */
export const MAX_ICON_HEIGHT = 1000;

const isHeight = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= MAX_ICON_HEIGHT;

/** The height the admin chose, or the default. */
export function readIconHeight(config: Config): number {
  try {
    const data = JSON.parse(
      fs.readFileSync(/*turbopackIgnore: true*/ path.join(config.data, FILE), "utf8"),
    ) as { iconHeight?: unknown } | null;
    return isHeight(data?.iconHeight) ? data.iconHeight : ICON_HEIGHT;
  } catch {
    return ICON_HEIGHT;
  }
}

/** Writes the height a form sent; false, and nothing written, when it is none. */
export function setIconHeight(config: Config, value: string): boolean {
  const height = /^\d+$/.test(value.trim()) ? Number(value) : null;
  if (!isHeight(height)) return false;
  writeWhole(
    path.join(config.data, FILE),
    `${JSON.stringify({ iconHeight: height }, null, 2)}\n`,
  );
  return true;
}

/** The height that counts in this instance; the default while no library is configured. */
export function iconHeightNow(): number {
  try {
    return readIconHeight(readConfig());
  } catch {
    return ICON_HEIGHT;
  }
}
