import fs from "node:fs";
import path from "node:path";

/**
 * The library of `OKF_BUNDLE`, one source: a zip file is one bundle, a
 * directory one bundle or a collection, one bundle per subdirectory
 * (`isBundleDirectory`).
 */
export function oneBundleLibrary(bundle: string): string {
  let source: Record<string, string>;
  if (/\.zip$/i.test(bundle)) source = { id: "bundle", kind: "zip", file: bundle };
  else {
    const layout = isBundleDirectory(bundle) ? "bundle" : "collection";
    source = { id: "bundle", kind: "directory", directory: bundle, layout };
  }
  return `${JSON.stringify({ sources: [source], folders: [] }, null, 2)}\n`;
}

/**
 * Whether a directory is one bundle: it is, when it has an `index.md` at its
 * top, or when no subdirectory holds a Markdown file at its top; else it is
 * a collection. A directory that cannot be read counts as a bundle.
 */
function isBundleDirectory(dir: string): boolean {
  const markdown = (d: string) =>
    fs
      .readdirSync(/*turbopackIgnore: true*/ d, { withFileTypes: true })
      .some((e) => e.isFile() && /\.md$/i.test(e.name));
  try {
    const entries = fs.readdirSync(/*turbopackIgnore: true*/ dir, { withFileTypes: true });
    if (entries.some((e) => e.isFile() && e.name.toLowerCase() === "index.md")) return true;
    return !entries.some((e) => {
      if (!e.isDirectory() || e.name.startsWith(".")) return false;
      try {
        return markdown(path.join(dir, e.name));
      } catch {
        return false;
      }
    });
  } catch {
    return true;
  }
}
