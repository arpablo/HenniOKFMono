import { embedText, topHeadingDepth } from "@okfmono/okf/embeds";
import { extensionOn } from "@okfmono/okf-index/read";
import { mediaView, pageHref } from "@okfmono/okf-index/view";
import type { EmbedView } from "@okfmono/okf-react/embed-frame";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import type { Texts } from "../i18n/en";
import { iconHeightNow } from "../lib/display";
import { featureActive } from "../lib/extensions";
import { INSIDE, type ReaderEntry } from "../lib/reader-entries";
import type { Reading } from "../lib/reading";
import { embedder } from "./embeds";
import { PageHazards, hazardPlaces } from "./hazards";

/**
 * The text of a concept as it opens in the reader of a map, below the heading
 * of its entry: the body and its safety messages, and nothing about it, such
 * as trust, lifecycle, sources or comments. A page without a body shows its
 * description. Its headings continue one level below
 * that heading. Its element IDs begin with the ID of the entry, since several
 * concepts stand on one page. A link to a page of the map leads to its entry
 * here, any other link to its page, and one without a target is plain text.
 * Each hazard stands once (`hazardPlaces`).
 */
export function ConceptText({
  reading,
  entry,
  anchors,
  embeds,
  t,
}: {
  /** The reading turned to the page of the entry (`turnTo`). */
  reading: Reading;
  entry: ReaderEntry;
  /** The ID of the first entry of each page of the map, by the file of the page. */
  anchors: ReadonlyMap<string, string>;
  embeds: EmbedView;
  t: Texts;
}) {
  const { page, view } = reading;
  const source = reading.sourceOf(page);
  const written = source ? (embedText(source.body, page.title, null) ?? "") : null;
  const text = written?.trim() === "" ? (page.description ?? "") : written;
  const isHazard = page.extension === "hazard" && extensionOn("hazards");
  const resolved = embeds === "resolved" && reading.embedded.length > 0;
  const idPrefix = entry.id + INSIDE;
  const place = (file: string, fragment: string | null = null) => {
    const anchor = anchors.get(file);
    if (anchor === undefined) return pageHref(view, file, fragment);
    return `#${encodeURIComponent(fragment ? anchor + INSIDE + fragment : anchor)}`;
  };
  // The highest heading of the text stands one level below the one of the entry.
  const top = text === null ? null : topHeadingDepth(text);
  const shift = top === null ? 0 : entry.level - top;
  const hazards = hazardPlaces({
    reading,
    text,
    resolved: embeds === "resolved",
    level: entry.level,
    idPrefix,
    t,
  });
  const context: RenderContext = {
    file: page.file,
    files: view.files,
    page: place,
    media: (file) => mediaView(view, file),
    // The sources stand in the details of the page, not here.
    citations: [],
    sourceLabels: {},
    sanctionedLine: null,
    iconHeight: iconHeightNow(),
    webImages: featureActive("web-images"),
    warningBlocks: extensionOn("hazards"),
    embed:
      resolved && text !== null
        ? embedder(
            { reading, comments: new Map(), idPrefix, bare: true, t },
            text,
            [page.file],
            shift,
            entry.level - 1,
          )
        : undefined,
    brokenEmbed: hazards.brokenEmbed,
    plainBrokenLinks: true,
    headingShift: shift,
    footnotesLevel: entry.level + 1,
    idPrefix,
    labels: t.reading,
  };
  const image = (file: string | null | undefined) => (file ? mediaView(view, file) : null);
  const body = text !== null && <OkfMarkdown text={text} context={context} />;
  return (
    <div className="[&>:first-child]:mt-0 [&>:last-child>:first-child]:mt-0">
      <PageHazards
        hazards={hazards.above}
        reading={reading}
        level={entry.level}
        idPrefix={idPrefix}
        t={t}
      />
      {body ? (
        <div className="okf-content prose mt-5 max-w-none">
          {isHazard ? (
            <HazardBox
              level={page.hazard?.level ?? null}
              title={null}
              sign={image(page.hazard?.sign)}
              symbol={image(page.hazard?.symbol)}
              labels={t.reading.hazards}
            >
              {body}
            </HazardBox>
          ) : (
            body
          )}
        </div>
      ) : (
        <div role="alert" className="okf-unreadable mt-5">
          <p className="font-semibold text-okf-ink">{t.reading.unreadable}</p>
          <p className="mt-1">{t.reading.unreadableText}</p>
        </div>
      )}
    </div>
  );
}
