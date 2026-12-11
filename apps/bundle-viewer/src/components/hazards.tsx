import Link from "next/link";
import { type HazardRow } from "@okfmono/okf-index/hazards";
import { getBundle, getPage, readPageSource } from "@okfmono/okf-index/read";
import { bundleView, mediaView, pageHref } from "@okfmono/okf-index/view";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import type { Texts } from "../i18n/en";
import { pageAddress } from "../lib/addresses";

/**
 * The hazards of a page, each as a box with its whole message, the gravest
 * first. The title of a box leads to the page of the hazard. The message is
 * read from the bundle of the hazard, which may be another one, and its
 * links and images resolve from there.
 */
export function PageHazards({ hazards, t }: { hazards: HazardRow[]; t: Texts }) {
  if (hazards.length === 0) return null;
  return (
    <section
      className="okf-content prose mt-8 max-w-none"
      aria-label={t.hazards.onPage}
      data-page-hazards
    >
      {hazards.map((h) => (
        <HazardMessage key={`${h.bundle}/${h.pageId}`} hazard={h} t={t} />
      ))}
    </section>
  );
}

function HazardMessage({ hazard: h, t }: { hazard: HazardRow; t: Texts }) {
  const bundle = getBundle(h.bundle);
  const page = bundle ? getPage(h.bundle, h.pageId) : null;
  const view = bundle ? bundleView(bundle) : null;
  const source = bundle && page ? readPageSource(bundle, page) : null;
  const context: RenderContext | null =
    view && page
      ? {
          file: page.file,
          files: view.files,
          page: (file, fragment) => pageHref(view, file, fragment),
          media: (file) => mediaView(view, file),
          citations: [],
          sourceLabels: {},
          sanctionedLine: null,
          // The places of the message belong to the page of the hazard.
          elementIds: false,
          warningBlocks: true,
          labels: t.reading,
        }
      : null;
  const image = (file: string | null) => (view && file ? mediaView(view, file) : null);
  return (
    <HazardBox
      level={h.level}
      title={<Link href={pageAddress(h.bundle, h.route)}>{h.title}</Link>}
      sign={image(h.sign)}
      symbol={image(h.symbol)}
      labels={t.reading.hazards}
    >
      {source && context ? (
        <OkfMarkdown text={source.body} context={context} />
      ) : (
        h.description && <p>{h.description}</p>
      )}
    </HazardBox>
  );
}
