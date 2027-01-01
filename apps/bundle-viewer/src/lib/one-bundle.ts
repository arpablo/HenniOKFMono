import fs from "node:fs";
import path from "node:path";

/** The source of the bundle whose rules count for the open one, and so the directory of it. */
export const RULES_SOURCE = "rules";

/**
 * The library of `OKF_BUNDLE`, one source: a zip file is one bundle, a
 * directory one bundle or a collection, one bundle per subdirectory
 * (`isBundleDirectory`). With `OKF_RULES` a second source holds the bundle
 * with the rules; when it is the same path, its rules count anyway.
 */
export function oneBundleLibrary(bundle: string, rules: string | null = null): string {
  let source: Record<string, string>;
  if (/\.zip$/i.test(bundle)) source = { id: "bundle", kind: "zip", file: bundle };
  else {
    const layout = isBundleDirectory(bundle) ? "bundle" : "collection";
    source = { id: "bundle", kind: "directory", directory: bundle, layout };
  }
  const sources = [source];
  if (rules && rules !== bundle) {
    sources.push(
      /\.zip$/i.test(rules)
        ? { id: RULES_SOURCE, kind: "zip", file: rules }
        : { id: RULES_SOURCE, kind: "directory", directory: rules, layout: "bundle" },
    );
  }
  return `${JSON.stringify({ sources, folders: [] }, null, 2)}\n`;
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
