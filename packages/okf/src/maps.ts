import type { List, ListItem, Nodes, Paragraph } from "mdast";
import { toString } from "mdast-util-to-string";
import { cycles } from "./cycles.ts";
import { extensionType } from "./extension-types.ts";
import type { FindingCode, LocalFinding } from "./findings.ts";
import { parseBody } from "./markdown.ts";
import { resolve, type BundleFiles } from "./resolve.ts";

/**
 * The maps of a bundle: a concept with the type `OKF-Map` holds a structure
 * of the content of its bundle, beside the folders. The structure is the
 * first list at the top level of its body, a nested list of links. A map
 * needs no profile: the type alone makes it one. Nothing is rejected: a map
 * without a list or an entry without a link becomes a finding `map-...`.
 * Pure: it looks only at what it is given.
 */

export type MapEntry = {
  /** The text of the link. */
  title: string;
  /** The page the link leads to, or null for a folder without `index.md`. */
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

type Report = (
  code: FindingCode,
  file: string | null,
  text: string,
  line?: number | null,
) => void;

/** Reads the maps of a bundle: every concept of the type `OKF-Map`. */
export function readMaps(
  pages: readonly MapPageInput[],
  files: BundleFiles,
): { maps: BundleMap[]; findings: LocalFinding[] } {
  const findings: LocalFinding[] = [];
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

/** The structure of a map: the first list at the top level of its body. */
function readMap(page: MapPageInput, files: BundleFiles, report: Report): MapEntry[] {
  const tree = parseBody(page.body);
  const list = tree.children.find((n): n is List => n.type === "list");
  const lineOf = (n: Nodes) => (n.position ? n.position.start.line + page.bodyLine - 1 : null);
  if (!list) {
    report("map-empty", page.file, "The map has no list in its body; it has no structure.");
    return [];
  }
  const entries = (l: List): MapEntry[] =>
    l.children.flatMap((item: ListItem) => {
      const para = item.children.find((c): c is Paragraph => c.type === "paragraph");
      const nested = item.children.find((c): c is List => c.type === "list");
      const children = nested ? entries(nested) : [];
      const first = para?.children[0];
      if (!para || !first || first.type !== "link") {
        report(
          "map-entry",
          page.file,
          "An entry of the map does not begin with a link; its entries below are kept.",
          lineOf(item),
        );
        return children;
      }
      const r = resolve(page.file, first.url, files);
      const rest = toString({ ...para, children: para.children.slice(1) } as Paragraph)
        .replace(/^\s*(?:[-–—:]\s*)?/, "")
        .trim();
      const entry = {
        title: toString(first),
        description: rest || null,
        line: lineOf(item),
        children,
      };
      if (r.kind === "page") return [{ ...entry, file: r.file, dir: null }];
      if (r.kind === "directory") return [{ ...entry, file: null, dir: r.dir }];
      if (r.kind !== "unresolved") {
        report(
          "map-entry",
          page.file,
          `The entry ${first.url} leads to no page or folder of the bundle.`,
          lineOf(item),
        );
      }
      return children;
    });
  return entries(list);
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
