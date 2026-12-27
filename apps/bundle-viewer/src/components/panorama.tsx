import Link from "next/link";
import { bundleView } from "@okfmono/okf-index/view";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import { bundleAddress } from "../lib/addresses";
import type { Featured } from "../lib/featured";
import { mapEntry } from "../lib/map-entry";
import { LayoutImage } from "./layout-image";
import { pieceOf } from "./tiles";

/**
 * The featured bundle as the head of the start page, in place of the head
 * of the library: its cover fills the head under a dark veil, and on it
 * stand the label, its title, its description and the way into it. A bundle without
 * a cover shows the head of the library where the layout has its own one,
 * else it keeps the dark ground of the head (decision 98). A featured map
 * stands there the same way, on the cover of its bundle, which the label
 * names, and opens as its card on the start page of the bundle does.
 */
export function Panorama({ featured, t }: { featured: Featured; t: Texts }) {
  const { bundle, map } = featured;
  const shown = map
    ? {
        ...mapEntry(bundleView(bundle), map),
        label: format(t.feature.mapLabel, { bundle: bundle.title }),
        title: map.title,
        open: t.bundleHome.openMap,
      }
    : {
        label: t.feature.label,
        title: bundle.title,
        description: bundle.description,
        href: bundleAddress(bundle.slug),
        open: t.feature.open,
      };
  const { image } = pieceOf(bundle);
  return (
    <section aria-labelledby="featured-title" className="okf-masthead okf-feature">
      {image && (
        <>
          {/* Decoration, unchanged, without an optimizer: the title names it. */}
          <img src={image} alt="" className="okf-masthead__image" />
          <span className="okf-masthead__veil" />
        </>
      )}
      {!image && (
        <LayoutImage place="library-head" own>
          <span className="okf-masthead__veil" />
        </LayoutImage>
      )}
      <div className="okf-masthead__body mx-auto max-w-okf-page px-4 py-14 md:px-6 md:py-20">
        <span className="okf-eyebrow block">{shown.label}</span>
        <h1 id="featured-title" className="mt-3 max-w-3xl">
          {shown.title}
        </h1>
        {shown.description && (
          <p className="okf-feature__text mt-4 line-clamp-2 text-lg">{shown.description}</p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={shown.href} className="okf-feature__open">
            {shown.open} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
