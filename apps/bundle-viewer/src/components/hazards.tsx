import Link from "next/link";
import { topHeadingDepth } from "@okfmono/okf/embeds";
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
 * the request has read already. `level` is the level of the heading above
 * the boxes, for a page that shows several texts; without it they stand
 * below the title.
 */
export function PageHazards({
  hazards,
  reading,
  level = 1,
  idPrefix = "",
  t,
}: {
  hazards: HazardRow[];
  reading: Reading;
  level?: number;
  /** What stands before the IDs of the footnotes in the boxes. */
  idPrefix?: string;
  t: Texts;
}) {
  if (hazards.length === 0) return null;
  return (
    <section
      className="okf-content prose mt-8 max-w-none"
      aria-label={t.hazards.onPage}
      data-page-hazards
    >
      {hazards.map((h, i) => (
        <HazardMessage
          key={`${h.bundle}/${h.pageId}`}
          hazard={h}
          reading={reading}
          level={level}
          idPrefix={`${idPrefix}hazard-${i}--`}
          t={t}
        />
      ))}
    </section>
  );
}

/** One hazard as a box with its whole message. */
export function HazardMessage({
  hazard: h,
  reading,
  level,
  idPrefix,
  t,
}: {
  hazard: HazardRow;
  reading: Reading;
  level: number;
  idPrefix: string;
  t: Texts;
}) {
  const view = reading.viewOf(h.bundle);
  const page = view?.byId.get(h.pageId) ?? null;
  const source = page ? reading.sourceOf(page) : null;
  const top = source && level > 1 ? topHeadingDepth(source.body) : null;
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
          headingShift: top === null ? 0 : level - top,
          footnotesLevel: level + 1,
          idPrefix,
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
