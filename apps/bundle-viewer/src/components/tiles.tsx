import Link from "next/link";
import type { BundleRow } from "@okfmono/okf-index/read";
import { mediaHrefOf } from "@okfmono/okf-index/config";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import { bundleAddress, folderAddress, folderImageAddress } from "../lib/addresses";
import type { Folder, FolderTree } from "../lib/folders";
import type { FolderImage } from "../lib/library";

/**
 * The tiles of the start page and of a folder page, without a frame: an
 * image 3:2, the kind, the name, a short accent rule, the description and
 * the extent. A bundle shows its cover image, a folder its own image. A
 * bundle without a cover shows a drawn cover with its initials, a folder
 * without an image the covers of up to four bundles inside it. The image
 * is decoration, the name names the tile.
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

/** One cover: the image, or the drawn cover with the initials of the title. */
export function Cover({ piece }: { piece: CoverPiece }) {
  if (piece.image)
    // Decoration, unchanged, without an optimizer: the title names the tile.
    return <img src={piece.image} alt="" loading="lazy" className="okf-cover__image" />;
  return (
    <span className="okf-cover__art" data-tone={tone(piece.key)} aria-hidden="true">
      <span>{initials(piece.title)}</span>
    </span>
  );
}

/** The covers of a folder: one, two side by side, or four as a square. */
function Mosaic({ pieces }: { pieces: CoverPiece[] }) {
  const shown = pieces.length >= 4 ? pieces.slice(0, 4) : pieces.slice(0, 2);
  return (
    <span className="okf-cover__mosaic" data-pieces={shown.length}>
      {shown.map((p) => (
        <Cover key={p.key} piece={p} />
      ))}
    </span>
  );
}

function Tile({
  href,
  pieces,
  kind,
  title,
  description,
  extent,
  data,
}: {
  href: string;
  pieces: CoverPiece[];
  kind: string;
  title: string;
  description?: string | null;
  extent: string;
  data: Record<string, string>;
}) {
  return (
    <li {...data}>
      <Link href={href} className="okf-tile group">
        <span className="okf-cover">
          {pieces.length === 1 ? <Cover piece={pieces[0]} /> : <Mosaic pieces={pieces} />}
        </span>
        <span className="okf-eyebrow mt-4 block">{kind}</span>
        <h3 className="okf-tile__title">{title}</h3>
        <span className="accent-rule mt-3 block" />
        {description && <p className="okf-tile__text line-clamp-3">{description}</p>}
        <p className="mt-3 font-okf-mono text-xs text-okf-muted">{extent}</p>
      </Link>
    </li>
  );
}

const GRID = "grid grid-cols-1 gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3";

/** The slugs of the bundles in a folder and below it, each once, in order. */
function slugsBelow(tree: FolderTree, id: string, seen = new Set<string>()): Set<string> {
  for (const slug of tree.bundles(id)) seen.add(slug);
  for (const f of tree.under(id)) slugsBelow(tree, f.id, seen);
  return seen;
}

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
  /** The bundles the visitor sees, for the covers and the names inside a folder. */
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
        const below = [...slugsBelow(tree, f.id)]
          .map((s) => bySlug.get(s))
          .filter((b) => b !== undefined)
          .map(pieceOf)
          // Covers with an image first: a folder looks like what it holds.
          .sort((a, b) => Number(!a.image) - Number(!b.image));
        const pieces = image
          ? [{ key: f.id, title: f.name, image: folderImageAddress(f.id, image.version) }]
          : below.length > 0
            ? below
            : [{ key: f.id, title: f.name, image: null }];
        return (
          <Tile
            key={f.id}
            href={folderAddress(f.id)}
            pieces={pieces}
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
          pieces={[pieceOf(b)]}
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
