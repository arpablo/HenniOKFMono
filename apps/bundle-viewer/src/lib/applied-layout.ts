import { cache } from "react";
import { currentPersonalStyle } from "@okfmono/okf-next/personal-style";
import type { Locale } from "@okfmono/okf-react/i18n";
import { type ResolvedLayout, resolveLayout } from "@okfmono/okf-styles/layout";
import { appliedStyle, customStyles } from "@okfmono/okf-styles/store";
import { ensureInstance } from "./instance";
import { LAYOUT_FILES } from "./layout-files";
import { type LayoutPlace, STANDARD_LAYOUT, type ViewerLayout } from "./layouts";

/**
 * The pictures of the layouts as a page shows them. A page carries the
 * addresses of a place for every layout, so that a preview shows them at
 * once; only the picture of the layout that applies is fetched.
 */

/** A picture ready for the page, in the language of the reader. */
export type PlacedPicture = {
  src: string;
  width: number;
  height: number;
  alt: string;
  focus?: string;
};
/** One place: its picture in each layout by identifier; null where it stays empty. */
export type PlacedPictures = Record<string, PlacedPicture | null>;

const manifestOf = (id: string) => LAYOUT_FILES[id].manifest as ViewerLayout;

const RESOLVED: Record<string, ResolvedLayout<LayoutPlace>> = Object.fromEntries(
  Object.keys(LAYOUT_FILES).map((id) => [
    id,
    resolveLayout<LayoutPlace>(manifestOf(id), manifestOf(STANDARD_LAYOUT)),
  ]),
);

/**
 * The pictures of a place. With `own`, a layout that takes the picture over
 * from the standard shows none, and neither does the standard.
 */
export function picturesOf(place: LayoutPlace, locale: Locale, own = false): PlacedPictures {
  const pictures: PlacedPictures = {};
  for (const [id, layout] of Object.entries(RESOLVED)) {
    const picture = layout.images[place];
    if (!picture || (own && picture.layout === STANDARD_LAYOUT)) {
      pictures[id] = null;
      continue;
    }
    const { src, width, height } = LAYOUT_FILES[picture.layout].pictures[picture.file];
    pictures[id] = {
      src,
      width,
      height,
      alt: picture.alt?.[locale] ?? "",
      ...(picture.focus && { focus: picture.focus }),
    };
  }
  return pictures;
}

/** The layout that applies for the visitor; a custom variant has the pictures of its base. */
export const appliedLayout = cache(async (): Promise<string> => {
  await ensureInstance();
  return appliedStyle(customStyles(), await currentPersonalStyle()).base;
});
