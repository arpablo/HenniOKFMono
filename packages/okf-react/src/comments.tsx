import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { type Comment, mayChange } from "@okfmono/okf-comments/comments";
import { type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { Instant } from "./time";

/**
 * The comments of a page: the list, and the forms to write, change and
 * remove. The text of a comment shows as text with its line breaks; nothing
 * in it becomes a link or markup. Forms send `bundle`, `route`, `back` (the
 * address of the page, to return to) and, for a change, `id`.
 */

type T = { t: Pick<OkfLabels, "comments"> };

/** A form action: a server action or any function that takes the form's data. */
export type FormAction = (formData: FormData) => void | Promise<void>;

export type CommentActions = { add: FormAction; edit: FormAction; remove: FormAction };

/** The words for a notice code of the comments, or null. */
export function commentNoticeText(
  code: string | null | undefined,
  t: Pick<OkfLabels, "comments">,
) {
  return code ? ((t.comments.errors as Record<string, string>)[code] ?? null) : null;
}

export function CommentsPanel({
  comments,
  current,
  page,
  back,
  actions,
  signInHref,
  notice,
  locale,
  t,
}: {
  comments: Comment[];
  current: SignedIn | null;
  page: { bundle: string; route: string };
  /** The address of the reading page, where the forms return to. */
  back: string;
  actions: CommentActions;
  signInHref: string;
  notice?: string | null;
  locale: Locale;
} & T) {
  const C = t.comments;
  const error = commentNoticeText(notice, t);
  const hidden = (
    <>
      <input type="hidden" name="bundle" value={page.bundle} />
      <input type="hidden" name="route" value={page.route} />
      <input type="hidden" name="back" value={back} />
    </>
  );
  return (
    <section className="okf-comments" aria-labelledby="okf-comments-title" id="comments">
      <h2 id="okf-comments-title" className="okf-comments__title">
        {C.title}
        {current && comments.length > 0 && (
          <span className="okf-comments__count">
            {comments.length === 1 ? C.one : format(C.count, { n: comments.length })}
          </span>
        )}
      </h2>
      {!current ? (
        <p className="okf-muted">
          <a href={signInHref} className="okf-link">
            {C.signInToComment}
          </a>
        </p>
      ) : (
        <>
          {error && (
            <p className="okf-notice" data-kind="error" role="alert">
              {error}
            </p>
          )}
          {comments.length === 0 ? (
            <p className="okf-muted">{C.none}</p>
          ) : (
            <ol className="okf-comments__list">
              {comments.map((c) => (
                <li key={c.id} className="okf-comment" id={`comment-${c.id}`}>
                  <p className="okf-comment__meta">
                    <span className="okf-comment__author">
                      {c.authorName ?? C.removedAccount}
                    </span>{" "}
                    <Instant iso={c.createdAt} locale={locale} />
                    {c.editedAt && <span className="okf-muted"> · {C.edited}</span>}
                  </p>
                  <p className="okf-comment__body">{c.body}</p>
                  <div className="okf-row-actions">
                    {mayChange(current, c, "edit") && (
                      <details className="okf-disclosure">
                        <summary>{C.edit}</summary>
                        <form action={actions.edit} className="okf-form">
                          {hidden}
                          <input type="hidden" name="id" value={c.id} />
                          <label className="okf-field">
                            <span className="sr-only">{C.edit}</span>
                            <textarea
                              name="body"
                              defaultValue={c.body}
                              required
                              maxLength={4000}
                              rows={4}
                              className="okf-input"
                            />
                          </label>
                          <button type="submit" className="okf-button">
                            {C.save}
                          </button>
                        </form>
                      </details>
                    )}
                    {mayChange(current, c, "remove") && (
                      <form action={actions.remove}>
                        {hidden}
                        <input type="hidden" name="id" value={c.id} />
                        <button type="submit" className="okf-button okf-button--danger">
                          {C.remove}
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
          <form action={actions.add} className="okf-form" aria-label={C.write}>
            {hidden}
            <label className="okf-field">
              <span className="okf-field__label">{C.write}</span>
              <textarea name="body" required maxLength={4000} rows={4} className="okf-input" />
              <span className="okf-field__hint">{C.writeHint}</span>
            </label>
            <button type="submit" className="okf-button okf-button--primary">
              {C.submit}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
