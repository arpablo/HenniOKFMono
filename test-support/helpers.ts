import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clearIndexConfig, configureIndex } from "@okfmono/okf-index/config";
import { closeIndex } from "@okfmono/okf-index/read";

/** What the Vitest tests of all packages share: temp directories, bundles, fixtures. */

const created: string[] = [];

export function tempDir(name: string): string {
  const p = fs.mkdtempSync(path.join(os.tmpdir(), `okfmono-${name}-`));
  created.push(p);
  return p;
}

/**
 * Whether the file system tells `a.md` and `A.md` apart. On Windows and on a
 * usual macOS it does not, so two such files cannot lie side by side there.
 */
export const CASE_SENSITIVE = (() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okfmono-case-"));
  try {
    fs.writeFileSync(path.join(dir, "a"), "");
    return !fs.existsSync(path.join(dir, "A"));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
})();

/** Removes everything `tempDir` created; closes the index first, as Windows keeps open files. */
export function cleanUp(): void {
  closeIndex();
  for (const p of created.splice(0)) fs.rmSync(p, { recursive: true, force: true });
}

/** Writes files below a directory; the keys are paths with `/`. */
export function writeFiles(dir: string, files: Record<string, string | Buffer>): string {
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(dir, ...file.split("/"));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  return dir;
}

/** A bundle in a temp directory, from its files. */
export function makeBundle(files: Record<string, string | Buffer>, name = "bundle"): string {
  return writeFiles(path.join(tempDir("bundle"), name), files);
}

/** The example bundles shared by the tests of all packages. */
export const FIXTURES = fileURLToPath(
  new URL("../packages/okf/test/fixtures/bundles", import.meta.url),
);

/**
 * A directory of further example bundles, only read: `OKF_TEST_BUNDLES`. Null
 * if it is not set or holds no `okf-acme-retail`; the tests that need it are
 * then skipped with a message.
 */
export function upstreamBundles(): string | null {
  const dir = process.env.OKF_TEST_BUNDLES;
  if (!dir) return null;
  return fs.existsSync(path.join(dir, "okf-acme-retail", "index.md")) ? dir : null;
}

/**
 * Configures the index on a file in `dir`. A bundle lies in the fixtures
 * under its location, unless `roots` names another directory for it.
 * Returns a function that removes the configuration again.
 */
export function setIndex(dir: string, roots: Record<string, string> = {}): () => void {
  configureIndex({
    indexFile: () => path.join(dir, "index.sqlite"),
    bundleRoot: (b) => roots[b.location] ?? path.join(FIXTURES, ...b.location.split("/")),
  });
  return () => {
    closeIndex();
    clearIndexConfig();
  };
}
