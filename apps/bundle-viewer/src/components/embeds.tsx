import Link from "next/link";
import {
  bodyEmbeds,
  embedText,
  headingDepthAt,
  mayEmbed,
  topHeadingDepth,
} from "@okfmono/okf/embeds";
import { pageTrust } from "@okfmono/okf/trust";
import {
  type BundleRow,
  type PageRow,
  conceptFields,
  extensionOn,
  readPageSource,
} from "@okfmono/okf-index/read";
import { type BundleView, mediaView, pageHref } from "@okfmono/okf-index/view";
import { EmbedFrame } from "@okfmono/okf-react/embed-frame";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { format } from "@okfmono/okf-react/i18n";
import { OkfMarkdown, type RenderContext } from "@okfmono/okf-react/markdown";
import { Badges } from "@okfmono/okf-react/trust";
import type { Texts } from "../i18n/en";

/**
 * The embeds of a page (`@okfmono/okf/embeds`) in the reading view: the text
 * of the concept a link with the title `embed` leads to stands in the place
 * of that link, in a frame that names the concept, and a hazard as its box.
 * The text is read from its own file, its links and images resolve from
 * there, and it carries no IDs: comments belong to the page it comes from.
 * An embed inside it is set in too, up to the depth the reader allows and
 * never in a circle; what cannot be set in stays the link it is.
 */

export type EmbedSetting = {
  bundle: BundleRow;
  view: BundleView;
  now: Date;
  /** The open comments the reader may see on a concept, by its file. */
  comments: ReadonlyMap<string, number>;
  t: Texts;
};

/** The text an embed sets in, or null where the link stays. */
function textOf(
  bundle: BundleRow,
  view: BundleView,
  chain: readonly string[],
  file: string,
  fragment: string | null,
): { page: PageRow; text: string } | null {
  const page = view.byFile.get(file);
  if (!page || page.kind !== "concept" || !mayEmbed(chain, file)) return null;
  const source = readPageSource(bundle, page);
  const text = source ? embedText(source.body, page.title, fragment) : null;
  return text === null ? null : { page, text };
}

/**
 * The concepts a page takes in, itself not counted, each once, by file:
 * those of its own embeds and of the embeds inside them.
 */
export function embeddedPages(bundle: BundleRow, view: BundleView, page: PageRow): PageRow[] {
  const found = new Map<string, PageRow>();
  const isConcept = (file: string) => view.byFile.get(file)?.kind === "concept";
  const walk = (text: string, from: string, chain: readonly string[]) => {
    for (const e of bodyEmbeds(text, from, view.files, isConcept).embeds) {
      const set = textOf(bundle, view, chain, e.file, e.fragment);
      if (!set) continue;
      found.set(e.file, set.page);
      walk(set.text, e.file, [...chain, e.file]);
    }
  };
  const source = readPageSource(bundle, page);
  if (source) walk(source.body, page.file, [page.file]);
  return [...found.values()];
}

/**
 * What sets the embeds of a text in: `text` is the text being rendered, which
 * stands in the last file of `chain`, and `shift` is how far its headings are
 * moved down already.
 */
export function embedder(
  s: EmbedSetting,
  text: string,
  chain: readonly string[],
  shift = 0,
): NonNullable<RenderContext["embed"]> {
  const { view, t } = s;
  return function setIn(place) {
    const set = textOf(s.bundle, view, chain, place.file, place.fragment);
    if (!set) return null;
    const { page } = set;
    // The headings of the text stand below the heading it is set in under.
    const under = (place.offset === null ? 0 : headingDepthAt(text, place.offset)) + 1 + shift;
    const top = topHeadingDepth(set.text);
    const below = top === null ? shift : under - top;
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
      warningBlocks: extensionOn("hazards"),
      embed: embedder(s, set.text, [...chain, page.file], below),
      headingShift: below,
      labels: t.reading,
    };
    const href = pageHref(view, page.file, place.fragment) ?? "";
    const link = <Link href={href}>{page.title}</Link>;
    const body = <OkfMarkdown text={set.text} context={context} />;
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
    const trust = pageTrust(conceptFields(page), s.now);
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
              showTier={s.bundle.usesTrust}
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
