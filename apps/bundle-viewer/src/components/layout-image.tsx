import type { ComponentProps, ReactNode } from "react";
import { getTexts } from "../i18n/server";
import { appliedLayout, picturesOf } from "../lib/applied-layout";
import type { LayoutPlace } from "../lib/layouts";
import { LayoutPicture } from "./layout-picture";

/**
 * The picture of the layout for a place (`LAYOUT_PLACES`), or nothing where
 * the layout leaves the place empty. It carries the classes `okf-picture`
 * and `okf-picture--<place>`. Every picture of a layout comes through here,
 * so a page never names a file.
 */
export async function LayoutImage({
  place,
  own = false,
  className = "",
  ...rest
}: {
  place: LayoutPlace;
  /** Only a picture the layout brings itself, none taken over from the standard. */
  own?: boolean;
  /** The class of an element around the picture, which goes away with it. */
  frame?: string;
  /** What stands behind the picture in the page and goes away with it, such as a veil. */
  children?: ReactNode;
} & Omit<ComponentProps<"img">, "src" | "alt" | "children">) {
  const { locale } = await getTexts();
  return (
    <LayoutPicture
      {...rest}
      className={`okf-picture okf-picture--${place} ${className}`.trim()}
      pictures={picturesOf(place, locale, own)}
      layout={await appliedLayout()}
    />
  );
}
