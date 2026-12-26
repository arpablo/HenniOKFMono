import path from "node:path";
import { type FrontMatter, parseFrontMatter } from "@okfmono/okf/front-matter";
import { INDEX_FILE, LOG_FILE } from "@okfmono/okf/resolve";
import type { SourceFile, SourceFiles } from "@okfmono/okf-producer/converter";
import { filePathAllowed } from "@okfmono/okf-sources/service-list";
import { tagsInText } from "./body.ts";
import {
  CONFIG_FILE,
  type Config,
  isIn,
  isMarked,
  isPageOfItsOwn,
  keyOf,
  missingPlaces,
} from "./config.ts";
import { tagsIn } from "./properties.ts";

/**
 * A vault as the converter sees it: its notes with the file each becomes,
 * its other files, and the way Obsidian finds what a link means. Obsidian
 * looks at names without regard to case, and a bare name finds a note in
 * any folder.
 */

export type Note = {
  /** The path in the vault. */
  path: string;
  /** The path in the bundle; another one only where OKF reserves the name. */
  file: string;
  /** The name of the note, which is its title in Obsidian; for an `index.md` that of its folder. */
  name: string;
  /** Whether it is the `index.md` of its folder in the bundle too, and so no concept. */
  isIndex: boolean;
  /** Whether it was the `index.md` of its folder in the vault and is a page of its own now. */
  wasIndex: boolean;
  changedAt: string;
  frontMatter: FrontMatter;
};

export type Vault = {
  notes: Note[];
  /** The files that are no notes, such as images. */
  others: SourceFile[];
  /** What a link of a note leads to; `target` is without its heading. */
  find: (target: string, from: string) => Note | SourceFile | null;
};

export type Report = (text: string, file?: string) => void;

const isIndexFile = (p: string) => path.posix.basename(p).toLowerCase() === INDEX_FILE;

/** The name of the folder of a file; at the root that of the vault. */
const folderName = (p: string, vault: string) =>
  path.posix.dirname(p) === "." ? vault : path.posix.basename(path.posix.dirname(p));

const isNote = (p: string) => /\.md$/i.test(p);

/** Files Obsidian and its plugins show in their own way, which no page of OKF can hold. */
const OWN_FORMAT = /\.(canvas|base|excalidraw|excalidraw\.md)$/i;

/** Whether the owner keeps a note from being published, with the property of Obsidian Publish. */
function isPrivate(fm: FrontMatter): boolean {
  return fm.state === "ok" && (fm.data.publish === false || fm.data.publish === "false");
}

export function readVault(source: SourceFiles, config: Config, report: Report): Vault {
  const paths = source.files.map((f) => f.path);
  for (const place of missingPlaces(config, paths)) {
    report(`names "${place}", but no file was found there`, CONFIG_FILE);
  }
  let unmarked = 0;
  const notes: Note[] = [];
  const others: SourceFile[] = [];
  const taken = new Set<string>();
  for (const f of source.files) {
    if (f.path === CONFIG_FILE || config.exclude.some((e) => isIn(f.path, e))) continue;
    if (OWN_FORMAT.test(f.path)) {
      report("not converted: a format of Obsidian or a plugin", f.path);
      continue;
    }
    if (!filePathAllowed(f.path)) {
      report("not converted: its name holds a character OKF cannot carry", f.path);
      continue;
    }
    if (taken.has(keyOf(f.path))) {
      report("not converted: another file has the same name but for its case", f.path);
      continue;
    }
    taken.add(keyOf(f.path));
    if (!isNote(f.path)) {
      others.push(f);
      continue;
    }
    const frontMatter = parseFrontMatter(source.text(f.path));
    if (isPrivate(frontMatter)) {
      report("left out: it says publish: false", f.path);
      continue;
    }
    const data = frontMatter.state === "ok" ? frontMatter.data : {};
    const tags = () => [
      ...tagsIn(data.tags),
      ...tagsIn(data.tag),
      ...tagsInText(frontMatter.body),
    ];
    if (config.convert === "marked" && !isMarked(config, { path: f.path, data, tags })) {
      unmarked += 1;
      continue;
    }
    const name = path.posix.basename(f.path).replace(/\.md$/i, "");
    const own = isPageOfItsOwn(config, f.path, data);
    notes.push({
      path: f.path,
      file: f.path.replace(/\.md$/i, ".md"),
      name: isIndexFile(f.path) ? folderName(f.path, source.name) : name,
      isIndex: isIndexFile(f.path) && !own,
      wasIndex: isIndexFile(f.path) && own,
      changedAt: f.changedAt,
      frontMatter,
    });
  }
  if (unmarked > 0) report(`${unmarked} notes without a mark were left out`);
  // OKF reserves two names in every folder.
  for (const note of notes) {
    const base = path.posix.basename(note.file).toLowerCase();
    if (base !== INDEX_FILE && base !== LOG_FILE) continue;
    const dir = path.posix.dirname(note.file);
    if (note.isIndex) {
      note.file = path.posix.join(dir, INDEX_FILE);
      continue;
    }
    const stem = path.posix.join(
      dir,
      base === LOG_FILE ? "log-note" : config.index.name.replaceAll("{folder}", note.name),
    );
    let n = 1;
    let file: string;
    do file = `${stem}${n++ === 1 ? "" : `-${n - 1}`}.md`;
    while (taken.has(keyOf(file)));
    taken.add(keyOf(file));
    note.file = file;
  }

  /** Every file by its path, and by each end of it: `b/c` finds `a/b/c`. */
  const ends = new Map<string, Array<Note | SourceFile>>();
  const add = (p: string, f: Note | SourceFile) => {
    const parts = keyOf(p).split("/");
    for (let i = 0; i < parts.length; i++) {
      const end = parts.slice(i).join("/");
      const list = ends.get(end);
      if (list) list.push(f);
      else ends.set(end, [f]);
    }
  };
  for (const n of notes) {
    add(n.path, n);
    add(n.path.replace(/\.md$/i, ""), n);
  }
  for (const f of others) add(f.path, f);

  const find: Vault["find"] = (target, from) => {
    const folder = path.posix.dirname(from);
    const wanted = keyOf(target.trim().replace(/^\/+/, ""));
    if (wanted === "") return null;
    const beside = path.posix.normalize(path.posix.join(keyOf(folder), wanted));
    const candidates = ends.get(wanted) ?? [];
    const at = (p: string, f: Note | SourceFile) =>
      keyOf(f.path) === p || keyOf(f.path) === `${p}.md`;
    const exact =
      candidates.find((f) => at(wanted, f)) ??
      (ends.get(beside) ?? []).find((f) => at(beside, f));
    if (exact) return exact;
    // Of several notes with the name Obsidian takes the one beside, else the one highest up.
    const depth = (f: Note | SourceFile) =>
      path.posix.dirname(f.path) === folder ? -1 : f.path.split("/").length;
    return (
      [...candidates].sort((a, b) => depth(a) - depth(b) || (a.path < b.path ? -1 : 1))[0] ??
      null
    );
  };
  return { notes, others, find };
}
