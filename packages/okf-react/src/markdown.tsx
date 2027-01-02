import { createHash } from "node:crypto";
import type { Element as HastElement, Nodes as HastNodes, Root as HastRoot } from "hast";
import type { Nodes, Root } from "mdast";
import Link from "next/link";
import type { ReactNode } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Heading } from "./heading";
import { format } from "./i18n";
import { ICON_HEIGHT } from "./icon-height";
import type { Citation } from "@okfmono/okf/bundle";
import { type BundleFiles, decideLink, resolve } from "@okfmono/okf/resolve";
import { isEmbedTitle } from "@okfmono/okf/embeds";
import { WARNING_BLOCK, readWarningBlock } from "@okfmono/okf/hazards";
import { isImage } from "@okfmono/okf/media";
import { type HazardLabels, HazardBox } from "./hazard-box";
import type { MediaView } from "./media-view";
import { headingId } from "@okfmono/okf/markdown";

/**
 * The body of a page of a bundle as React elements: CommonMark with the extensions of GFM, set with
 * `react-markdown`. No HTML text is built, raw HTML is not
 * output, and every link and image goes through the one resolver
 * (`@okfmono/okf/resolve`), so the page shows what the sync reported.
 *
 * The page sets its title as `h1`; every heading of the body moves one level
 * down. Headings, paragraphs, list items, tables and images get
 * element IDs for anchors and for comments.
 *
 * A blockquote that opens with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`,
 * `[!WARNING]` or `[!CAUTION]` alone on its first line is an alert, as on
 * GitHub: it stands in the colour of its kind, under its title.
 *
 * A fenced block of the language `warning` is a safety message
 * (`@okfmono/okf/hazards`): where the context asks for it (`warningBlocks`),
 * it stands as a box with the signal word of its level, else as the code
 * block it is.
 *
 * A link with the title `embed` that stands alone in its paragraph is an
 * embed (`@okfmono/okf/embeds`): where the context sets it in (`embed`), the
 * text of the concept it leads to stands in its place, else the link.
 *
 * A small image that stands in a sentence or in a cell of a table is an icon
 * and stays in the line (`iconHeight` of the context); every other image is a block.
 *
 * Footnotes keep what `remark-gfm` gives them: the `id` of the reference and
 * of the definition, `data-footnote-ref`, `data-footnote-backref` and the
 * visually hidden heading. A footnote whose label
 * is the `id` of a source is a citation: the reference gets the title of the source as tooltip, the
 * definition a link to the row of the sources panel. The join uses the label
 * as written, from the data of the sync, never the text of the footnote.
 */

/** What the renderer needs to know about the bundle and the page. */
export type RenderContext = {
  /** The file of the page in the bundle, from which relative links resolve. */
  file: string;
  files: BundleFiles;
  /** The address of a page of the bundle by its file, or null. */
  page: (file: string, fragment: string | null) => string | null;
  /** A file the media route serves, or null. */
  media: (file: string) => MediaView | null;
  /** The footnotes of the page and the anchor of the source each joins (from the index). */
  citations: Citation[];
  /** The label of each source row by its anchor. */
  sourceLabels: Record<string, string>;
  /** The line of the body on which the sanctioned computation block starts, or null. */
  sanctionedLine: number | null;
  /** Element IDs on the places of the body; on unless set to false. */
  elementIds?: boolean;
  /**
   * Up to which height in pixels an image in a sentence is an icon;
   * `ICON_HEIGHT` by default, none with 0.
   */
  iconHeight?: number;
  /**
   * Whether an image whose address leads to another server is loaded from
   * there; off by default, so that no other server learns who reads.
   */
  webImages?: boolean;
  /** Whether a fenced block of the language `warning` is shown as a safety message. */
  warningBlocks?: boolean;
  /**
   * Sets an embed in: what stands in the place of the paragraph of its link,
   * or null where the link stays. Without it every embed is its link.
   */
  embed?: (target: EmbedPlace) => ReactNode | null;
  /**
   * What stands in the place of an embed whose target the bundle does not
   * have, or null where its link stays. `raw` is the target as written.
   */
  brokenEmbed?: (raw: string, offset: number | null) => ReactNode | null;
  /** Shows a link whose target the bundle does not have as plain text, without a mark. */
  plainBrokenLinks?: boolean;
  /** How many levels the headings move down besides the one of the title; for a text set in. */
  headingShift?: number;
  /** The level of the heading over the footnotes, 2 by default; for a text set in. */
  footnotesLevel?: number;
  /**
   * What stands before every element ID of the text and before the anchors
   * that lead to them, where a page shows several texts.
   */
  idPrefix?: string;
  labels: RenderLabels;
};

/** An embed as the renderer found it: the concept it leads to and where its link stands. */
export type EmbedPlace = {
  file: string;
  /** The ID of the heading whose section is meant, or null for the whole page. */
  fragment: string | null;
  /** The paragraph of the link as an offset into the text that is rendered, or null. */
  offset: number | null;
};

/** The words of the renderer in the language of the UI. */
export type RenderLabels = {
  table: string;
  codeBlock: string;
  footnotes: string;
  /** With `{n}`. */
  backToReference: string;
  /** With `{title}`. */
  sourceLink: string;
  notWritten: string;
  /** With `{target}`. */
  notWrittenTitle: string;
  /** With `{target}`. */
  notLinked: string;
  sanctioned: string;
  /** The title of each kind of alert. */
  alerts: Record<AlertKind, string>;
  /** The words of a safety message. */
  hazards: HazardLabels;
};

/** The kinds of alert a blockquote may open with, as GitHub writes them: `> [!TIP]`. */
export const ALERT_KINDS = ["note", "tip", "important", "warning", "caution"] as const;
export type AlertKind = (typeof ALERT_KINDS)[number];

/** The marker of an alert, alone on the first line of a blockquote. */
const ALERT_MARKER = /^\[!(note|tip|important|warning|caution)\][ \t]*(?:\r?\n|$)/i;

/**
 * Makes a blockquote that opens with a marker such as `[!TIP]` an alert of
 * that kind: the marker is taken out of the text, the kind goes on the
 * blockquote as `data-okf-alert`. Anything else stays a blockquote.
 */
function markAlert(n: Nodes) {
  if (n.type !== "blockquote") return;
  const first = n.children[0];
  if (first?.type !== "paragraph") return;
  const lead = first.children[0];
  if (lead?.type !== "text") return;
  const m = ALERT_MARKER.exec(lead.value);
  if (!m) return;
  const kind = m[1].toLowerCase() as AlertKind;
  lead.value = lead.value.slice(m[0].length);
  if (lead.value === "") first.children.shift();
  if (first.children.length === 0) n.children.shift();
  n.data = { ...n.data, hProperties: { ...n.data?.hProperties, dataOkfAlert: kind } };
}

/** The text of a node of the HTML tree, without markup; an image counts by its path. */
function hastText(node: HastNodes | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value;
  if (node.type === "element" && node.tagName === "img") {
    return String(node.properties?.dataOkfRaw ?? node.properties?.src ?? "");
  }
  if ("children" in node) return node.children.map((c) => hastText(c as HastNodes)).join("");
  return "";
}

/** Hands out IDs that are unique within a page: on a tie with a counter. */
function idGiver() {
  const given = new Map<string, number>();
  return (base: string): string => {
    const n = given.get(base) ?? 0;
    given.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  };
}

export { headingId };

/** The ID of a paragraph, list item, table or image. */
export function placeId(text: string): string {
  const plain = text.replace(/\s+/g, " ").trim();
  return `okf-${createHash("sha1").update(plain).digest("hex").slice(0, 8)}`;
}

/**
 * A remark plugin inside the pipeline: it hands every link and image its URL
 * as written in the file (`data-okf-raw`), because the HTML tree carries it
 * percent-encoded, and records the labels of the footnotes as written by the
 * offset of their place, because the HTML tree carries only the normalized
 * identifier. The labels go into `labels`.
 */
function annotate(labels: { refs: Map<number, string>; defs: Map<number, string> }) {
  return () => (tree: Root) => {
    const definitions = new Map<string, string>();
    const collect = (n: Nodes) => {
      if (n.type === "definition" && !definitions.has(n.identifier)) {
        definitions.set(n.identifier, n.url);
      }
      if ("children" in n) for (const c of n.children) collect(c);
    };
    collect(tree);
    const raw = (n: Nodes, url: string | undefined) => {
      if (url === undefined) return;
      n.data = { ...n.data, hProperties: { ...n.data?.hProperties, dataOkfRaw: url } };
    };
    const walk = (n: Nodes) => {
      markAlert(n);
      if (n.type === "link" || n.type === "image") raw(n, n.url);
      if (n.type === "linkReference" || n.type === "imageReference") {
        raw(n, definitions.get(n.identifier));
      }
      const at = n.position?.start.offset;
      if (n.type === "footnoteReference" && at !== undefined)
        labels.refs.set(at, n.label ?? "");
      if (n.type === "footnoteDefinition" && at !== undefined)
        labels.defs.set(at, n.label ?? "");
      if ("children" in n) for (const c of n.children) walk(c);
    };
    walk(tree);
  };
}

/** The elements that hold a sentence, and those that hold a cell of a table. */
const SENTENCES = new Set(["p", "li", "h1", "h2", "h3", "h4", "h5", "h6"]);
const CELLS = new Set(["td", "th"]);
/** What a list item can hold beside its own words, as blocks. */
const INNER_BLOCKS = new Set(["p", "ul", "ol", "table", "pre", "blockquote", "hr"]);

/**
 * A rehype plugin: marks the images that stand beside words in their sentence,
 * or in a cell of a table, with `data-okf-in-line`. CSS alone cannot tell, since
 * it does not see text.
 */
function markInLine() {
  return (tree: HastRoot) => {
    const inLine = (nodes: readonly HastNodes[]): HastNodes[] =>
      nodes.flatMap((n) => {
        if (n.type === "element" && INNER_BLOCKS.has(n.tagName)) return [];
        return "children" in n ? [n, ...inLine(n.children as HastNodes[])] : [n];
      });
    const walk = (n: HastNodes) => {
      if (n.type === "element" && (SENTENCES.has(n.tagName) || CELLS.has(n.tagName))) {
        const inside = inLine(n.children as HastNodes[]);
        const words = inside.some((x) => x.type === "text" && x.value.trim() !== "");
        if (words || CELLS.has(n.tagName)) {
          for (const x of inside) {
            if (x.type === "element" && x.tagName === "img") x.properties.dataOkfInLine = true;
          }
        }
      }
      if ("children" in n) for (const c of n.children) walk(c as HastNodes);
    };
    walk(tree);
  };
}

/** The address of an image on another server, or null for a scheme other than http and https. */
function webAddress(url: string, scheme: string | null): string | null {
  // `//host` takes the scheme of the page, which in the desktop app is none of the web.
  if (scheme === null) return `https:${url}`;
  return scheme === "http" || scheme === "https" ? url : null;
}

/** The URL as written, or what the HTML tree has. */
function rawOf(node: HastElement | undefined, fallback: unknown): string {
  const v = node?.properties?.dataOkfRaw;
  return typeof v === "string" ? v : typeof fallback === "string" ? fallback : "";
}

export function OkfMarkdown({ text, context: c }: { text: string; context: RenderContext }) {
  const id = idGiver();
  const withIds = c.elementIds !== false;
  const prefix = c.idPrefix ?? "";
  const heading = (node: HastElement | undefined) =>
    withIds ? prefix + id(headingId(hastText(node))) : undefined;
  const place = (node: HastElement | undefined) =>
    withIds ? prefix + id(placeId(hastText(node))) : undefined;
  const notes = `${prefix}user-content-`;
  const footnotes = { refs: new Map<number, string>(), defs: new Map<number, string>() };
  const citationOf = (label: string | undefined) =>
    label === undefined ? null : (c.citations.find((x) => x.label === label) ?? null);
  const offset = (node: HastElement | undefined) => node?.position?.start.offset ?? -1;

  /** A link the renderer does not make: its text stays, marked, with the reason as tooltip. */
  const text_ = (children: ReactNode, target: string, broken: boolean) =>
    broken && c.plainBrokenLinks ? (
      <>{children}</>
    ) : broken ? (
      <span
        className="okf-link okf-link--broken"
        title={format(c.labels.notWrittenTitle, { target })}
      >
        {children}
        <span className="sr-only"> ({c.labels.notWritten})</span>
      </span>
    ) : (
      <span className="okf-link okf-link--text" title={format(c.labels.notLinked, { target })}>
        {children}
      </span>
    );

  /** A heading one level below the one written, and below the place of a text set in. */
  const h = (depth: number, node: HastElement | undefined, children: ReactNode) => {
    const level = Math.max(2, depth + 1 + (c.headingShift ?? 0));
    return (
      <Heading level={level} id={heading(node)}>
        {children}
      </Heading>
    );
  };
  /** What stands for a paragraph that is an embed: it holds one link with that title and no more. */
  const embedded = (node: HastElement | undefined): ReactNode | null => {
    const inner = (node?.children ?? []).filter(
      (n) => !(n.type === "text" && n.value.trim() === ""),
    );
    const link = inner.length === 1 ? inner[0] : null;
    if (link?.type !== "element" || link.tagName !== "a") return null;
    if (!isEmbedTitle(link.properties?.title)) return null;
    const raw = rawOf(link, link.properties?.href);
    const at = node?.position?.start.offset ?? null;
    const r = resolve(c.file, raw, c.files);
    if (r.kind === "unresolved") return c.brokenEmbed?.(raw, at) ?? null;
    if (r.kind !== "page") return null;
    return c.embed?.({ file: r.file, fragment: r.fragment ?? null, offset: at }) ?? null;
  };

  const parts: Components = {
    h1: ({ node, children }) => h(1, node, children),
    // The heading of the footnotes stays as remark-gfm makes it: visually
    // hidden, with the id the references describe themselves with.
    h2: ({ node, children, className, id: given }) =>
      given === "footnote-label" ? (
        <Heading level={c.footnotesLevel ?? 2} id={prefix + given} className={className}>
          {children}
        </Heading>
      ) : (
        h(2, node, children)
      ),
    h3: ({ node, children }) => h(3, node, children),
    h4: ({ node, children }) => h(4, node, children),
    h5: ({ node, children }) => h(5, node, children),
    h6: ({ node, children }) => h(6, node, children),
    p: ({ node, children }) => embedded(node) ?? <p id={place(node)}>{children}</p>,
    li: ({ node, children, className, id: given }) => {
      // A footnote definition keeps its id; a citation links to its source.
      if (typeof given === "string" && given.startsWith(`${notes}fn-`)) {
        const citation = citationOf(footnotes.defs.get(offset(node)));
        const source = citation?.source ?? null;
        return (
          <li id={given} className={className}>
            {children}
            {source && (
              <p className="okf-citation-source">
                <a href={`#${source}`}>
                  {format(c.labels.sourceLink, { title: c.sourceLabels[source] ?? source })}
                </a>
              </p>
            )}
          </li>
        );
      }
      return (
        <li id={place(node)} className={className}>
          {children}
        </li>
      );
    },
    a: ({ node, children, ...rest }) => {
      const props = node?.properties ?? {};
      // The links of the footnotes stay as remark-gfm makes them.
      if ("dataFootnoteRef" in props) {
        const citation = citationOf(footnotes.refs.get(offset(node)));
        const title = citation?.source ? c.sourceLabels[citation.source] : undefined;
        return (
          <a
            {...rest}
            aria-describedby={`${prefix}footnote-label`}
            title={title}
            data-okf-citation={citation?.source ?? undefined}
          >
            {children}
          </a>
        );
      }
      if ("dataFootnoteBackref" in props) return <a {...rest}>{children}</a>;
      const raw = rawOf(node, rest.href);
      const d = decideLink(resolve(c.file, raw, c.files), raw);
      switch (d.render) {
        case "external":
          return (
            <a href={d.href} className="okf-link okf-link--external" rel="noopener noreferrer">
              {children}
            </a>
          );
        case "anchor":
          return <a href={`#${withIds ? prefix : ""}${d.fragment}`}>{children}</a>;
        case "page": {
          const href = c.page(d.file, d.fragment);
          return href ? <Link href={href}>{children}</Link> : text_(children, raw, true);
        }
        case "media": {
          const m = c.media(d.file);
          return m ? (
            <a
              href={m.href}
              className="okf-link okf-link--file"
              data-okf-image={isImage(d.file) || undefined}
            >
              {children}
            </a>
          ) : (
            text_(children, raw, true)
          );
        }
        case "text":
          return text_(children, d.target, d.reason === "broken");
      }
    },
    // An alert stands in the colour of its kind, under its title.
    blockquote: ({ node, children }) => {
      const kind = node?.properties?.dataOkfAlert;
      if (typeof kind !== "string" || !(ALERT_KINDS as readonly string[]).includes(kind)) {
        return <blockquote>{children}</blockquote>;
      }
      return (
        <div className={`okf-alert okf-alert--${kind}`} data-okf-alert={kind}>
          <p className="okf-alert__title">{c.labels.alerts[kind as AlertKind]}</p>
          {children}
        </div>
      );
    },
    // A wide table scrolls in its frame instead of stretching the page; the
    // scrollable area is reachable with the keyboard.
    table: ({ node, children }) => (
      <div className="okf-frame" role="region" aria-label={c.labels.table} tabIndex={0}>
        <table id={place(node)}>{children}</table>
      </div>
    ),
    pre: ({ node, children }) => {
      // A safety message written into the text.
      const code = node?.children.find(
        (n): n is HastElement => n.type === "element" && n.tagName === "code",
      );
      const classes = code?.properties?.className;
      if (
        c.warningBlocks &&
        code &&
        Array.isArray(classes) &&
        classes.includes(`language-${WARNING_BLOCK}`)
      ) {
        const w = readWarningBlock(hastText(code));
        const image = (value: string | null) => {
          const r = value ? resolve(c.file, value, c.files) : null;
          return r?.kind === "asset" && isImage(r.file) ? c.media(r.file) : null;
        };
        return (
          <HazardBox
            level={w.level}
            environment={w.environment}
            signal={w.signal}
            title={w.title}
            sign={image(w.sign)}
            symbol={image(w.symbol)}
            labels={c.labels.hazards}
          >
            {w.body && (
              <OkfMarkdown
                text={w.body}
                context={{ ...c, elementIds: false, sanctionedLine: null, embed: undefined }}
              />
            )}
          </HazardBox>
        );
      }
      const block = (
        <pre role="region" aria-label={c.labels.codeBlock} tabIndex={0}>
          {children}
        </pre>
      );
      // The sanctioned computation of an Attested Computation.
      if (c.sanctionedLine !== null && node?.position?.start.line === c.sanctionedLine) {
        return (
          <figure id="okf-computation" className="okf-sanctioned">
            <figcaption className="okf-sanctioned__label">{c.labels.sanctioned}</figcaption>
            {block}
          </figure>
        );
      }
      return block;
    },
    // An image of the bundle is shown with its size, so that the page does not
    // jump while loading; one of another server only where the context asks for
    // it (`webImages`), else its text stays.
    img: ({ node, src, alt }) => {
      const raw = rawOf(node, src);
      const r = resolve(c.file, raw, c.files);
      const web = c.webImages && r.kind === "url" ? webAddress(r.url, r.scheme) : null;
      if (web) {
        return (
          // The other server does not learn which page shows its image.
          <img
            id={place(node)}
            src={web}
            alt={alt ?? ""}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="okf-image"
          />
        );
      }
      const m = r.kind === "asset" && isImage(r.file) ? c.media(r.file) : null;
      if (!m) return <span className="okf-image-missing">{alt}</span>;
      const icon =
        node?.properties?.dataOkfInLine === true &&
        m.height !== null &&
        m.height <= (c.iconHeight ?? ICON_HEIGHT);
      // Shown much smaller than it is, so a click still opens it large.
      const shrunk = icon && m.height !== null && m.height > ICON_HEIGHT;
      return (
        // Media come unchanged from the bundle, without an optimizer.
        <img
          id={place(node)}
          src={m.href}
          alt={alt ?? ""}
          width={m.width ?? undefined}
          height={m.height ?? undefined}
          loading="lazy"
          decoding="async"
          className={`okf-image${icon ? " okf-image--icon" : ""}${shrunk ? " okf-image--shrunk" : ""}`}
        />
      );
    },
  };
  return (
    <Markdown
      remarkPlugins={[remarkGfm, annotate(footnotes)]}
      rehypePlugins={[markInLine]}
      remarkRehypeOptions={{
        clobberPrefix: notes,
        footnoteLabel: c.labels.footnotes,
        footnoteBackLabel: (i, again) =>
          format(c.labels.backToReference, { n: again > 1 ? `${i + 1}-${again}` : i + 1 }),
      }}
      components={parts}
      // Every link and image is decided by the resolver above; nothing is
      // output unchecked, so the address passes through unchanged.
      urlTransform={(url) => url}
    >
      {text}
    </Markdown>
  );
}
