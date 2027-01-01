import Link from "next/link";
import type { ReactNode } from "react";
import type { BundleRow } from "@okfmono/okf-index/read";
import { mediaHrefOf } from "@okfmono/okf-index/config";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import { bundleAddress, folderAddress, folderImageAddress } from "../lib/addresses";
import type { Folder, FolderTree } from "../lib/folders";
import type { FolderImage } from "../lib/library";
import { LayoutImage } from "./layout-image";

/**
 * The tiles of the start page and of a folder page, without a frame: an
 * image 3:2, the kind, the name, a short accent rule, the description and
 * the extent. A folder shows the image the admin set for it, else the
 * photo of a folder, and never anything else (decision 97). A bundle
 * shows its cover image, else its initials over the picture of the layout
 * for bundles. The image is decoration, the name names the tile.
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

/** "Lamps, Kettle and 2 more": up to three names, then how many are left. */
export function contentsText(names: string[], t: Texts): string {
  const shown = names.slice(0, 3).join(", ");
  const rest = names.length - 3;
  return rest > 0 ? format(t.tiles.more, { names: shown, n: rest }) : shown;
}

/** Use the first two words, including mixed-case names such as ProjectAtlas. */
function initials(title: string) {
  const words = title.replace(/([a-z])([A-Z])/g, "$1 $2").match(/[\p{L}\p{N}]+/gu) ?? [];
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}

/** How many drawn covers `home.css` knows. */
const TONES = 4;

/** The same tone for the same key on every page. */
function tone(key: string) {
  let sum = 0;
  for (const c of key) sum = (sum * 31 + c.codePointAt(0)!) % 9973;
  return sum % TONES;
}

/** What a cover shows: the image of a bundle, else its drawn cover. */
export type CoverPiece = { key: string; title: string; image: string | null };

export function pieceOf(b: BundleRow): CoverPiece {
  return { key: b.slug, title: b.title, image: b.cover ? mediaHrefOf(b.slug, b.cover) : null };
}

/** An image as a cover: decoration, unchanged, without an optimizer, because the title names the tile. */
function CoverImage({ src }: { src: string }) {
  return <img src={src} alt="" loading="lazy" className="okf-cover__image" />;
}

/**
 * One cover: the image, or the initials of the title over the picture of the
 * layout for bundles, or over a drawn ground where the layout has none.
 */
export function Cover({ piece }: { piece: CoverPiece }) {
  if (piece.image) return <CoverImage src={piece.image} />;
  return (
    <span className="okf-cover__art" data-tone={tone(piece.key)} aria-hidden="true">
      <LayoutImage place="bundle-tile" loading="lazy" className="okf-cover__image" />
      <span>{initials(piece.title)}</span>
    </span>
  );
}

function Tile({
  href,
  cover,
  kind,
  title,
  description,
  extent,
  data,
}: {
  href: string;
  cover: ReactNode;
  kind: string;
  title: string;
  description?: string | null;
  extent: string;
  data: Record<string, string>;
}) {
  return (
    <li {...data}>
      <Link href={href} className="okf-tile group">
        <span className="okf-cover">{cover}</span>
        <span className="okf-eyebrow mt-4 block">{kind}</span>
        <h3 className="okf-tile__title">{title}</h3>
        <span className="accent-rule mt-3 block" />
        {description && <p className="okf-tile__text line-clamp-3">{description}</p>}
        <p className="mt-3 font-okf-mono text-xs text-okf-muted">{extent}</p>
      </Link>
    </li>
  );
}

/** The full size of the tiles; `home.css` has the smaller ones the slider chooses. */
const GRID = "okf-tiles grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3";

export function FolderGrid({
  folders,
  tree,
  images,
  bundles,
  label,
  t,
}: {
  folders: Folder[];
  tree: FolderTree;
  images: Map<string, FolderImage>;
  /** The bundles the visitor sees, for the names inside a folder. */
  bundles: BundleRow[];
  label: string;
  t: Texts;
}) {
  const bySlug = new Map(bundles.map((b) => [b.slug, b]));
  return (
    <ul className={GRID} aria-label={label}>
      {folders.map((f) => {
        const image = images.get(f.id);
        const under = tree.under(f.id);
        const inside = tree.bundles(f.id);
        const names = [
          ...under.map((u) => u.name),
          ...inside.map((s) => bySlug.get(s)?.title ?? s),
        ];
        return (
          <Tile
            key={f.id}
            href={folderAddress(f.id)}
            cover={
              image ? (
                <CoverImage src={folderImageAddress(f.id, image.version)} />
              ) : (
                <LayoutImage place="folder-tile" loading="lazy" className="okf-cover__image" />
              )
            }
            kind={t.tiles.folder}
            title={f.name}
            description={f.description ?? (names.length ? contentsText(names, t) : null)}
            extent={folderExtent(under.length, inside.length, t)}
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
          cover={<Cover piece={pieceOf(b)} />}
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
