import { ArrowRightIcon, ClockIcon } from "@heroicons/react/24/outline";
import { StarIcon } from "@heroicons/react/24/solid";
import { mediaHrefOf } from "@okfmono/okf-index/config";
import { type BundleRow, getPage, pageByRoute } from "@okfmono/okf-index/read";
import type { Texts } from "../i18n/en";
import { bundleAddress } from "../lib/addresses";
import { readingState } from "../lib/reading-list";
import { PanoramaBookmark } from "./panorama-bookmark";

export async function Panorama({
  bundle,
  t,
  last,
}: {
  bundle: BundleRow;
  t: Texts;
  last?: { href: string | null; title: string } | null;
}) {
  const page =
    pageByRoute(bundle.slug, "") ??
    (bundle.startPage ? getPage(bundle.slug, bundle.startPage) : null);
  const state = page ? await readingState(bundle.slug, page.route) : null;
  return (
    <div className="panorama">
      <section aria-labelledby="featured-title" className="panorama-banner">
        {bundle.cover && (
          <img
            className="panorama-cover"
            alt=""
            src={mediaHrefOf(bundle.slug, bundle.cover)}
            fetchPriority="high"
          />
        )}
        <div className="panorama-text">
          <p>
            <StarIcon aria-hidden="true" />
            {t.feature.label}
          </p>
          <h2 id="featured-title">{bundle.title}</h2>
          {bundle.description && <p className="line-clamp-2">{bundle.description}</p>}
        </div>
        <div className="panorama-actions">
          <a href={bundleAddress(bundle.slug)}>
            {t.feature.open}
            <ArrowRightIcon aria-hidden="true" />
          </a>
          {page && state && (
            <PanoramaBookmark
              key={bundle.slug}
              slug={bundle.slug}
              route={page.route}
              saved={state.saved}
              labels={t.personal}
            />
          )}
        </div>
      </section>
      {last?.href && (
        <a href={last.href} className="panorama-resume">
          <ClockIcon aria-hidden="true" />
          <span>
            {t.libraryHome.resume}: {last.title}
          </span>
          <ArrowRightIcon aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
