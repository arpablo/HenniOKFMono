import {
  type BundleRow,
  type MediaRow,
  type PageRow,
  type TreeNode,
  getBundle,
  listMedia,
  listPages,
  outline,
  pageByRoute,
  sequence,
} from "./read";
import { bundleHrefOf, mediaHrefOf, pageHrefOf } from "./config";
import { isImage } from "@okfmono/okf/media";
import { linkRoute } from "@okfmono/okf/bundle";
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
  /** What the resolver knows of the bundle, as the sync knew it. */
  files: BundleFiles;
};

export function bundleView(bundle: BundleRow): BundleView {
  const pages = listPages(bundle.slug);
  const media = new Map(listMedia(bundle.slug).map((m) => [m.path, m]));
  const dirs = new Set<string>([""]);
  const addParents = (file: string) => {
    for (let d = dirOf(file); d !== ""; d = dirOf(d)) dirs.add(d);
  };
  for (const p of pages) addParents(p.file);
  for (const m of media.keys()) addParents(m);
  // Directories of the outline (`<dir>/`), also those that hold only folders.
  for (const n of outline(bundle.slug)) if (n.id.endsWith("/")) dirs.add(n.id.slice(0, -1));
  return {
    bundle,
    pages,
    byFile: new Map(pages.map((p) => [p.file, p])),
    byId: new Map(pages.map((p) => [p.pageId, p])),
    media,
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
  return p ? pageHrefOf(view.bundle.slug, p.route, fragment) : null;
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
 * The address of `okf-bundle:<bundle>/<path>`: a page of another bundle of the
 * instance, or null when it does not exist (then the link is broken).
 */
export function bundleLinkHref(
  bundle: string,
  path: string,
  fragment?: string | null,
): string | null {
  if (!getBundle(bundle)) return null;
  const p = pageByRoute(bundle, linkRoute(path));
  return p ? pageHrefOf(bundle, p.route, fragment) : null;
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
): TocSectionView[] {
  const entry = (n: TreeNode): TocEntryView => {
    const page = n.pageId ? view.byId.get(n.pageId) : undefined;
    return {
      text: page ? n.title + suffix(page) : n.title,
      href: page ? pageHrefOf(view.bundle.slug, page.route) : null,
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
