import Link from "next/link";
import { bodyEmbeds, topHeadingDepth } from "@okfmono/okf/embeds";
import { type HazardRow, pageHazards } from "@okfmono/okf-index/hazards";
import { extensionOn } from "@okfmono/okf-index/read";
import { mediaView, pageHref } from "@okfmono/okf-index/view";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import type { Texts } from "../i18n/en";
import { iconHeightNow } from "../lib/display";
import { featureActive } from "../lib/extensions";
import { pageAddress } from "../lib/addresses";
import { type Reading, embeddedText } from "../lib/reading";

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
  className = "okf-content prose mt-8 max-w-none",
  t,
}: {
  hazards: HazardRow[];
  reading: Reading;
  level?: number;
  /** What stands before the IDs of the footnotes in the boxes. */
  idPrefix?: string;
  className?: string;
  t: Texts;
}) {
  if (hazards.length === 0) return null;
  return (
    <section className={className} aria-label={t.hazards.onPage} data-page-hazards>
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

/**
 * The hazards of a page by where they stand, so that each stands once:
 * `above` the text, or in the text where it embeds them. A section of a
 * hazard is not the message with its signal word, and a link only leads to
 * it, so with either the hazard stays above. A page may embed a
 * hazard under a path its bundle does not have, as a page taken over from
 * another bundle does, and name the same hazard by its concept id. The
 * hazard of the page whose file has the name in that path is then `placed`
 * there by `brokenEmbed`. With `resolved` false the reader wants the links,
 * and every hazard stands above.
 */
export function hazardPlaces({
  reading,
  text,
  resolved,
  level = 1,
  idPrefix = "",
  t,
}: {
  reading: Reading;
  /** The text of the page as it is rendered, or null when it cannot be read. */
  text: string | null;
  resolved: boolean;
  level?: number;
  idPrefix?: string;
  t: Texts;
}): {
  above: HazardRow[];
  /** Whether the text embeds a hazard under a path its bundle does not have. */
  embeds: boolean;
  brokenEmbed: RenderContext["brokenEmbed"];
} {
  const { bundle, page, view, whole } = reading;
  const hazards = pageHazards(bundle.slug, page.pageId).filter(
    (h) => !resolved || h.bundle !== bundle.slug || !whole.has(h.pageId),
  );
  if (!extensionOn("embeds") || text === null || hazards.length === 0) {
    return { above: hazards, embeds: false, brokenEmbed: undefined };
  }
  const meant = (raw: string) => hazards.find((h) => fileName(h.route) === fileName(raw));
  const { broken } = bodyEmbeds(text, page.file, view.files, () => true);
  const placed = new Set(broken.flatMap((b) => meant(b.raw) ?? []));
  if (!resolved) return { above: hazards, embeds: placed.size > 0, brokenEmbed: undefined };
  return {
    above: hazards.filter((h) => !placed.has(h)),
    embeds: placed.size > 0,
    brokenEmbed: (raw, offset) => {
      const hazard = meant(raw);
      return hazard ? (
        <HazardMessage
          hazard={hazard}
          reading={reading}
          level={level}
          idPrefix={`${idPrefix}embed-${offset ?? 0}--`}
          t={t}
        />
      ) : null;
    },
  };
}

/**
 * The hazards that stand before the embedded texts of a page, by the place of
 * the embed (`embedPlace`): those the embedded page has and neither the page,
 * an embed before it nor a text set in shows already. Of an embedded section
 * a hazard is left out that its page embeds at another place. `text` is the
 * text of the page as it is rendered.
 */
export function embedHazards(reading: Reading, text: string): Map<string, HazardRow[]> {
  const { bundle, page, view, whole } = reading;
  const places = new Map<string, HazardRow[]>();
  const isConcept = (file: string) => view.byFile.get(file)?.kind === "concept";
  const embedsOf = (body: string, file: string) =>
    bodyEmbeds(body, file, view.files, isConcept).embeds;
  const key = (h: HazardRow) => JSON.stringify([h.bundle, h.pageId]);
  const shown = new Set(pageHazards(bundle.slug, page.pageId).map(key));
  const inText = (h: HazardRow) => h.bundle === bundle.slug && whole.has(h.pageId);
  const walk = (body: string, chain: readonly string[], at: string) => {
    for (const e of embedsOf(body, chain.at(-1)!)) {
      const set = embeddedText(reading, chain, e.file, e.fragment);
      if (!set) continue;
      const elsewhere = new Set<string>();
      if (e.fragment !== null) {
        const wholes = (b: string) =>
          embedsOf(b, e.file).flatMap((x) => (x.fragment === null ? [x.file] : []));
        const here = new Set(wholes(set.text));
        for (const f of wholes(reading.sourceOf(set.page)?.body ?? "")) {
          if (!here.has(f)) elsewhere.add(f);
        }
      }
      const place = embedPlace(at, e.start);
      const before = pageHazards(bundle.slug, set.page.pageId).filter(
        (h) =>
          !shown.has(key(h)) &&
          !inText(h) &&
          !(h.bundle === bundle.slug && elsewhere.has(view.byId.get(h.pageId)?.file ?? "")),
      );
      for (const h of before) shown.add(key(h));
      if (before.length > 0) places.set(place, before);
      walk(set.text, [...chain, e.file], place);
    }
  };
  if (extensionOn("embeds") && extensionOn("hazards")) walk(text, [page.file], "");
  return places;
}

/** The place of an embed on a page: the offsets of the embeds that lead to it, outermost first. */
export function embedPlace(outer: string, offset: number | null): string {
  return `${outer}/${offset ?? ""}`;
}

/** The name of the file a path or a link leads to, without its folder, ending and fragment. */
function fileName(path: string): string {
  return path
    .replace(/[?#].*$/, "")
    .replace(/^.*\//, "")
    .replace(/\.md$/i, "");
}

/** One hazard as a box with its whole message. */
function HazardMessage({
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
          iconHeight: iconHeightNow(),
          webImages: featureActive("web-images"),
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
