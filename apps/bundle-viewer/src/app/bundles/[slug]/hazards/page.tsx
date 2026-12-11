import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bundleHazards, hazardConcepts } from "@okfmono/okf-index/hazards";
import { extensionOn, getBundle } from "@okfmono/okf-index/read";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../../components/notices";
import { getTexts } from "../../../../i18n/server";
import { bundleAddress, pageAddress } from "../../../../lib/addresses";
import { bundleOf, loadLibrary } from "../../../../lib/load";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const bundle = bundleOf(await loadLibrary(), decodeURIComponent((await params).slug));
  if (!bundle) return {};
  return { title: format((await getTexts()).t.hazards.title, { bundle: bundle.title }) };
}

/**
 * The hazards of one bundle: its concepts of the type `OKF-Hazard`, the
 * gravest level first, each with its signal word, its description and the
 * pages it belongs to. 404 while the extension `hazards` is off.
 */
export default async function BundleHazardsPage({ params }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const bundle = bundleOf(loaded, decodeURIComponent((await params).slug));
  if (!bundle || !extensionOn("hazards")) notFound();
  const H = t.hazards;
  const hazards = bundleHazards(bundle.slug);
  return (
    <section className="mx-auto max-w-4xl px-4 py-10" data-hazards-of={bundle.slug}>
      <p className="text-sm">
        <Link href={bundleAddress(bundle.slug)} className="okf-link">
          {format(H.back, { bundle: bundle.title })}
        </Link>
      </p>
      <h1 className="okf-title mt-4">{format(H.title, { bundle: bundle.title })}</h1>
      <p className="okf-muted">{H.text}</p>
      {hazards.length === 0 ? (
        <p className="mt-6">{H.none}</p>
      ) : (
        <ul className="mt-6 border-t border-okf-line">
          {hazards.map((h) => {
            const concepts = hazardConcepts(h.bundle, h.pageId);
            const word = h.level
              ? t.reading.hazards.signals[h.level]
              : t.reading.hazards.unknown;
            return (
              <li
                key={h.pageId}
                className="border-b border-okf-line py-4"
                data-hazard={h.level ?? "unknown"}
              >
                <p>
                  <span className={`okf-hazard-word okf-hazard--${h.level ?? "unknown"}`}>
                    {word}
                  </span>{" "}
                  <Link
                    href={pageAddress(h.bundle, h.route)}
                    className="font-medium text-okf-ink hover:text-okf-accent hover:underline"
                  >
                    {h.title}
                  </Link>
                </p>
                {h.description && <p className="mt-1 text-sm text-okf-text">{h.description}</p>}
                <p className="mt-2 text-sm text-okf-muted">
                  {concepts.length === 0 ? (
                    H.noConcept
                  ) : (
                    <>
                      {H.appliesTo}:{" "}
                      {concepts.map((c, i) => (
                        <span key={`${c.bundle}/${c.pageId}`}>
                          {i > 0 && ", "}
                          <Link href={pageAddress(c.bundle, c.route)} className="okf-link">
                            {c.title}
                          </Link>
                          {c.bundle !== bundle.slug &&
                            ` ${format(t.concept.inBundle, {
                              bundle: getBundle(c.bundle)?.title ?? c.bundle,
                            })}`}
                        </span>
                      ))}
                    </>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
