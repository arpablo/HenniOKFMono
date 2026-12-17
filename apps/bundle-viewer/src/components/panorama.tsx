import Link from "next/link";
import type { BundleRow } from "@okfmono/okf-index/read";
import type { Texts } from "../i18n/en";
import { bundleAddress } from "../lib/addresses";
import { Cover, pieceOf } from "./tiles";

/**
 * The featured bundle as a compact card in the head of the start page,
 * beside the search: its cover small, the label, its title, its
 * description and the way into it, and below them the page the visitor read last. It takes no
 * room of its own on the page (decision 97).
 */
export function Panorama({
  bundle,
  t,
  last,
}: {
  bundle: BundleRow;
  t: Texts;
  last?: { href: string | null; title: string } | null;
}) {
  return (
    <section aria-labelledby="featured-title" className="okf-feature">
      <Link href={bundleAddress(bundle.slug)} className="okf-feature__open">
        <span className="okf-cover">
          <Cover piece={pieceOf(bundle)} />
        </span>
        <span className="min-w-0">
          <span className="okf-eyebrow block">{t.feature.label}</span>
          <h2 id="featured-title" className="line-clamp-2">
            {bundle.title}
          </h2>
          {bundle.description && (
            <span className="okf-feature__text line-clamp-2">{bundle.description}</span>
          )}
          <span className="okf-feature__more">
            {t.feature.open} <span aria-hidden>→</span>
          </span>
        </span>
      </Link>
      {last?.href && (
        <Link href={last.href} className="okf-feature__resume truncate" title={last.title}>
          {t.libraryHome.resume}: {last.title}
        </Link>
      )}
    </section>
  );
}
