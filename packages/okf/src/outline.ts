import path from "node:path";
import { type BundleFiles, INDEX_FILE, LOG_FILE, dirOf, resolve } from "./resolve.ts";

/**
 * The outline of a bundle: first the root
 * `index.md`, then per directory its pages and subdirectories in the order in
 * which the `index.md` of that directory links them (inline and
 * reference-style links), the rest alphabetically by title, `log.md` last.
 * The outline follows the directory tree only; links never make a page a
 * child of another. Pure.
 */

export type OutlineNode = {
  /** The file path for a page, `<dir>/` for a directory. */
  id: string;
  parent: string | null;
  position: number;
  depth: number;
  title: string;
  /** The file of the node's page, or null for a directory without `index.md`. */
  file: string | null;
};

type Entry = { kind: "page"; file: string } | { kind: "dir"; dir: string };

function indexOf(dir: string): string {
  return dir ? `${dir}/${INDEX_FILE}` : INDEX_FILE;
}

function isIndex(file: string): boolean {
  return path.posix.basename(file) === INDEX_FILE;
}

function isLog(file: string): boolean {
  return path.posix.basename(file) === LOG_FILE;
}

/**
 * `titles` gives the title per page file, `links` per file the targets of
 * its links in the order of the text. `dirs` are the directories that hold a
 * page somewhere below them.
 */
export function buildOutline(
  titles: ReadonlyMap<string, string>,
  links: ReadonlyMap<string, string[]>,
  files: BundleFiles,
): OutlineNode[] {
  const pages = new Set(titles.keys());
  const dirs = new Set<string>();
  for (const file of pages) {
    for (let d = dirOf(file); d; d = dirOf(d)) dirs.add(d);
  }

  const titleOf = (e: Entry): string =>
    e.kind === "page"
      ? titles.get(e.file)!
      : (titles.get(indexOf(e.dir)) ?? path.posix.basename(e.dir));
  const keyOf = (e: Entry) => (e.kind === "page" ? e.file : `${e.dir}/`);

  const entries = (dir: string): Entry[] => {
    const all: Entry[] = [
      ...[...pages]
        .filter((f) => dirOf(f) === dir && !isIndex(f))
        .map((file): Entry => ({ kind: "page", file })),
      ...[...dirs].filter((d) => dirOf(d) === dir).map((d): Entry => ({ kind: "dir", dir: d })),
    ];
    const byKey = new Map(all.map((e) => [keyOf(e), e]));
    const ordered: Entry[] = [];
    const seen = new Set<string>();
    const index = indexOf(dir);
    for (const href of links.get(index) ?? []) {
      const r = resolve(index, href, files);
      if (r.kind !== "page" && r.kind !== "directory") continue;
      const key =
        r.kind === "directory" ? `${r.dir}/` : isIndex(r.file) ? `${dirOf(r.file)}/` : r.file;
      const e = byKey.get(key);
      if (!e || seen.has(key) || (e.kind === "page" && isLog(e.file))) continue;
      seen.add(key);
      ordered.push(e);
    }
    const rest = all
      .filter((e) => !seen.has(keyOf(e)))
      .sort((a, b) => {
        const la = a.kind === "page" && isLog(a.file) ? 1 : 0;
        const lb = b.kind === "page" && isLog(b.file) ? 1 : 0;
        return (
          la - lb ||
          titleOf(a).localeCompare(titleOf(b), "en") ||
          (keyOf(a) < keyOf(b) ? -1 : 1)
        );
      });
    return [...ordered, ...rest];
  };

  const nodes: OutlineNode[] = [];
  const add = (n: Omit<OutlineNode, "position">) =>
    nodes.push({ ...n, position: nodes.length });
  const fill = (dir: string, parent: string | null, depth: number) => {
    for (const e of entries(dir)) {
      if (e.kind === "page") {
        add({ id: e.file, parent, depth, title: titles.get(e.file)!, file: e.file });
      } else {
        const id = `${e.dir}/`;
        const index = indexOf(e.dir);
        add({ id, parent, depth, title: titleOf(e), file: pages.has(index) ? index : null });
        fill(e.dir, id, depth + 1);
      }
    }
  };

  if (pages.has(INDEX_FILE)) {
    add({
      id: INDEX_FILE,
      parent: null,
      depth: 0,
      title: titles.get(INDEX_FILE)!,
      file: INDEX_FILE,
    });
  }
  fill("", null, 0);
  return nodes;
}
