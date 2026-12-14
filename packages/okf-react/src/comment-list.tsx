"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CommentState, HistoryEntry } from "@okfmono/okf-comments/model";
import { COMMENTS_API, COMMENT_PARAM } from "./comment-mode";
import { type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { formatInstant } from "./time";

/**
 * The list of every comment an account may see, the latest change first:
 * per comment the page with its bundle, the place, the state, the author,
 * the text and the replies, and the way to the place, where the comment
 * mode opens its dialog. Whoever archives finds the buttons here as well;
 * they talk to `COMMENTS_API` and load the page anew. The filter by state
 * is a row of links the application builds.
 */

type T = { t: Pick<OkfLabels, "comments" | "commentList"> };

/** A comment as the list shows it; `href` is null when its page left the index. */
export type CommentEntry = {
  id: number;
  pageTitle: string;
  /** The title of the bundle, or its slug. */
  context: string;
  href: string | null;
  element: string;
  kind: string;
  excerpt: string;
  text: string;
  name: string;
  state: CommentState;
  created: string;
  changed: string;
  history: HistoryEntry[];
};

/** The page with the comment named, so that the comment mode opens its dialog there. */
export function placeHref(c: Pick<CommentEntry, "id" | "href" | "element">): string | null {
  if (!c.href) return null;
  const [path, hash] = c.href.split("#");
  const joined = `${path}${path.includes("?") ? "&" : "?"}${COMMENT_PARAM}=${c.id}`;
  return c.element ? `${joined}#${c.element}` : hash ? `${joined}#${hash}` : joined;
}

/** A link of the filter by state. */
export type StateLink = { label: string; href: string; current: boolean };

/** One choice of a filter: the value in the address and its label. */
export type FilterOption = { value: string; label: string };

/**
 * The filter by bundle and author, a form sent by GET to `action`. `state`
 * goes along hidden when it is not the default; `authors` is null where
 * the account sees only its own comments; `reset` leads to the list
 * without both filters, null when none is set.
 */
export type CommentChoice = {
  action: string;
  state: string;
  bundles: FilterOption[];
  bundle: string;
  authors: FilterOption[] | null;
  author: string;
  reset: string | null;
};

export function CommentList({
  comments,
  filter,
  choice,
  total,
  canArchive,
  locale,
  t,
}: {
  comments: CommentEntry[];
  filter: StateLink[];
  choice: CommentChoice;
  /** The number of comments after the filters, on every page of the list. */
  total: number;
  canArchive: boolean;
  locale: Locale;
} & T) {
  const C = t.comments;
  const L = t.commentList;
  const router = useRouter();
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const when = (iso: string) => formatInstant(iso, locale);

  async function toggle(id: number, state: CommentState) {
    setBusy(id);
    setFailed(null);
    try {
      const answer = await fetch(`${COMMENTS_API}/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ state: state === "archived" ? "open" : "archived" }),
      });
      if (!answer.ok) {
        const data = (await answer.json().catch(() => null)) as { reason?: string } | null;
        const reason = data?.reason as keyof typeof C.reasons | undefined;
        setFailed((reason && C.reasons[reason]) || C.failed);
        return;
      }
      router.refresh();
    } catch {
      setFailed(C.failed);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="okf-comment-list">
      <nav aria-label={L.filter} className="okf-comment-list__filter">
        {filter.map((f) => (
          <a
            key={f.href}
            href={f.href}
            aria-current={f.current ? "page" : undefined}
            className={f.current ? "okf-chip okf-chip--active" : "okf-chip"}
          >
            {f.label}
          </a>
        ))}
        <span className="okf-muted" aria-live="polite">
          {total === 1 ? L.one : format(L.count, { n: total })}
        </span>
      </nav>
      <form
        method="get"
        action={choice.action}
        className="okf-comment-list__choice"
        aria-label={L.choice}
      >
        {choice.state && <input type="hidden" name="state" value={choice.state} />}
        <label className="okf-field okf-comment-list__field">
          <span className="okf-field__label">{L.bundle}</span>
          <select name="bundle" defaultValue={choice.bundle} className="okf-input">
            <option value="">{L.allBundles}</option>
            {choice.bundles.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        {choice.authors && (
          <label className="okf-field okf-comment-list__field">
            <span className="okf-field__label">{L.author}</span>
            <select name="author" defaultValue={choice.author} className="okf-input">
              <option value="">{L.allAuthors}</option>
              {choice.authors.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="okf-row-actions">
          <button type="submit" className="okf-button">
            {L.apply}
          </button>
          {choice.reset && (
            <a href={choice.reset} className="okf-button">
              {L.reset}
            </a>
          )}
        </div>
      </form>
      {failed && (
        <p className="okf-notice" data-kind="error" role="alert">
          {failed}
        </p>
      )}
      {comments.length === 0 ? (
        <p className="okf-muted">{L.none}</p>
      ) : (
        <ul className="okf-comments__list">
          {comments.map((c) => (
            <li key={c.id} className="okf-comment" data-comment={c.id}>
              <p className="okf-comment-list__page">
                {c.href ? (
                  <a href={c.href} className="okf-link">
                    {c.pageTitle}
                  </a>
                ) : (
                  <span>{c.pageTitle}</span>
                )}
                <span className="okf-muted"> · {c.context}</span>
              </p>
              {!c.href && <p className="okf-muted">{L.gone}</p>}
              <p className="okf-comment-list__place">
                {c.kind === "image" && `${C.image}: `}
                {c.kind === "concept" && `${C.concept}: `}
                {c.element === "" ? C.wholePage : c.excerpt || "–"}
              </p>
              <p className="okf-comment__meta">
                <strong className="okf-comment__author">{C.states[c.state]}</strong>
                {" · "}
                {c.name} · {when(c.created)}
              </p>
              <p className="okf-comment__body">{c.text}</p>
              {c.history.map((h, i) => (
                <p key={i} className="okf-comment__reply">
                  <span className="okf-muted">
                    {h.name} · {when(h.at)}:{" "}
                  </span>
                  {h.text}
                </p>
              ))}
              <div className="okf-row-actions">
                {c.href && (
                  <a href={placeHref(c)!} className="okf-button">
                    {L.atPlace}
                  </a>
                )}
                {canArchive && (
                  <button
                    type="button"
                    disabled={busy === c.id}
                    onClick={() => void toggle(c.id, c.state)}
                    className="okf-button"
                  >
                    {c.state === "archived" ? C.reopen : C.archive}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
