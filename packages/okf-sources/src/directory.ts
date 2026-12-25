import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { listFiles } from "@okfmono/okf/bundle";
import { FetchError, type SourceOptions, type SourceReader, bundlesAt } from "./contract.ts";
import type { DirectorySource } from "./source.ts";

/** A directory as a source: it is read where it lies, nothing is fetched or stored. */

/** The directory of a directory source. */
export function directoryOf(
  source: DirectorySource,
  options: Pick<SourceOptions, "base">,
): string {
  return path.resolve(
    /*turbopackIgnore: true*/ options.base ?? process.cwd(),
    source.directory,
  );
}

/** Paths, sizes and modification times of the files of the bundles in a directory. */
export function directoryFingerprint(bundles: Array<{ name: string; root: string }>): string {
  const hash = createHash("sha256");
  for (const b of bundles) {
    hash.update(`${b.name}\n`);
    const list = listFiles(b.root);
    for (const f of [...list.markdown, ...list.assets]) {
      try {
        const s = fs.statSync(path.join(b.root, ...f.split("/")));
        hash.update(`${f}\0${s.size}\0${Math.round(s.mtimeMs)}\n`);
      } catch {
        hash.update(`${f}\0-\n`);
      }
    }
  }
  return hash.digest("hex");
}

export const directoryReader: SourceReader<DirectorySource> = {
  root: directoryOf,
  bundleName: (_source, root) => path.basename(root),
  async read(source, options) {
    const dir = directoryOf(source, options);
    // The directory comes from the application at run time; a bundler must not trace it.
    if (!fs.statSync(/*turbopackIgnore: true*/ dir, { throwIfNoEntry: false })?.isDirectory()) {
      throw new FetchError(`The directory ${source.directory} does not exist.`);
    }
    const bundles = bundlesAt(source, dir, "", path.basename(dir));
    return {
      bundles,
      version: directoryFingerprint(bundles),
      commit: null,
      fetchedAt: null,
      state: null,
    };
  },
  last: () => null,
};
