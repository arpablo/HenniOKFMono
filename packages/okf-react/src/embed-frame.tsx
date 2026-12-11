import type { ReactNode } from "react";
import { format } from "./i18n";

/**
 * A text set in from another concept of the bundle (`@okfmono/okf/embeds`):
 * a frame whose first line names the concept it comes from, as a link to
 * it, and what a reader should know of it there: its lifecycle and tier, its
 * revision, its comments. The text belongs to that concept, so its places
 * carry no IDs of the page that shows it.
 */

export type EmbedLabels = {
  from: string;
  /** With `{title}`: the name of the frame for a screen reader. */
  label: string;
  /** With `{n}`. */
  revision: string;
  /** With `{n}`. */
  comments: string;
  /** The name of the choice between the two views. */
  view: string;
  resolved: string;
  source: string;
  resolvedTitle: string;
  sourceTitle: string;
};

export function EmbedFrame({
  file,
  title,
  link,
  facts = null,
  labels,
  children,
}: {
  /** The file of the concept in its bundle. */
  file: string;
  /** Its title as text. */
  title: string;
  /** Its title as a link to its page, with the section if one is meant. */
  link: ReactNode;
  /** What stands behind the title: badges, the revision, the comments. */
  facts?: ReactNode;
  labels: EmbedLabels;
  children: ReactNode;
}) {
  return (
    <aside
      className="okf-embed"
      data-okf-embed={file}
      aria-label={format(labels.label, { title })}
    >
      <div className="okf-embed__head">
        <span className="okf-embed__from">{labels.from}</span>
        {link}
        {facts}
      </div>
      <div className="okf-embed__body">{children}</div>
    </aside>
  );
}

/** The two views of a page with embeds. */
export const EMBED_VIEWS = ["resolved", "source"] as const;
export type EmbedView = (typeof EMBED_VIEWS)[number];

export function isEmbedView(value: unknown): value is EmbedView {
  return EMBED_VIEWS.includes(value as EmbedView);
}

/**
 * The choice between the embeds set in ("Resolved") and the links as they
 * are written ("Source"), as the buttons of one form; the current one is
 * pressed. `action` keeps the choice, the field is named `view`.
 */
export function EmbedViewSwitch({
  view,
  action,
  labels,
}: {
  view: EmbedView;
  action: (form: FormData) => void | Promise<void>;
  labels: EmbedLabels;
}) {
  return (
    <form action={action} role="group" aria-label={labels.view} className="okf-embed-view">
      <span>{labels.view}</span>
      <span className="okf-embed-view__modes">
        {EMBED_VIEWS.map((v) => (
          <button
            key={v}
            type="submit"
            name="view"
            value={v}
            title={v === "resolved" ? labels.resolvedTitle : labels.sourceTitle}
            aria-pressed={v === view}
            className="okf-embed-view__mode"
          >
            {labels[v]}
          </button>
        ))}
      </span>
    </form>
  );
}
