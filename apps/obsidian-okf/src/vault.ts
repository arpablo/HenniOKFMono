import path from "node:path";
import { type FrontMatter, parseFrontMatter } from "@okfmono/okf/front-matter";
import { INDEX_FILE, LOG_FILE } from "@okfmono/okf/resolve";
import type { SourceFile, SourceFiles } from "@okfmono/okf-producer/converter";
import { filePathAllowed } from "@okfmono/okf-sources/service-list";
import { tagsInText } from "./body.ts";
import { CONFIG_FILE, type Config, isIn, isMarked, keyOf, missingPlaces } from "./config.ts";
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
  /** The name of the note, which is its title in Obsidian. */
  name: string;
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
    notes.push({
      path: f.path,
      file: f.path.replace(/\.md$/i, ".md"),
      name,
      changedAt: f.changedAt,
      frontMatter,
    });
  }
  if (unmarked > 0) report(`${unmarked} notes without a mark were left out`);
  // OKF reserves two names in every folder.
  for (const note of notes) {
    const base = path.posix.basename(note.file).toLowerCase();
    if (base !== INDEX_FILE && base !== LOG_FILE) continue;
    const stem = note.file.slice(0, -".md".length);
    let n = 1;
    let file: string;
    do file = `${stem}-note${n++ === 1 ? "" : `-${n - 1}`}.md`;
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
