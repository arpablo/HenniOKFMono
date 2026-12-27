import Link from "next/link";
import { embedText, topHeadingDepth } from "@okfmono/okf/embeds";
import { pageTrust } from "@okfmono/okf/trust";
import { pageHazards } from "@okfmono/okf-index/hazards";
import { conceptFields, extensionOn } from "@okfmono/okf-index/read";
import { mediaView, pageHref } from "@okfmono/okf-index/view";
import type { EmbedView } from "@okfmono/okf-react/embed-frame";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import type { Locale } from "@okfmono/okf-react/i18n";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import { Badges, DeprecatedBanner, StaleNotice } from "@okfmono/okf-react/trust";
import type { Texts } from "../i18n/en";
import { INSIDE, type ReaderEntry } from "../lib/reader-entries";
import type { Reading } from "../lib/reading";
import { embedder } from "./embeds";
import { PageHazards } from "./hazards";

/**
 * The text of a concept as it opens in the reader of a map, below the heading
 * of its entry: the description, the badges of trust, the notices of staleness and
 * lifecycle, the hazards and the body. Its headings continue one level below
 * that heading. Its element IDs begin with the ID of the entry, since several
 * concepts stand on one page. A link to a page of the map leads to its entry
 * here, any other link to its page.
 */
export function ConceptText({
  reading,
  entry,
  anchors,
  href,
  embeds,
  locale,
  t,
}: {
  /** The reading turned to the page of the entry (`turnTo`). */
  reading: Reading;
  entry: ReaderEntry;
  /** The ID of the first entry of each page of the map, by the file of the page. */
  anchors: ReadonlyMap<string, string>;
  /** The page of the concept, with its details and comments. */
  href: string;
  embeds: EmbedView;
  locale: Locale;
  t: Texts;
}) {
  const { bundle, page, view, now } = reading;
  const source = reading.sourceOf(page);
  const text = source ? (embedText(source.body, page.title, null) ?? "") : null;
  const trust = page.kind === "concept" ? pageTrust(conceptFields(page), now) : null;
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
  const context: RenderContext = {
    file: page.file,
    files: view.files,
    page: place,
    media: (file) => mediaView(view, file),
    // The sources stand in the details of the page, not here.
    citations: [],
    sourceLabels: {},
    sanctionedLine: null,
    warningBlocks: extensionOn("hazards"),
    embed:
      resolved && text !== null
        ? embedder(
            { reading, comments: new Map(), idPrefix, t },
            text,
            [page.file],
            shift,
            entry.level - 1,
          )
        : undefined,
    headingShift: shift,
    footnotesLevel: entry.level + 1,
    idPrefix,
    labels: t.reading,
  };
  const inText = new Set(resolved ? reading.embedded.map((p) => p.pageId) : []);
  const hazards = pageHazards(bundle.slug, page.pageId).filter(
    (h) => h.bundle !== bundle.slug || !inText.has(h.pageId),
  );
  const image = (file: string | null | undefined) => (file ? mediaView(view, file) : null);
  const body = text !== null && <OkfMarkdown text={text} context={context} />;
  return (
    <>
      {page.description && !isHazard && (
        <p className="text-lg leading-relaxed text-okf-text">{page.description}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm [&_.okf-badges]:m-0">
        {trust && (
          <Badges
            trust={trust.trust}
            lifecycle={trust.lifecycle}
            showTier={bundle.usesTrust}
            t={t}
          />
        )}
        <Link
          href={href}
          className="okf-link"
          aria-label={`${t.reader.openPage}: ${page.title}`}
        >
          {t.reader.openPage} <span aria-hidden>→</span>
        </Link>
      </div>
      {trust && <StaleNotice staleness={trust.staleness} locale={locale} t={t} />}
      {trust?.lifecycle.display === "deprecated" && (
        <DeprecatedBanner
          superseded={page.superseded}
          lookup={{
            page: (file) => {
              const p = view.byFile.get(file);
              return p ? { href: place(file) ?? "", title: p.title } : null;
            },
            media: (file) => mediaView(view, file),
          }}
          t={t}
        />
      )}
      <PageHazards
        hazards={hazards}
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
    </>
  );
}
