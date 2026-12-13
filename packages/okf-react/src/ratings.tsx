"use client";

import { useRef, useState } from "react";
import type { PageRating, RatingSummary, Stars } from "@okfmono/okf-comments/ratings";
import { INTL_LOCALE, type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * Stars: the line at the end of a page with the average of every rating,
 * and for a signed-in user or admin the own stars to set; and the list of
 * favorites with a slider. The stars are set through a server action of
 * the application that answers with the new state. Only types come from
 * `@okfmono/okf-comments`, whose storage stays on the server.
 */

const STARS: readonly Stars[] = [1, 2, 3, 4, 5];

type T = { t: OkfLabels };

export const starWord = (n: number, t: OkfLabels) =>
  n === 1 ? t.ratings.star : format(t.ratings.stars, { n });

/** The average in the notation of the language, such as "4.3" or "4,3". */
export const averageText = (average: number, locale: Locale) =>
  average.toLocaleString(INTL_LOCALE[locale], {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

/** The average and count of a page, or that there is none. */
export function summaryText(s: RatingSummary, locale: Locale, t: OkfLabels): string {
  if (s.average === null) return t.ratings.noRatings;
  return format(s.count === 1 ? t.ratings.averageOne : t.ratings.average, {
    average: averageText(s.average, locale),
    count: s.count,
  });
}

export function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" />
    </svg>
  );
}

/** A number of stars, only to look at; read out as "4 stars". */
export function StarRow({ stars, small, t }: { stars: number; small?: boolean } & T) {
  return (
    <span
      role="img"
      aria-label={starWord(stars, t)}
      className="okf-star-row"
      data-small={small ? "true" : undefined}
    >
      {STARS.map((n) => (
        <Star key={n} filled={n <= stars} />
      ))}
    </span>
  );
}

export type RateAction = (stars: Stars | null) => Promise<PageRating | null>;

/**
 * The line at the end of a page. Everyone sees the average; whoever may
 * rate sets the stars, as a group of radio buttons; a guest gets the way to
 * sign in.
 */
export function RatingLine({
  initial,
  action,
  signInHref,
  locale,
  t,
}: {
  initial: PageRating;
  /** Sets the own stars; omitted, the account does not rate. */
  action?: RateAction;
  /** The way to sign in, for a guest. */
  signInHref?: string;
  locale: Locale;
} & T) {
  const R = t.ratings;
  const [stars, setStars] = useState<Stars | null>(initial.stars);
  const [summary, setSummary] = useState<RatingSummary>(initial.summary);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  // What is saved and what was chosen last. While saving, no choice is lost:
  // the last one is sent afterwards.
  const saved = useRef<Stars | null>(initial.stars);
  const wanted = useRef<Stars | null>(initial.stars);
  const sending = useRef(false);

  async function send(next: Stars | null) {
    if (!action) return;
    setStars(next);
    setError(null);
    wanted.current = next;
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    try {
      while (wanted.current !== saved.current) {
        const answer = await action(wanted.current);
        if (!answer) throw new Error(R.failed);
        saved.current = answer.stars;
        setSummary(answer.summary);
      }
    } catch {
      wanted.current = saved.current;
      setError(R.failed);
    } finally {
      setStars(saved.current);
      sending.current = false;
      setBusy(false);
    }
  }

  /** The arrow keys move through the group and set on the way, as with radio buttons. */
  function key(e: React.KeyboardEvent, n: Stars) {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? -1
          : 0;
    if (!step) return;
    e.preventDefault();
    const goal = Math.min(5, Math.max(1, n + step)) as Stars;
    buttons.current[goal - 1]?.focus();
    void send(goal);
  }

  return (
    <section aria-labelledby="okf-rating-title" className="okf-rating">
      <h2 id="okf-rating-title" className="okf-rating__title">
        {action ? R.rate : R.title}
      </h2>
      <p className="okf-muted" aria-live="polite">
        {summaryText(summary, locale, t)}
      </p>
      {action ? (
        <div className="okf-rating__line">
          <div
            role="radiogroup"
            aria-labelledby="okf-rating-title"
            aria-busy={busy}
            className="okf-rating__stars"
          >
            {STARS.map((n) => (
              <button
                key={n}
                ref={(el) => {
                  buttons.current[n - 1] = el;
                }}
                type="button"
                role="radio"
                aria-checked={stars === n}
                aria-label={starWord(n, t)}
                title={starWord(n, t)}
                // As with radio buttons: Tab reaches only the chosen one, else the first.
                tabIndex={stars === n || (stars === null && n === 1) ? 0 : -1}
                onClick={() => void send(n)}
                onKeyDown={(e) => key(e, n)}
                className="okf-rating__star"
                data-on={stars !== null && n <= stars ? "true" : undefined}
              >
                <Star filled={stars !== null && n <= stars} />
              </button>
            ))}
          </div>
          {stars === null ? (
            <span className="okf-muted">{R.none}</span>
          ) : (
            <button type="button" onClick={() => void send(null)} className="okf-link">
              {R.remove}
            </button>
          )}
        </div>
      ) : (
        signInHref && (
          <p>
            <a href={signInHref} className="okf-link">
              {R.signInToRate}
            </a>
          </p>
        )
      )}
      {action && <p className="okf-muted">{R.favoriteHint}</p>}
      {error && (
        <p role="alert" className="okf-notice" data-kind="error">
          {error}
        </p>
      )}
    </section>
  );
}

/** A rated page as the list of favorites shows it. */
export type FavoriteView = {
  key: string;
  title: string;
  /** The address of the page, or null when it is no longer there. */
  href: string | null;
  /** The bundle it belongs to, when the application has several. */
  context?: string;
  stars: Stars;
  at: string;
};

/**
 * The own favorites with a slider: the page hands over every rating; the
 * slider chooses in the browser and keeps `min` in the address.
 */
export function FavoriteList({
  favorites,
  min: initial,
  locale,
  t,
}: { favorites: FavoriteView[]; min: Stars; locale: Locale } & T) {
  const R = t.ratings;
  const [min, setMin] = useState<Stars>(initial);
  // Dates in UTC, so that server and browser render the same text.
  const date = (iso: string) =>
    new Date(iso).toLocaleDateString(INTL_LOCALE[locale], {
      timeZone: "UTC",
      dateStyle: "medium",
    });

  function slide(value: number) {
    const next = Math.min(5, Math.max(1, value)) as Stars;
    setMin(next);
    const address = new URL(window.location.href);
    address.searchParams.set("min", String(next));
    window.history.replaceState(null, "", address);
  }

  const visible = favorites.filter((f) => f.stars >= min);
  const hidden = favorites.length - visible.length;
  const from = format(R.fromStars, { stars: starWord(min, t) });
  return (
    <div className="okf-favorites">
      <div className="okf-favorites__bar">
        <label htmlFor="okf-favorites-min" className="okf-field__label">
          {R.slider}
        </label>
        <input
          id="okf-favorites-min"
          type="range"
          min={1}
          max={5}
          step={1}
          value={min}
          onChange={(e) => slide(Number(e.target.value))}
          aria-valuetext={from}
        />
        <output htmlFor="okf-favorites-min" className="okf-favorites__from">
          <StarRow stars={min} small t={t} />
          <span>{from}</span>
        </output>
        <span className="okf-muted" aria-live="polite">
          {visible.length === 1 ? R.onePage : format(R.pages, { n: visible.length })}
        </span>
      </div>
      {hidden > 0 && (
        <p className="okf-row-actions">
          <span className="okf-muted">
            {hidden === 1 ? R.hiddenOne : format(R.hiddenMany, { n: hidden })}
          </span>
          <button
            type="button"
            className="okf-link"
            onClick={() => {
              slide(1);
              document.getElementById("okf-favorites-min")?.focus();
            }}
          >
            {R.showAllRated}
          </button>
        </p>
      )}
      {favorites.length === 0 ? (
        <p className="okf-muted">{R.empty}</p>
      ) : visible.length === 0 ? (
        <p className="okf-muted">{R.nothingFrom}</p>
      ) : (
        <ul className="okf-favorites__list">
          {visible.map((f) => (
            <li key={f.key} data-favorite={f.key} className="okf-favorites__item">
              <div>
                {f.href ? (
                  <a href={f.href} className="okf-link">
                    {f.title}
                  </a>
                ) : (
                  <span>{f.title}</span>
                )}
                {f.context && <span className="okf-muted"> · {f.context}</span>}
                {!f.href && <p className="okf-muted">{R.gone}</p>}
              </div>
              <div className="okf-favorites__stars">
                <StarRow stars={f.stars} t={t} />
                <span className="okf-muted">{date(f.at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
