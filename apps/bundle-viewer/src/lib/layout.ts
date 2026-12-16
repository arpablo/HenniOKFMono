import { currentPersonalStyle } from "@okfmono/okf-next/personal-style";
import { appliedStyle, customStyles } from "@okfmono/okf-styles/store";

/** The layouts with a start page of their own, for the library and for each bundle. */
export type CollectionLayout = "prism" | "carbon" | "salvia";

/**
 * The layout of the start pages for the visitor of this page: the base of
 * the style variant that applies, with the visitor's own choice, if it is
 * one of the layouts with a start page of their own; otherwise null.
 */
export async function collectionLayout(): Promise<CollectionLayout | null> {
  const { base } = appliedStyle(customStyles(), await currentPersonalStyle());
  return base === "prism" || base === "carbon" || base === "salvia" ? base : null;
}
