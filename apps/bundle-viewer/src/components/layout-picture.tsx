"use client";

import { type ComponentProps, type CSSProperties, type ReactNode } from "react";
import { useSyncExternalStore } from "react";
import type { PlacedPictures } from "../lib/applied-layout";

/**
 * The part of `LayoutImage` that runs in the browser. The server renders the
 * picture of the layout that applies; from then on the picture follows
 * `data-style` on `html`, which carries the layout. So a preview, a newly
 * chosen layout and the way to another page never show the colours of one
 * layout with the pictures of another.
 */

function subscribe(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributeFilter: ["data-style"] });
  return () => observer.disconnect();
}
const shown = () => document.documentElement.getAttribute("data-style");

export function LayoutPicture({
  pictures,
  layout,
  frame,
  children,
  style,
  ...rest
}: {
  pictures: PlacedPictures;
  /** The layout the server found to apply. */
  layout: string;
  frame?: string;
  children?: ReactNode;
} & Omit<ComponentProps<"img">, "src" | "alt" | "children">) {
  const current = useSyncExternalStore(subscribe, shown, () => layout);
  const picture = pictures[current && current in pictures ? current : layout];
  if (!picture) return null;
  const { focus, ...image } = picture;
  const focused = focus && ({ "--okf-picture-focus": focus } as CSSProperties);
  // Unchanged, without an optimizer: the files are made for their places.
  const element = (
    <>
      <img {...image} {...rest} style={focused ? { ...style, ...focused } : style} />
      {children}
    </>
  );
  return frame ? <div className={frame}>{element}</div> : element;
}
