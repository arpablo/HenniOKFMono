import Link from "next/link";
import { headingDepthAt, topHeadingDepth } from "@okfmono/okf/embeds";
import { pageTrust } from "@okfmono/okf/trust";
import { conceptFields, extensionOn } from "@okfmono/okf-index/read";
import { mediaView, pageHref } from "@okfmono/okf-index/view";
import { EmbedFrame } from "@okfmono/okf-react/embed-frame";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { format } from "@okfmono/okf-react/i18n";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import { Badges } from "@okfmono/okf-react/trust";
import type { Texts } from "../i18n/en";
import { iconHeightNow } from "../lib/display";
import { featureActive } from "../lib/extensions";
import { type Reading, embeddedText } from "../lib/reading";
import { PageHazards, embedHazards, embedPlace } from "./hazards";

/**
 * The embeds of a page (`@okfmono/okf/embeds`) in the reading view: the text
 * of the concept a link with the title `embed` leads to stands in the place
 * of that link, in a frame that names the concept, and a hazard as its box.
 * The hazards of that concept the page does not show yet stand before its text.
 * The text is read from its own file, its links and images resolve from
 * there, and it carries no IDs: comments belong to the page it comes from.
 * An embed inside it is set in too, up to the depth the reader allows and
 * never in a circle; what cannot be set in stays the link it is.
 */

export type EmbedSetting = {
  reading: Reading;
  /** The open comments the reader may see on a concept, by its file. */
  comments: ReadonlyMap<string, number>;
  /** What stands before the IDs of the page; see `RenderContext`. */
  idPrefix?: string;
  /** Sets the text in without the frame that names the concept and its state. */
  bare?: boolean;
  t: Texts;
};

/**
 * What sets the embeds of a text in: `text` is the text being rendered, which
 * stands in the last file of `chain`, and `shift` is how far its headings are
 * moved down already. `base` is the level of the heading above the text, as
 * Markdown counts it below the title: 0 for the title of the page itself.
 * `hazards` are those before each embedded text, and `outer` is the place of
 * the embed that set `text` in; both are given only for an embed in an embed.
 */
export function embedder(
  s: EmbedSetting,
  text: string,
  chain: readonly string[],
  shift = 0,
  base = 0,
  hazards = embedHazards(s.reading, text),
  outer = "",
): NonNullable<RenderContext["embed"]> {
  const { reading, t } = s;
  const { view } = reading;
  return function setIn(place) {
    const set = embeddedText(reading, chain, place.file, place.fragment);
    if (!set) return null;
    const { page } = set;
    // The headings of the text stand below the heading it is set in under.
    const depth = place.offset === null ? 0 : headingDepthAt(text, place.offset);
    const under = (depth === 0 ? base : depth + shift) + 1;
    const top = topHeadingDepth(set.text);
    const below = top === null ? shift : under - top;
    // Its footnotes keep IDs of their own beside those of the page.
    const idPrefix = `${s.idPrefix ?? ""}embed-${place.offset ?? 0}--`;
    const at = embedPlace(outer, place.offset);
    const context: RenderContext = {
      file: page.file,
      files: view.files,
      page: (file, fragment) => pageHref(view, file, fragment),
      media: (file) => mediaView(view, file),
      citations: [],
      sourceLabels: {},
      sanctionedLine: null,
      // The places of the text belong to the page it comes from.
      elementIds: false,
      iconHeight: iconHeightNow(),
      webImages: featureActive("web-images"),
      warningBlocks: extensionOn("hazards"),
      embed: embedder(
        { ...s, idPrefix },
        set.text,
        [...chain, page.file],
        below,
        under - 1,
        hazards,
        at,
      ),
      headingShift: below,
      plainBrokenLinks: s.bare,
      footnotesLevel: under + 1,
      idPrefix,
      labels: t.reading,
    };
    const href = pageHref(view, page.file, place.fragment) ?? "";
    const link = <Link href={href}>{page.title}</Link>;
    const body = (
      <>
        <PageHazards
          hazards={hazards.get(at) ?? []}
          reading={reading}
          level={under}
          idPrefix={idPrefix}
          className="[&>:first-child]:mt-0!"
          t={t}
        />
        <OkfMarkdown text={set.text} context={context} />
      </>
    );
    const key = `${page.file}#${place.fragment ?? ""}@${place.offset ?? ""}`;
    if (page.extension === "hazard" && extensionOn("hazards") && place.fragment === null) {
      const image = (file: string | null | undefined) => (file ? mediaView(view, file) : null);
      return (
        <div key={key} data-okf-embed={page.file}>
          <HazardBox
            level={page.hazard?.level ?? null}
            title={link}
            sign={image(page.hazard?.sign)}
            symbol={image(page.hazard?.symbol)}
            labels={t.reading.hazards}
          >
            {body}
          </HazardBox>
        </div>
      );
    }
    if (s.bare) {
      return (
        <div key={key} data-okf-embed={page.file}>
          {body}
        </div>
      );
    }
    const trust = pageTrust(conceptFields(page), reading.now);
    const comments = s.comments.get(page.file) ?? 0;
    const E = t.reading.embeds;
    return (
      <EmbedFrame
        key={key}
        file={page.file}
        title={page.title}
        link={link}
        labels={E}
        facts={
          <>
            <Badges
              trust={trust.trust}
              lifecycle={trust.lifecycle}
              showTier={reading.bundle.usesTrust}
              t={t}
            />
            {page.scp && <span>{format(E.revision, { n: page.scp.revision })}</span>}
            {comments > 0 && (
              <Link href={href} data-embed-comments={comments}>
                {format(E.comments, { n: comments })}
              </Link>
            )}
          </>
        }
      >
        {body}
      </EmbedFrame>
    );
  };
}
