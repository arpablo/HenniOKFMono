import Link from "next/link";
import { type HazardRow } from "@okfmono/okf-index/hazards";
import { mediaView, pageHref } from "@okfmono/okf-index/view";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import type { Texts } from "../i18n/en";
import { pageAddress } from "../lib/addresses";
import type { Reading } from "../lib/reading";

/**
 * The hazards of a page, each as a box with its whole message, the gravest
 * first. The title of a box leads to the page of the hazard. The message is
 * read from the bundle of the hazard, which may be another one, and its
 * links and images resolve from there. Bundles and sources come from what
 * the request has read already.
 */
export function PageHazards({
  hazards,
  reading,
  t,
}: {
  hazards: HazardRow[];
  reading: Reading;
  t: Texts;
}) {
  if (hazards.length === 0) return null;
  return (
    <section
      className="okf-content prose mt-8 max-w-none"
      aria-label={t.hazards.onPage}
      data-page-hazards
    >
      {hazards.map((h) => (
        <HazardMessage key={`${h.bundle}/${h.pageId}`} hazard={h} reading={reading} t={t} />
      ))}
    </section>
  );
}

function HazardMessage({
  hazard: h,
  reading,
  t,
}: {
  hazard: HazardRow;
  reading: Reading;
  t: Texts;
}) {
  const view = reading.viewOf(h.bundle);
  const page = view?.byId.get(h.pageId) ?? null;
  const source = page ? reading.sourceOf(page) : null;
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
  const href = view && page ? pageHref(view, page.file) : null;
  const image = (file: string | null) => (view && file ? mediaView(view, file) : null);
  return (
    <HazardBox
      level={h.level}
      title={<Link href={href ?? pageAddress(h.bundle, h.route)}>{h.title}</Link>}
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
