import Link from "next/link";
import type { BundleRow } from "@okfmono/okf-index/read";
import { mediaHrefOf } from "@okfmono/okf-index/config";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import {
  BUNDLE_PHOTO,
  FOLDER_PHOTO,
  bundleAddress,
  folderAddress,
  folderImageAddress,
} from "../lib/addresses";
import type { Folder, FolderTree } from "../lib/folders";
import type { FolderImage } from "../lib/library";

/**
 * The tiles of the start page and of a folder page: an image 3:2, the kind,
 * the name, and the extent. A folder without a cover image shows the photo
 * of an empty steel folder, a bundle without a cover the photo of a stack
 * of pages; the image is decoration, the name names the tile.
 */

const plural = (n: number, one: string, many: string) => (n === 1 ? one : format(many, { n }));

/** "2 folders · 5 bundles", leaving out what is zero; "Empty" when both are. */
export function folderExtent(folders: number, bundles: number, t: Texts): string {
  const parts = [
    folders ? plural(folders, t.tiles.oneFolder, t.tiles.folders) : null,
    bundles ? plural(bundles, t.tiles.oneBundle, t.tiles.bundles) : null,
  ].filter((p): p is string => p !== null);
  return parts.length ? parts.join(" · ") : t.tiles.empty;
}

function Tile({
  href,
  image,
  kind,
  title,
  description,
  extent,
  data,
}: {
  href: string;
  image: string;
  kind: string;
  title: string;
  description?: string | null;
  extent: string;
  data: Record<string, string>;
}) {
  return (
    <li className="h-full" {...data}>
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-okf border border-okf-line bg-okf-canvas transition hover:border-okf-accent"
      >
        <div className="aspect-[3/2] overflow-hidden border-b border-okf-line bg-okf-surface">
          {/* Decoration, unchanged, without an optimizer: the title names the tile. */}
          <img
            src={image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
          />
        </div>
        <div className="flex flex-1 flex-col px-5 pt-4 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-okf-muted">
            {kind}
          </p>
          <h3 className="mt-1 text-lg font-medium leading-snug text-okf-ink group-hover:text-okf-accent">
            {title}
          </h3>
          {description && (
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-okf-text">
              {description}
            </p>
          )}
          <p className="mt-auto pt-3 font-okf-mono text-xs text-okf-muted">{extent}</p>
        </div>
      </Link>
    </li>
  );
}

const GRID = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";

export function FolderGrid({
  folders,
  tree,
  images,
  label,
  t,
}: {
  folders: Folder[];
  tree: FolderTree;
  images: Map<string, FolderImage>;
  label: string;
  t: Texts;
}) {
  return (
    <ul className={GRID} aria-label={label}>
      {folders.map((f) => {
        const image = images.get(f.id);
        return (
          <Tile
            key={f.id}
            href={folderAddress(f.id)}
            image={image ? folderImageAddress(f.id, image.version) : FOLDER_PHOTO}
            kind={t.tiles.folder}
            title={f.name}
            extent={folderExtent(tree.under(f.id).length, tree.bundles(f.id).length, t)}
            data={{ "data-folder": f.id }}
          />
        );
      })}
    </ul>
  );
}

export function BundleGrid({
  bundles,
  label,
  t,
}: {
  bundles: BundleRow[];
  label: string;
  t: Texts;
}) {
  return (
    <ul className={GRID} aria-label={label}>
      {bundles.map((b) => (
        <Tile
          key={b.slug}
          href={bundleAddress(b.slug)}
          image={b.cover ? mediaHrefOf(b.slug, b.cover) : BUNDLE_PHOTO}
          kind={t.tiles.bundle}
          title={b.title}
          description={b.description}
          extent={plural(b.concepts + b.otherPages, t.tiles.onePage, t.tiles.pages)}
          data={{ "data-bundle": b.slug }}
        />
      ))}
    </ul>
  );
}
