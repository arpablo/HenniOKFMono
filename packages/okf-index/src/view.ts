import {
  type BundleRow,
  type MediaRow,
  type NodeRow,
  type PageRow,
  type TreeNode,
  listMedia,
  listPages,
  outline,
  sequence,
  treeOf,
} from "./read.ts";
import { bundleHrefOf, mediaHrefOf, pageHrefOf } from "./config.ts";
import { isImage } from "@okfmono/okf/media";
import { type BundleFiles, dirOf } from "@okfmono/okf/resolve";

/**
 * What the pages of a reading application need from the index besides the
 * rows: the files a bundle knows for the resolver, the addresses of its pages
 * and media, the target of a tile and the table of contents of the reading
 * view. Everything is looked up in the index; no address is ever turned into
 * a file path. The addresses follow the configuration of the index
 * (`configureIndex`).
 */

/** An entry of the table of contents: a page, the active one marked. */
export type TocEntryView = { text: string; href: string | null; active: boolean };

/** A group of entries under a title that is no link. */
export type TocGroupView = { title: string; entries: TocEntryView[] };

/** A part of the table of contents; the title is null for loose pages of the top level. */
export type TocSectionView = { title: string | null; entries: (TocEntryView | TocGroupView)[] };

/** A file of a bundle as the renderer embeds or links it. */
export type MediaView = {
  href: string;
  type: string | null;
  width: number | null;
  height: number | null;
  image: boolean;
};

/** The pages and media of one bundle, looked up once per request. */
export type BundleView = {
  bundle: BundleRow;
  pages: PageRow[];
  byFile: Map<string, PageRow>;
  byId: Map<string, PageRow>;
  media: Map<string, MediaRow>;
  /** Every node of the outline, in order; `treeOf()` makes the tree of it. */
  outline: NodeRow[];
  /** What the resolver knows of the bundle, as the sync knew it. */
  files: BundleFiles;
  /** The order the bundle is read in, when it is not that of the folders; see `readAlong()`. */
  along?: { pages: ReadonlySet<string>; query: string };
};

/**
 * The view of a bundle that is read along a map: every address of a page
 * the map holds carries `query` (`?map=…`), so that a link in a text leads to
 * the place of that page in the map. Other pages keep their plain address.
 */
export function readAlong(view: BundleView, tree: TreeNode[], query: string): BundleView {
  return { ...view, along: { pages: new Set(treeSequence(tree)), query } };
}

/** The address of a page in the order the view is read in. */
function hrefIn(view: BundleView, page: PageRow, fragment?: string | null): string {
  const href = pageHrefOf(view.bundle.slug, page.route, fragment);
  if (!view.along?.pages.has(page.pageId)) return href;
  const hash = href.indexOf("#");
  return hash === -1
    ? href + view.along.query
    : href.slice(0, hash) + view.along.query + href.slice(hash);
}

export function bundleView(bundle: BundleRow): BundleView {
  const pages = listPages(bundle.slug);
  const media = new Map(listMedia(bundle.slug).map((m) => [m.path, m]));
  const nodes = outline(bundle.slug);
  const dirs = new Set<string>([""]);
  const addParents = (file: string) => {
    for (let d = dirOf(file); d !== ""; d = dirOf(d)) dirs.add(d);
  };
  for (const p of pages) addParents(p.file);
  for (const m of media.keys()) addParents(m);
  // Directories of the outline (`<dir>/`), also those that hold only folders.
  for (const n of nodes) if (n.id.endsWith("/")) dirs.add(n.id.slice(0, -1));
  return {
    bundle,
    pages,
    byFile: new Map(pages.map((p) => [p.file, p])),
    byId: new Map(pages.map((p) => [p.pageId, p])),
    media,
    outline: nodes,
    files: {
      pages: new Set(pages.map((p) => p.file)),
      assets: new Set(media.keys()),
      dirs,
      legacy: bundle.legacy,
    },
  };
}

/** The address of a page of the bundle by its file, or null. */
export function pageHref(
  view: BundleView,
  file: string,
  fragment?: string | null,
): string | null {
  const p = view.byFile.get(file);
  return p ? hrefIn(view, p, fragment) : null;
}

/** A file the media route serves, with its size, or null. */
export function mediaView(view: BundleView, file: string): MediaView | null {
  const m = view.media.get(file);
  if (!m || !m.type) return null;
  return {
    href: mediaHrefOf(view.bundle.slug, m.path, m.version),
    type: m.type,
    width: m.width,
    height: m.height,
    image: isImage(m.path),
  };
}

/**
 * Where the tile of a bundle leads: directly to its first page, the start
 * page; only a bundle without pages leads to its bundle page.
 */
export function startHref(bundle: BundleRow): string {
  const first = bundle.startPage ?? sequence(bundle.slug)[0]?.pageId ?? null;
  if (!first) return bundleHrefOf(bundle.slug);
  const page = listPages(bundle.slug).find((p) => p.pageId === first);
  return page ? pageHrefOf(bundle.slug, page.route) : bundleHrefOf(bundle.slug);
}

type Group = { title: string; entries: Array<TocEntryView | Group> };

/**
 * The outline in the shape `ReadingLayout` shows:
 * a node of the top level with children becomes a part, a deeper one with
 * children a group; consecutive single pages of the top level stand in a part
 * without title. A part or group with a page of its own lists that page first,
 * under the same name, because the title of a part is no link.
 */
export function tableOfContents(
  view: BundleView,
  tree: TreeNode[],
  active: string | null,
  /** What follows the title of a page, such as its lifecycle markers. */
  suffix: (page: PageRow) => string = () => "",
  /** A query that every address carries, such as the map chosen (`?map=…`). */
  query = "",
): TocSectionView[] {
  const entry = (n: TreeNode): TocEntryView => {
    const page = n.pageId ? view.byId.get(n.pageId) : undefined;
    return {
      text: page ? n.title + suffix(page) : n.title,
      href: page ? pageHrefOf(view.bundle.slug, page.route) + query : null,
      active: n.pageId !== null && n.pageId === active,
    };
  };
  const entries = (n: TreeNode): Array<TocEntryView | Group> => [
    ...(n.pageId ? [entry(n)] : []),
    ...n.children.map((c) =>
      c.children.length > 0 ? { title: c.title, entries: entries(c) } : entry(c),
    ),
  ];
  const parts: TocSectionView[] = [];
  for (const n of tree) {
    if (n.children.length > 0) {
      parts.push({
        title: n.title,
        entries: entries(n) as Array<TocEntryView | TocGroupView>,
      });
      continue;
    }
    const last = parts.at(-1);
    if (last && last.title === null) last.entries.push(entry(n));
    else parts.push({ title: null, entries: [entry(n)] });
  }
  return parts;
}

/** A page as a link: its title and address. */
export type PageLink = { title: string; href: string };

/** The page of a bundle with this pageId as a link, or null. */
export function pageLink(view: BundleView, pageId: string): PageLink | null {
  const p = view.byId.get(pageId);
  return p ? { title: p.title, href: hrefIn(view, p) } : null;
}

/** Where a page stands in its bundle: breadcrumb, previous and next, its number. */
export type PageNavigation = {
  /** The bundle, as the first step of the breadcrumb. */
  bundle: PageLink;
  /** The steps of the outline above the page, from the top; a folder without index is no link. */
  trail: Array<{ title: string; href: string | null }>;
  previous: PageLink | null;
  next: PageLink | null;
  /** The number of the page in the order of the outline, or null when the outline does not show it. */
  position: { number: number; count: number } | null;
};

/**
 * The navigation of a page from the outline of its bundle, or from another
 * tree in its shape, such as a map (a concept of the type `OKF-Map`)
 * (`mapTree()`); `query` then goes along on every address but the bundle's.
 */
export function pageNavigation(
  view: BundleView,
  pageId: string,
  tree: TreeNode[] = treeOf(view.outline),
  query = "",
): PageNavigation {
  const slug = view.bundle.slug;
  const order = treeSequence(tree);
  const at = order.indexOf(pageId);
  const link = (id: string) => {
    const l = pageLink(view, id);
    return l ? { ...l, href: l.href + query } : null;
  };
  return {
    bundle: { title: view.bundle.title, href: bundleHrefOf(slug) },
    trail: treeTrail(tree, pageId)
      .slice(0, -1)
      .map((n) => {
        const l = n.pageId ? link(n.pageId) : null;
        return { title: n.title, href: l?.href ?? null };
      }),
    previous: at > 0 ? link(order[at - 1]) : null,
    next: at >= 0 && at + 1 < order.length ? link(order[at + 1]) : null,
    position: at >= 0 ? { number: at + 1, count: order.length } : null,
  };
}

/** Every page of a tree once, in its order. */
export function treeSequence(tree: TreeNode[]): string[] {
  const seen = new Set<string>();
  const walk = (nodes: TreeNode[]) => {
    for (const n of nodes) {
      if (n.pageId) seen.add(n.pageId);
      walk(n.children);
    }
  };
  walk(tree);
  return [...seen];
}

/** The way from the top of a tree to the first node of a page; empty if none shows it. */
export function treeTrail(tree: TreeNode[], pageId: string): TreeNode[] {
  for (const n of tree) {
    if (n.pageId === pageId) return [n];
    const below = treeTrail(n.children, pageId);
    if (below.length > 0) return [n, ...below];
  }
  return [];
}
