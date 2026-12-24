import Link from "next/link";
import type { BundleRow } from "@okfmono/okf-index/read";
import type { Texts } from "../i18n/en";
import { bundleAddress } from "../lib/addresses";
import { LayoutImage } from "./layout-image";
import { pieceOf } from "./tiles";

/**
 * The featured bundle as the head of the start page, in place of the head
 * of the library: its cover fills the head under a dark veil, and on it
 * stand the label, its title, its description and the way into it. A bundle without
 * a cover shows the head of the library where the layout has its own one,
 * else it keeps the dark ground of the head (decision 98).
 */
export function Panorama({ bundle, t }: { bundle: BundleRow; t: Texts }) {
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
        <span className="okf-eyebrow block">{t.feature.label}</span>
        <h1 id="featured-title" className="mt-3 max-w-3xl">
          {bundle.title}
        </h1>
        {bundle.description && (
          <p className="okf-feature__text mt-4 line-clamp-2 text-lg">{bundle.description}</p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href={bundleAddress(bundle.slug)} className="okf-feature__open">
            {t.feature.open} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
