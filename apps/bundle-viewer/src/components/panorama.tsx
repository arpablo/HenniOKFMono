import Link from "next/link";
import type { BundleRow } from "@okfmono/okf-index/read";
import type { Texts } from "../i18n/en";
import { bundleAddress } from "../lib/addresses";
import { Cover, pieceOf } from "./tiles";

/**
 * The featured bundle on the start page: its cover beside its title, its
 * description and the way into it, and the page the visitor read last.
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
    <section aria-labelledby="featured-title" className="okf-feature mt-12">
      <span className="okf-cover">
        <Cover piece={pieceOf(bundle)} />
      </span>
      <div className="okf-feature__text">
        <p className="okf-eyebrow">{t.feature.label}</p>
        <h2 id="featured-title">{bundle.title}</h2>
        <span className="accent-rule mt-4 block" />
        {bundle.description && (
          <p className="mt-4 line-clamp-3 leading-relaxed text-okf-text">
            {bundle.description}
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={bundleAddress(bundle.slug)}
            className="okf-button okf-button--primary gap-2"
          >
            {t.feature.open} <span aria-hidden>→</span>
          </Link>
          {last?.href && (
            <Link href={last.href} className="okf-button max-w-full" title={last.title}>
              <span className="truncate">
                {t.libraryHome.resume}: {last.title}
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
