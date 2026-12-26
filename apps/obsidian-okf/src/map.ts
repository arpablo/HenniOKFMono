import { extensionType } from "@okfmono/okf/extension-types";
import { parseBody } from "@okfmono/okf/markdown";

/**
 * The structure of a note that becomes a map. A map is read from the first
 * list of its page, each entry of which begins with a link. A note that
 * serves as a map in Obsidian often has several lists under headings, or a
 * word before each link, so its links are gathered in one list at its start.
 */

type Node = {
  type: string;
  url?: string;
  position?: { start: { offset?: number }; end: { offset?: number } };
  children?: Node[];
};

type Entry = { url: string; text: string; children: Entry[] };

/** Whether a link leads to another page of the bundle. */
const leadsToPage = (n: Node) =>
  n.type === "link" && /^[^:#?]+\.md(#.*)?$/i.test(n.url ?? "") && !n.url!.startsWith("//");

const pageOf = (url: string) => url.replace(/#.*/, "");

function linksIn(node: Node): Node[] {
  if (leadsToPage(node)) return [node];
  return (node.children ?? []).flatMap(linksIn);
}

const urlsOf = (entries: Entry[]): string[] =>
  entries.flatMap((e) => [e.url, ...urlsOf(e.children)]);

const listText = (entries: Entry[], mark: string, indent = ""): string =>
  entries
    .map(
      (e) =>
        `${indent}${mark} [${e.text}](${e.url})\n${listText(e.children, mark, `${indent}  `)}`,
    )
    .join("");

export function isMap(type: unknown): boolean {
  return extensionType(type) === "map";
}

/** The body of a map with its structure, as a page of the bundle already has it or as made here. */
export function withStructure(
  body: string,
  /** The list for a note that links nothing; empty when there is none. */
  instead: string,
  report: (text: string) => void,
): string {
  const root = parseBody(body) as Node;
  const top = root.children ?? [];
  const lists = top.filter((n) => n.type === "list");
  const known = new Set<string>();
  const entryOf = (n: Node): Entry[] => {
    if (known.has(pageOf(n.url!))) return [];
    known.add(pageOf(n.url!));
    const start = n.children?.[0]?.position?.start.offset;
    const end = n.children?.at(-1)?.position?.end.offset;
    const text = start === undefined ? "" : body.slice(start, end).replace(/\s+/g, " ");
    return [{ url: n.url!, text: text || decodeURIComponent(pageOf(n.url!)), children: [] }];
  };
  const entriesOf = (list: Node): Entry[] =>
    (list.children ?? []).flatMap((item) => {
      const inner = item.children ?? [];
      const own = inner
        .filter((n) => n.type !== "list")
        .flatMap(linksIn)
        .flatMap(entryOf);
      const below = inner.filter((n) => n.type === "list").flatMap(entriesOf);
      if (own.length === 0) return below;
      own[0].children = below;
      return own;
    });
  let entries = lists.flatMap(entriesOf);
  if (entries.length === 0) entries = linksIn(root).flatMap(entryOf);
  if (entries.length === 0 && instead) {
    report("is a map without links, so it lists its folder");
    return `${instead}\n\n${body}`;
  }
  if (entries.length === 0) {
    report("is a map, but links no note, so its structure is empty");
    return body;
  }

  /** What a reader of the map finds without a change; null when an entry begins with no link. */
  const asWritten = (list: Node): string[] | null => {
    const urls: string[] = [];
    for (const item of list.children ?? []) {
      const first = item.children?.[0];
      const link = first?.type === "paragraph" ? first.children?.[0] : undefined;
      if (!link || !leadsToPage(link)) return null;
      urls.push(link.url!);
      const nested = item.children!.find((n) => n.type === "list");
      const below = nested ? asWritten(nested) : [];
      if (!below) return null;
      urls.push(...below);
    }
    return urls;
  };
  const written = lists[0] ? asWritten(lists[0]) : null;
  // A page that is linked twice is an entry once here, but may stand twice in a map.
  if (written && urlsOf(entries).every((url) => written.includes(url))) return body;
  report("is a map, so its links were gathered in one list at its start");
  // Another sign keeps a list that follows at once from joining this one.
  return `${listText(entries, body.trimStart().startsWith("*") ? "-" : "*")}\n${body}`;
}
