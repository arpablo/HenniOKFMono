import { headers } from "next/headers";
import { cache } from "react";
import { currentPersonalStyle } from "@okfmono/okf-next/personal-style";
import type { Locale } from "@okfmono/okf-react/i18n";
import { appliedStyle, customStyles, knownStyle } from "@okfmono/okf-styles/store";
import { currentStyleId } from "@okfmono/okf-styles/style";
import { ensureInstance } from "./instance";
import { featureActive } from "./extensions";
import { LAYOUT_FILES } from "./layout-files";
import { type LayoutPlace, STANDARD_LAYOUT } from "./layouts";
import { loadLibrary } from "./load";
import { type LayoutRules, layoutOfPlace, placeOf, somePlaceHasLayout } from "./place";
import { ADDRESS_HEADER } from "./place-header";
import { RESOLVED_LAYOUTS } from "./shipped-layouts";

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

/**
 * The pictures of a place. With `own`, a layout that takes the picture over
 * from the standard shows none, and neither does the standard.
 */
export function picturesOf(place: LayoutPlace, locale: Locale, own = false): PlacedPictures {
  const pictures: PlacedPictures = {};
  for (const [id, layout] of Object.entries(RESOLVED_LAYOUTS)) {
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

const rules = (): LayoutRules => ({
  known: knownStyle,
  byBundle: featureActive("bundle-layout"),
});

/**
 * The style variant of the place this request shows, or null: the one its
 * bundle names, else the one of its folder. It comes before the visitor's
 * own choice.
 */
export const placeLayout = cache(async (): Promise<string | null> => {
  await ensureInstance();
  const address = (await headers()).get(ADDRESS_HEADER);
  const place = address ? placeOf(address) : null;
  const layout = place && layoutOfPlace(await loadLibrary(), place, rules());
  return layout ? currentStyleId(layout) : null;
});

/** Whether some folder or bundle has a layout of its own, so that a choice does not reach everywhere. */
export async function placesHaveLayouts(): Promise<boolean> {
  await ensureInstance();
  return somePlaceHasLayout(await loadLibrary(), rules());
}

/** The layout that applies for the visitor; a custom variant has the pictures of its base. */
export const appliedLayout = cache(async (): Promise<string> => {
  await ensureInstance();
  return appliedStyle(customStyles(), await currentPersonalStyle(), await placeLayout()).base;
});
