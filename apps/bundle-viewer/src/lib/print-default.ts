import fs from "node:fs";
import path from "node:path";
import type { Config } from "./config";
import {
  DEFAULT_PRINT_LAYOUT,
  type PrintLayout,
  readPrintLayout,
  writePrintLayout,
} from "./print-layout";
import { writeWhole } from "./store";

/**
 * The layout of the print view that everybody starts with, as the admin chose
 * it at `/settings/print`. It stands in `print.json` of the data directory,
 * with the names and values an address has. Without the file, or with one that
 * cannot be read, the layout of the viewer counts; a wrong value alone does not
 * spoil the others.
 */

const FILE = "print.json";

export function readPrintDefault(config: Config): PrintLayout {
  try {
    const data: unknown = JSON.parse(
      fs.readFileSync(/*turbopackIgnore: true*/ path.join(config.data, FILE), "utf8"),
    );
    if (typeof data !== "object" || data === null) return DEFAULT_PRINT_LAYOUT;
    const values = Object.entries(data).map(([name, value]) => [name, String(value)]);
    return readPrintLayout(new URLSearchParams(values));
  } catch {
    return DEFAULT_PRINT_LAYOUT;
  }
}

/** Writes the layout, or takes the file away for the layout of the viewer. */
export function setPrintDefault(config: Config, layout: PrintLayout | null): void {
  const file = path.join(config.data, FILE);
  if (layout === null) {
    fs.rmSync(file, { force: true });
    return;
  }
  const values = Object.fromEntries(writePrintLayout(layout));
  writeWhole(file, `${JSON.stringify(values, null, 2)}\n`);
}
