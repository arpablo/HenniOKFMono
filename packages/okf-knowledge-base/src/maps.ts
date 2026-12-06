import path from "node:path";
import type { List, ListItem } from "mdast";
import { toString } from "mdast-util-to-string";
import { pageHrefOf } from "@okfmono/okf-index/config";
import { type PageRow, readPageSource } from "@okfmono/okf-index/read";
import type {
  BundleView,
  TocEntryView,
  TocGroupView,
  TocSectionView,
} from "@okfmono/okf-index/view";
import { parseBody } from "@okfmono/okf/markdown";
import { ID_KEY, MAP_FOLDER, MAP_TYPE } from "./import";
import { MAP_PARAM } from "./param";

/**
 * The maps of the knowledge base bundle as navigation: a map is a page of type `Map` whose body is a
 * nested list of links. Under a map the reading view takes the outline,
 * previous and next and the breadcrumb from that list; the map travels in
 * the address as `?map=<name>`. A page read without a map shows the maps
 * it stands in, and the reader chooses.
 */

export { MAP_PARAM };

export type MapNode = {
  title: string;
  /** The page the entry links, or null: a section, or a link that leads nowhere. */
  pageId: string | null;
  children: MapNode[];
};

export type KnowledgeMap = {
  page: PageRow;
  /** The file name without `.md`: the value of `?map=`. */
  name: string;
  nodes: MapNode[];
  /** Every page of the map once, in its order. */
  order: string[];
  /** Per page the titles of the sections above it. */
  trail: Map<string, string[]>;
};

/** The identifier of the information object a page is, or null. */
export function ioOf(page: Pick<PageRow, "frontMatter">): string | null {
  const id = page.frontMatter?.[ID_KEY];
  return typeof id === "string" && id !== "" ? id : null;
}

/** Whether a page is a map of the knowledge base bundle. */
export function isMap(page: Pick<PageRow, "file" | "type">): boolean {
  return page.type === MAP_TYPE && page.file.startsWith(`${MAP_FOLDER}/`);
}

function nodesOf(list: List, view: BundleView, from: string): MapNode[] {
  return list.children.map((item: ListItem): MapNode => {
    const first = item.children[0];
    const link =
      first?.type === "paragraph" && first.children[0]?.type === "link"
        ? first.children[0]
        : null;
    let pageId: string | null = null;
    if (link && !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(link.url)) {
      try {
        const target = path.posix.normalize(
          path.posix.join(path.posix.dirname(from), decodeURIComponent(link.url.split("#")[0])),
        );
        pageId = view.byFile.get(target)?.pageId ?? null;
      } catch {
        pageId = null;
      }
    }
    const below = item.children.filter((c): c is List => c.type === "list");
    return {
      title: first ? toString(first) : "",
      pageId,
      children: below.flatMap((l) => nodesOf(l, view, from)),
    };
  });
}

/** The maps of a bundle, read from their files, by title. */
export function readMaps(view: BundleView): KnowledgeMap[] {
  const maps: KnowledgeMap[] = [];
  for (const page of view.pages) {
    if (!isMap(page)) continue;
    const source = readPageSource(view.bundle, page);
    if (!source) continue;
    const lists = parseBody(source.body).children.filter((n): n is List => n.type === "list");
    const nodes = lists.flatMap((l) => nodesOf(l, view, page.file));
    const order: string[] = [];
    const trail = new Map<string, string[]>();
    const walk = (list: MapNode[], above: string[]) => {
      for (const n of list) {
        if (n.pageId && !trail.has(n.pageId)) {
          order.push(n.pageId);
          trail.set(n.pageId, above);
        }
        // An entry with children is a section, whether it links a page or not.
        walk(n.children, n.children.length > 0 ? [...above, n.title] : above);
      }
    };
    walk(nodes, []);
    maps.push({ page, name: path.posix.basename(page.file, ".md"), nodes, order, trail });
  }
  return maps.sort((a, b) => a.page.title.localeCompare(b.page.title, "en"));
}

/** An address with the map in it; the fragment stays last. */
export function withMap(href: string, map: string): string {
  const hash = href.indexOf("#");
  const base = hash === -1 ? href : href.slice(0, hash);
  const rest = hash === -1 ? "" : href.slice(hash);
  return `${base}${base.includes("?") ? "&" : "?"}${MAP_PARAM}=${encodeURIComponent(map)}${rest}`;
}

/** The address of a page under a map; of a page the map does not hold, without it. */
export function hrefUnder(view: BundleView, map: KnowledgeMap | null, page: PageRow): string {
  const href = pageHrefOf(view.bundle.slug, page.route);
  if (!map) return href;
  return map.page.pageId === page.pageId || map.trail.has(page.pageId)
    ? withMap(href, map.name)
    : href;
}

/**
 * The map under which a page is read: the page itself when it is a map,
 * else the map the address names, when it holds the page. There is no
 * default.
 */
export function mapFor(
  maps: KnowledgeMap[],
  page: PageRow,
  named: string | null,
): KnowledgeMap | null {
  const own = maps.find((m) => m.page.pageId === page.pageId);
  if (own) return own;
  if (!named) return null;
  const map = maps.find((m) => m.name === named);
  return map && map.trail.has(page.pageId) ? map : null;
}

/** The maps that hold a page. */
export function mapsWith(maps: KnowledgeMap[], pageId: string): KnowledgeMap[] {
  return maps.filter((m) => m.trail.has(pageId));
}

/**
 * The files that are the same information object as a page: one per
 * target where a link resolves differently per map.
 */
export function variantsOf(view: BundleView, page: PageRow): PageRow[] {
  const id = ioOf(page);
  if (!id) return [];
  return view.pages.filter((p) => p.pageId !== page.pageId && ioOf(p) === id);
}

/** The map as the table of contents of the reading view. */
export function mapToc(
  view: BundleView,
  map: KnowledgeMap,
  active: string,
  suffix: (page: PageRow) => string = () => "",
): TocSectionView[] {
  const entry = (n: MapNode): TocEntryView => {
    const page = n.pageId ? view.byId.get(n.pageId) : undefined;
    return {
      text: page ? n.title + suffix(page) : n.title,
      href: page ? hrefUnder(view, map, page) : null,
      active: n.pageId !== null && n.pageId === active,
    };
  };
  const entries = (n: MapNode): Array<TocEntryView | TocGroupView> => [
    ...(n.pageId ? [entry(n)] : []),
    ...n.children.map((c) =>
      c.children.length > 0
        ? ({ title: c.title, entries: entries(c) } as TocGroupView)
        : entry(c),
    ),
  ];
  const parts: TocSectionView[] = [
    {
      title: null,
      entries: [
        {
          text: map.page.title,
          href: hrefUnder(view, map, map.page),
          active: map.page.pageId === active,
        },
      ],
    },
  ];
  for (const n of map.nodes) {
    if (n.children.length > 0) {
      parts.push({ title: n.title, entries: entries(n) });
      continue;
    }
    const last = parts.at(-1)!;
    if (last.title === null) last.entries.push(entry(n));
    else parts.push({ title: null, entries: [entry(n)] });
  }
  return parts;
}
