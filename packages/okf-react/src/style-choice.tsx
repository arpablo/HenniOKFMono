"use client";

import { useRouter } from "next/navigation";
import { type CSSProperties, useEffect, useState } from "react";
import {
  type CustomStyle,
  type ShellTexts,
  type ShippedStyle,
  type StyleId,
  shippedStyle,
  styleAttributes,
  styleCss,
} from "@okfmono/okf-styles/style";
import type { Locale } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { StyleDialog } from "./style-dialog";
import {
  STYLE_API,
  choosePersonalStyle,
  chooseStyle,
  forgetCustom,
  rememberGeneral,
  rememberCustom,
  rememberShipped,
  setShellDefaults,
  showStyle,
} from "./style-state";

/**
 * The choice of the style variant: per variant a card with a sample in its
 * colours and fonts, shipped and custom ones. The cards are a group of radio
 * buttons; the arrow keys change. The chosen one is marked with word and
 * check, not only by colour. Below it the way to the editor. Only the admin
 * gets this component; choosing and deleting go to `STYLE_API`.
 * `PersonalStyleChoice` shows the same cards to a visitor who chooses a
 * variant for himself.
 */

type T = { t: Pick<OkfLabels, "styles"> };

type Card = {
  id: string;
  name: string;
  sentence: string;
  base: StyleId;
  custom: CustomStyle | null;
};

/** What the sample of a custom variant carries: its values, without the size of the page. */
function sampleStyle(custom: CustomStyle): CSSProperties {
  const css = { ...styleCss(custom.values) };
  delete css["font-size"];
  delete css["--container-okf-prose"];
  return css as CSSProperties;
}

/** A small piece of page in the values of the variant; `data-style` sets the tokens. */
export function StyleSample({ card, t }: { card: Card } & T) {
  const weight =
    card.custom && "data-heading-weight" in styleAttributes(card.base, card.custom.values);
  return (
    <div
      data-style={card.base}
      data-style-custom={card.custom ? card.id : undefined}
      data-heading-weight={weight ? "" : undefined}
      style={card.custom ? sampleStyle(card.custom) : undefined}
      aria-hidden
      className="okf-style-sample"
    >
      <p className="okf-style-sample__label">{t.styles.sampleLabel}</p>
      <p className="okf-style-sample__title">{t.styles.sampleTitle}</p>
      <p className="okf-style-sample__text">
        {t.styles.sampleText}{" "}
        <span className="okf-style-sample__link">{t.styles.sampleLink}</span>.
      </p>
      <div className="okf-style-sample__row">
        <span className="okf-style-sample__button">{t.styles.sampleButton}</span>
        <span className="okf-style-sample__area">{t.styles.sampleArea}</span>
      </div>
    </div>
  );
}

function Check() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <polyline points="5 12 10 17 19 7" />
    </svg>
  );
}

/** Deleting asks once. */
function DeleteDialog({
  card,
  close,
  deleted,
  t,
}: {
  card: Card | null;
  close: () => void;
  deleted: (card: Card) => void;
} & T) {
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  async function remove(e: React.FormEvent) {
    e.preventDefault();
    if (!card) return;
    setRunning(true);
    setError(null);
    try {
      const answer = await fetch(`${STYLE_API.custom}/${card.id}`, { method: "DELETE" });
      if (!answer.ok) {
        setError(t.styles.failed);
        return;
      }
      deleted(card);
    } catch {
      setError(t.styles.failed);
    } finally {
      setRunning(false);
    }
  }

  return (
    <StyleDialog
      open={card !== null}
      title={`${t.styles.deleteTitle}: ${card?.name ?? ""}`}
      close={close}
      t={t}
    >
      <form onSubmit={remove} className="okf-stack">
        <p>{t.styles.deleteText}</p>
        {error && (
          <p role="alert" className="okf-state">
            {error}
          </p>
        )}
        <div className="okf-style-buttons okf-style-buttons--end">
          <button type="button" onClick={close} className="okf-button">
            {t.styles.cancel}
          </button>
          <button type="submit" disabled={running} className="okf-button okf-button--primary">
            {t.styles.delete}
          </button>
        </div>
      </form>
    </StyleDialog>
  );
}

/** The cards of the shipped variants, then of the custom ones. */
function cardsOf(
  shipped: readonly ShippedStyle[],
  custom: readonly CustomStyle[],
  locale: Locale,
  t: T["t"],
): Card[] {
  return [
    ...shipped.map((s) => ({
      id: s.id,
      name: s.name,
      sentence: s.description[locale],
      base: s.id,
      custom: null,
    })),
    ...custom.map((c) => ({
      id: c.id,
      name: c.name,
      sentence: `${t.styles.custom}. ${t.styles.base}: ${shippedStyle(c.base).name}.`,
      base: c.base,
      custom: c,
    })),
  ];
}

export function StyleChoice({
  start,
  own = null,
  shipped,
  custom,
  shell,
  customizeHref,
  locale,
  t,
}: {
  start: string;
  /** The variant the admin chose for himself, shown again on leaving the page; null for none. */
  own?: string | null;
  /** The variants that come with the application, in the order of the cards. */
  shipped: readonly ShippedStyle[];
  custom: CustomStyle[];
  /** The texts of the shell without a custom variant, in the language of the page. */
  shell: ShellTexts;
  /** The page of the editor. */
  customizeHref: string;
  locale: Locale;
} & T) {
  rememberShipped(shipped);
  rememberCustom(custom);
  const router = useRouter();
  const [live, setLive] = useState(start);
  const [style, setStyle] = useState(start);
  const [saving, setSaving] = useState(false);
  const preview = style !== live;
  const [toDelete, setToDelete] = useState<Card | null>(null);
  const [chooseFailed, setChooseFailed] = useState(false);
  // Choosing for everyone takes away the own choice (the server drops its cookie).
  const [mine, setMine] = useState(own);
  useEffect(() => setShellDefaults(shell), [shell]);
  // Preview only in this tab. Restore the published selection on leave,
  // or the own choice of the admin where he has one.
  useEffect(() => {
    showStyle(style);
    if (style !== live) return () => showStyle(live);
  }, [style, live]);
  useEffect(() => {
    if (mine) return () => showStyle(mine);
  }, [mine]);
  function select(id: string) {
    setChooseFailed(false);
    setStyle(id);
  }
  async function publish() {
    if (!preview || saving) return;
    setSaving(true);
    const ok = await chooseStyle(style);
    if (ok) {
      setLive(style);
      setMine(null);
      router.refresh();
    } else setStyle(live);
    setChooseFailed(!ok);
    setSaving(false);
  }

  const cards = cardsOf(shipped, custom, locale, t);

  return (
    <>
      {mine && mine !== live && (
        <p className="okf-notice" data-own-style>
          {t.styles.adminOwn} {cards.find((c) => c.id === mine)?.name}
        </p>
      )}
      <fieldset className="okf-style-choice" disabled={saving}>
        <legend className="okf-field__label">{t.styles.variants}</legend>
        <div className="okf-style-cards">
          {cards.map((c) => {
            const chosen = c.id === style;
            return (
              <div
                key={c.id}
                data-style-card={c.id}
                className={`okf-style-card${chosen ? " okf-style-card--chosen" : ""}`}
              >
                <label className="okf-style-card__label">
                  <input
                    type="radio"
                    name="style"
                    value={c.id}
                    checked={chosen}
                    onChange={() => select(c.id)}
                    className="sr-only"
                  />
                  <StyleSample card={c} t={t} />
                  <span className="okf-style-card__head">
                    <span className="okf-style-card__name">{c.name}</span>
                    {(chosen || live === c.id) && (
                      <span className="okf-style-card__chosen">
                        <Check />
                        {live === c.id ? t.styles.chosen : t.styles.previewOnly}
                      </span>
                    )}
                  </span>
                  <span className="okf-style-card__sentence">{c.sentence}</span>
                </label>
                {c.custom && !preview && (
                  <div className="okf-style-card__actions">
                    <button
                      type="button"
                      aria-label={`${t.styles.delete}: ${c.name}`}
                      onClick={() => setToDelete(c)}
                      className="okf-link"
                    >
                      {t.styles.delete}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="okf-style-buttons">
          <span role="status">
            {t.styles.live} · {cards.find((c) => c.id === live)?.name}
          </span>
          {preview && (
            <>
              <button type="button" className="okf-button" onClick={() => select(live)}>
                {t.styles.cancelPreview}
              </button>
              <button
                type="button"
                className="okf-button okf-button--primary"
                onClick={publish}
              >
                {t.styles.applyAll} · {cards.find((c) => c.id === style)?.name}
              </button>
            </>
          )}
        </div>
        {chooseFailed && (
          <p role="alert" className="okf-state">
            {t.styles.chooseFailed}
          </p>
        )}
      </fieldset>

      {!preview && (
        <section aria-labelledby="okf-style-customize">
          <h2 id="okf-style-customize" className="okf-subtitle">
            {t.styles.editor}
          </h2>
          <p className="okf-muted">{t.styles.customizeText}</p>
          <p className="okf-style-buttons">
            <a href={customizeHref} className="okf-button okf-button--primary">
              {t.styles.customize}
            </a>
          </p>
        </section>
      )}

      <DeleteDialog
        key={toDelete?.id ?? "none"}
        card={toDelete}
        close={() => setToDelete(null)}
        deleted={(c) => {
          forgetCustom(c.id);
          // If the deleted variant applied, its base applies now; the server
          // switched the choice already, here it is only shown.
          if (live === c.id) {
            setLive(c.base);
            if (!mine || mine === c.id) rememberGeneral(c.base);
            select(c.base);
          }
          setToDelete(null);
          router.refresh();
        }}
        t={t}
      />
    </>
  );
}

/**
 * The choice of a variant for oneself: the same cards, with the variant
 * for everyone and the own choice marked. A click previews in this tab;
 * "Use for me" keeps it in a cookie, "As for everyone" forgets it. Only a
 * visitor with the permission `chooseStyle` gets this component; the
 * variants themselves stay the admin's.
 */
export function PersonalStyleChoice({
  everyone,
  own,
  shipped,
  custom,
  shell,
  locale,
  t,
}: {
  /** The variant for everyone. */
  everyone: string;
  /** The own choice that applies now, or null. */
  own: string | null;
  /** The variants that come with the application, in the order of the cards. */
  shipped: readonly ShippedStyle[];
  custom: CustomStyle[];
  /** The texts of the shell without a custom variant, in the language of the page. */
  shell: ShellTexts;
  locale: Locale;
} & T) {
  rememberShipped(shipped);
  rememberCustom(custom);
  const [mine, setMine] = useState(own);
  const live = mine ?? everyone;
  const [style, setStyle] = useState(live);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => setShellDefaults(shell), [shell]);
  useEffect(() => {
    showStyle(style);
    if (style !== live) return () => showStyle(live);
  }, [style, live]);

  async function keep(id: string | null) {
    if (saving) return;
    setSaving(true);
    setFailed(false);
    const ok = await choosePersonalStyle(id, everyone);
    if (ok) {
      setMine(id);
      setStyle(id ?? everyone);
    } else setStyle(live);
    setFailed(!ok);
    setSaving(false);
  }

  const cards = cardsOf(shipped, custom, locale, t);
  const name = (id: string) => cards.find((c) => c.id === id)?.name;
  const preview = style !== live;
  return (
    <fieldset className="okf-style-choice" disabled={saving}>
      <legend className="okf-field__label">{t.styles.variants}</legend>
      <div className="okf-style-cards">
        {cards.map((c) => {
          const chosen = c.id === style;
          return (
            <div
              key={c.id}
              data-style-card={c.id}
              className={`okf-style-card${chosen ? " okf-style-card--chosen" : ""}`}
            >
              <label className="okf-style-card__label">
                <input
                  type="radio"
                  name="style"
                  value={c.id}
                  checked={chosen}
                  onChange={() => {
                    setFailed(false);
                    setStyle(c.id);
                  }}
                  className="sr-only"
                />
                <StyleSample card={c} t={t} />
                <span className="okf-style-card__head">
                  <span className="okf-style-card__name">{c.name}</span>
                  {(chosen || live === c.id) && (
                    <span className="okf-style-card__chosen">
                      <Check />
                      {live === c.id
                        ? mine
                          ? t.styles.ownMark
                          : t.styles.everyoneMark
                        : t.styles.previewOnly}
                    </span>
                  )}
                </span>
                <span className="okf-style-card__sentence">{c.sentence}</span>
              </label>
            </div>
          );
        })}
      </div>
      <div className="okf-style-buttons">
        <span role="status">
          {mine ? t.styles.ownMark : t.styles.everyoneMark} · {name(live)}
        </span>
        {preview && (
          <>
            <button type="button" className="okf-button" onClick={() => setStyle(live)}>
              {t.styles.cancelPreview}
            </button>
            <button
              type="button"
              className="okf-button okf-button--primary"
              onClick={() => void keep(style === everyone ? null : style)}
            >
              {t.styles.applyMine} · {name(style)}
            </button>
          </>
        )}
        {mine && !preview && (
          <button type="button" className="okf-button" onClick={() => void keep(null)}>
            {t.styles.useEveryone} · {name(everyone)}
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="okf-state">
          {t.styles.chooseFailed}
        </p>
      )}
    </fieldset>
  );
}
