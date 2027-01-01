import type { Link, List, ListItem, Nodes, Paragraph } from "mdast";
import { toString } from "mdast-util-to-string";
import { cycles } from "./cycles.ts";
import { extensionType } from "./extension-types.ts";
import type { LocalFinding } from "./findings.ts";
import type { mapsRules } from "./rules/maps.ts";
import { parseBody } from "./markdown.ts";
import { resolve, type BundleFiles } from "./resolve.ts";

/**
 * The maps of a bundle: a concept with the type `OKF-Map` holds a structure
 * of the content of its bundle, beside the folders. The structure is made of
 * the links in its lists, in the order in which they stand on the page, below
 * the headings over the lists, and of the links in its text when no list has any. A map needs no profile: the
 * type alone makes it one. Nothing is rejected: a map without links or an
 * entry without one becomes a finding `map-...`.
 * Pure: it looks only at what it is given.
 */

/** The codes of its findings. */
export type MapCode = (typeof mapsRules)["rules"][number]["code"];

export type MapEntry = {
  /** The text of the link, or of the heading of a group. */
  title: string;
  /** The page the link leads to, or null for a folder without `index.md` and for a group. */
  file: string | null;
  /** The folder for a link to a directory without `index.md`. */
  dir: string | null;
  /** The text after the link, without a leading separator; null when there is none. */
  description: string | null;
  line: number | null;
  children: MapEntry[];
};

export type BundleMap = { file: string; entries: MapEntry[] };

/** What the reader needs of a page. */
export type MapPageInput = {
  file: string;
  kind: "concept" | "index" | "log" | "other";
  /** The `type` of the page as written, or null. */
  type: string | null;
  body: string;
  /** The line of the file on which the body starts. */
  bodyLine: number;
};

type Report = (code: MapCode, file: string | null, text: string, line?: number | null) => void;

/** Reads the maps of a bundle: every concept of the type `OKF-Map`. */
export function readMaps(
  pages: readonly MapPageInput[],
  files: BundleFiles,
): { maps: BundleMap[]; findings: LocalFinding<MapCode>[] } {
  const findings: LocalFinding<MapCode>[] = [];
  const report: Report = (code, file, text, line) =>
    findings.push({ code, file, line: line ?? null, text });
  const maps: BundleMap[] = [];
  for (const page of pages) {
    if (page.kind !== "concept" || extensionType(page.type) !== "map") continue;
    maps.push({ file: page.file, entries: readMap(page, files, report) });
  }
  checkMapCycles(maps, report);
  return { maps, findings };
}

/**
 * What a page that lists others, such as an `index.md`, links, in the
 * structure a map on the same text would have. It reports nothing, since no
 * rule asks such a page for a structure.
 */
export function readListing(
  page: Pick<MapPageInput, "file" | "body">,
  files: BundleFiles,
): MapEntry[] {
  return readMap({ ...page, kind: "other", type: null, bodyLine: 1 }, files, () => {});
}

/** The links within a node, in the order in which they stand in the text. */
function linksIn(node: Nodes): Link[] {
  if (node.type === "link") return [node];
  return "children" in node ? node.children.flatMap(linksIn) : [];
}

/** The text of a heading or a label, without the colon at its end. */
const headingText = (text: string) => text.trim().replace(/\s*:$/, "");

/** The text of a paragraph that is bold as a whole and so stands as a heading; else null. */
function labelOf(node: Nodes): string | null {
  if (node.type !== "paragraph") return null;
  const [strong, ...rest] = node.children;
  if (strong?.type !== "strong" || !/^\s*:?\s*$/.test(rest.map((n) => toString(n)).join("")))
    return null;
  return headingText(toString(strong)) || null;
}

/** The structure of a map: the links of its lists below their headings, else those of its text. */
function readMap(page: MapPageInput, files: BundleFiles, report: Report): MapEntry[] {
  const tree = parseBody(page.body);
  const lineOf = (n: Nodes) => (n.position ? n.position.start.line + page.bodyLine - 1 : null);

  /** The entry a link makes; null when it leads to no page or folder of the bundle. */
  const entryOf = (link: Link, line: number | null): MapEntry | null => {
    const r = resolve(page.file, link.url, files);
    const entry = { title: toString(link), description: null, line, children: [] };
    if (r.kind === "page") return { ...entry, file: r.file, dir: null };
    if (r.kind === "directory") return { ...entry, file: null, dir: r.dir };
    return null;
  };

  const group = (title: string, line: number | null, children: MapEntry[] = []): MapEntry => ({
    title,
    file: null,
    dir: null,
    description: null,
    line,
    children,
  });

  const entries = (l: List): MapEntry[] =>
    l.children.flatMap((item: ListItem) => {
      const line = lineOf(item);
      const para = item.children.find((c): c is Paragraph => c.type === "paragraph");
      const nested = item.children.find((c): c is List => c.type === "list");
      const children = nested ? entries(nested) : [];
      const first = para?.children[0];
      if (para && first?.type === "link") {
        const entry = entryOf(first, line);
        if (entry) {
          const rest = toString({ ...para, children: para.children.slice(1) } as Paragraph)
            .replace(/^\s*(?:[-–—:]\s*)?/, "")
            .trim();
          return [{ ...entry, description: rest || null, children }];
        }
        if (resolve(page.file, first.url, files).kind !== "unresolved") {
          report(
            "map-entry",
            page.file,
            `The entry ${first.url} leads to no page or folder of the bundle.`,
            line,
          );
        }
        return children;
      }
      const links = para ? linksIn(para) : [];
      const below = [...links.flatMap((link) => entryOf(link, line) ?? []), ...children];
      // What stands before the first link: `**Herbs:** [Basil](basil.md), [Mint](mint.md)`.
      const at = para ? para.children.findIndex((n) => linksIn(n).length > 0) : -1;
      const lead = para
        ? toString({
            ...para,
            children: at === -1 ? para.children : para.children.slice(0, at),
          })
        : "";
      const title = headingText(lead);
      if (below.length > 0 && title && (links.length === 0 || lead.trim().endsWith(":"))) {
        return [group(title, line, below)];
      }
      if (links.length === 0) {
        report(
          "map-entry",
          page.file,
          "An entry of the map has no link and none below it.",
          line,
        );
      }
      return below;
    });

  // A list that links nothing of the bundle is part of the text.
  const counts = (n: List) =>
    linksIn(n).some((link) =>
      ["page", "directory", "unresolved"].includes(resolve(page.file, link.url, files).kind),
    );

  // The headings on the way to the list, the innermost last. A bold line stands below them all.
  const top: MapEntry[] = [];
  let open: Array<{ level: number; entry: MapEntry; within: MapEntry[] }> = [];
  const headings = new Set<MapEntry>();
  let hasList = false;
  for (const n of tree.children) {
    if (n.type === "list" && counts(n)) {
      hasList = true;
      // A heading becomes a group with the first list below it.
      for (const h of open) if (!h.within.includes(h.entry)) h.within.push(h.entry);
      (open.at(-1)?.entry.children ?? top).push(...entries(n));
      continue;
    }
    const level = n.type === "heading" ? n.depth : 7;
    const title = n.type === "heading" ? headingText(toString(n)) : labelOf(n);
    if (!title) continue;
    open = open.filter((h) => h.level < level);
    const only = "children" in n && n.children.length === 1 ? n.children[0] : null;
    const linked = only?.type === "link" ? entryOf(only, lineOf(n)) : null;
    const entry = linked ?? group(title, lineOf(n));
    if (!linked) headings.add(entry);
    open.push({ level, entry, within: open.at(-1)?.entry.children ?? top });
  }
  if (hasList) {
    // A heading over the whole map, such as its title, says nothing about its parts.
    let structure = top;
    while (structure.length === 1 && headings.has(structure[0])) {
      structure = structure[0].children;
    }
    return structure;
  }

  const seen = new Set<string>([page.file]);
  const inText = linksIn(tree).flatMap((link) => {
    const entry = entryOf(link, lineOf(link));
    const target = entry?.file ?? entry?.dir ?? null;
    if (!entry || target === null || seen.has(target)) return [];
    seen.add(target);
    return [entry];
  });
  if (inText.length === 0) {
    report("map-empty", page.file, "The map links no page of the bundle; it has no structure.");
  }
  return inText;
}

/** Reports each cycle of maps that link maps once. */
function checkMapCycles(maps: BundleMap[], report: Report): void {
  const isMap = new Set(maps.map((m) => m.file));
  const next = new Map<string, string[]>();
  const collect = (from: string, list: MapEntry[]) => {
    for (const e of list) {
      if (e.file && isMap.has(e.file)) next.set(from, [...(next.get(from) ?? []), e.file]);
      collect(from, e.children);
    }
  };
  for (const m of maps) collect(m.file, m.entries);
  for (const cycle of cycles(next)) {
    report(
      "map-cycle",
      cycle[0],
      `The maps lead back to themselves: ${[...cycle, cycle[0]].join(" → ")}.`,
    );
  }
}
