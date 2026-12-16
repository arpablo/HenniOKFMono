import Link from "next/link";
import type { ReactNode } from "react";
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
            description={f.description}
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

/**
 * The cards of the start page: smaller than the tiles, without a photo of
 * their own kind. A folder card shows its cover image, else the photo of a
 * folder; a bundle card its cover, else a small symbol; then the name, a line
 * that says what is inside, and the extent.
 */

/*
 * The symbols of a folder and a bundle in two tones: a back part and a
 * front part. `src/app/icons.css` colours them for each layout.
 */
function FolderSymbol() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" className="okf-sym" aria-hidden>
      <path
        className="okf-sym__back"
        d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.4l2.1 2.1h8.5A1.5 1.5 0 0 1 21 8.6V11H3Z"
      />
      <path
        className="okf-sym__front"
        d="M2.4 10.6h19.2l-1.3 8.1a1.6 1.6 0 0 1-1.6 1.3H5.3a1.6 1.6 0 0 1-1.6-1.3Z"
      />
    </svg>
  );
}

function BundleSymbol() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" className="okf-sym" aria-hidden>
      <path className="okf-sym__back" d="M9 2.5h8.6A1.9 1.9 0 0 1 19.5 4.4V17H17V5H9Z" />
      <path
        className="okf-sym__front"
        d="M4.5 6.9A1.9 1.9 0 0 1 6.4 5h8.2a1.9 1.9 0 0 1 1.9 1.9v12.7a1.9 1.9 0 0 1-1.9 1.9H6.4a1.9 1.9 0 0 1-1.9-1.9Z"
      />
      <path className="okf-sym__line" d="M7.6 10h5.8M7.6 13.2h5.8M7.6 16.4h3.6" />
    </svg>
  );
}

/** "Lamps, Kettle and 2 more": up to three names, then how many are left. */
export function contentsText(names: string[], t: Texts): string {
  const shown = names.slice(0, 3).join(", ");
  const rest = names.length - 3;
  return rest > 0 ? format(t.tiles.more, { names: shown, n: rest }) : shown;
}

/** Use the first two words, including mixed-case names such as ProjectAtlas. */
function initials(title: string) {
  const words = title.replace(/([a-z])([A-Z])/g, "$1 $2").match(/[\p{L}\p{N}]+/gu) ?? [];
  return (
    words
      .slice(0, 2)
      .map((word) => Array.from(word)[0])
      .join("")
      .toUpperCase() || undefined
  );
}

function Card({
  href,
  image,
  symbol,
  title,
  description,
  extent,
  data,
}: {
  href: string;
  image: string | null;
  symbol: ReactNode;
  title: string;
  description?: string | null;
  extent: string;
  data: Record<string, string>;
}) {
  return (
    <li className="h-full" {...data}>
      <Link
        href={href}
        className="catalog-card group flex h-full gap-4 rounded-okf border border-okf-line bg-okf-canvas p-4 transition hover:border-okf-accent"
      >
        <div
          aria-hidden="true"
          data-initials={image || !data["data-bundle"] ? undefined : initials(title)}
          className="catalog-cover flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-okf bg-okf-surface text-okf-muted"
        >
          {/* Decoration, unchanged, without an optimizer: the title names the card. */}
          {image ? (
            <img src={image} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            symbol
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="font-medium leading-snug text-okf-ink group-hover:text-okf-accent">
            {title}
          </h3>
          {description && (
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-okf-text">
              {description}
            </p>
          )}
          <p className="mt-auto pt-2 font-okf-mono text-xs text-okf-muted">{extent}</p>
        </div>
      </Link>
    </li>
  );
}

const CARDS = "catalog-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

export function FolderCards({
  folders,
  tree,
  images,
  titles,
  label,
  t,
}: {
  folders: Folder[];
  tree: FolderTree;
  images: Map<string, FolderImage>;
  /** The title of each bundle by its slug. */
  titles: Map<string, string>;
  label: string;
  t: Texts;
}) {
  return (
    <ul className={CARDS} aria-label={label}>
      {folders.map((f) => {
        const image = images.get(f.id);
        const under = tree.under(f.id);
        const bundles = tree.bundles(f.id);
        const names = [...under.map((u) => u.name), ...bundles.map((s) => titles.get(s) ?? s)];
        return (
          <Card
            key={f.id}
            href={folderAddress(f.id)}
            image={image ? folderImageAddress(f.id, image.version) : FOLDER_PHOTO}
            symbol={<FolderSymbol />}
            title={f.name}
            description={f.description ?? (names.length ? contentsText(names, t) : null)}
            extent={folderExtent(under.length, bundles.length, t)}
            data={{ "data-folder": f.id }}
          />
        );
      })}
    </ul>
  );
}

export function BundleCards({
  bundles,
  label,
  t,
}: {
  bundles: BundleRow[];
  label: string;
  t: Texts;
}) {
  return (
    <ul className={CARDS} aria-label={label}>
      {bundles.map((b) => (
        <Card
          key={b.slug}
          href={bundleAddress(b.slug)}
          image={b.cover ? mediaHrefOf(b.slug, b.cover) : null}
          symbol={<BundleSymbol />}
          title={b.title}
          description={b.description}
          extent={plural(b.concepts + b.otherPages, t.tiles.onePage, t.tiles.pages)}
          data={{ "data-bundle": b.slug }}
        />
      ))}
    </ul>
  );
}
