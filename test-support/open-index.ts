import fs from "node:fs";
import path from "node:path";

/**
 * Loaded before every test file. Windows neither removes nor replaces a
 * file that is open, Linux and macOS do. A test that builds an index over
 * the one in use, without `closeIndex()` before, would therefore fail only
 * at a release, where the tests run on Windows. Here it fails everywhere.
 */
const slot = globalThis as unknown as Record<symbol, { file: string } | null | undefined>;

function refuseOpenIndex(target: fs.PathLike): void {
  const open = slot[Symbol.for("okfmono.index")]?.file;
  if (!open) return;
  const inside = path.relative(path.resolve(String(target)), path.resolve(open));
  if (inside === "" || (!inside.startsWith("..") && !path.isAbsolute(inside))) {
    throw new Error(`EBUSY: ${open} is open; call closeIndex() first, as Windows needs it`);
  }
}

const { rmSync, renameSync } = fs;
fs.rmSync = (target, options) => {
  refuseOpenIndex(target);
  rmSync(target, options);
};
fs.renameSync = (from, to) => {
  refuseOpenIndex(from);
  refuseOpenIndex(to);
  renameSync(from, to);
};
