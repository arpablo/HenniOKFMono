"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { slugify } from "@okfmono/okf/slug";
import { FONTS, FONT_KINDS, type FontKey, font } from "@okfmono/okf-styles/fonts";
import {
  BADGE_CASES,
  BADGE_COLOURS,
  BADGE_FILLS,
  BADGE_SHAPES,
  BUTTON_SHAPES,
  type BadgeColourKey,
  COLOUR,
  COLOURS,
  COLOUR_GROUPS,
  type ColourKey,
  type CustomStyle,
  DEFAULT_STYLE,
  FONT_ROLES,
  type FontRole,
  HEADER_COLOURS,
  type HeaderColourKey,
  LIMITS,
  HAZARD_COLLAPSIBLE,
  HAZARD_FORMS,
  NOTICE_SIGNS,
  READING_WIDTHS,
  SHELL_TEXTS,
  type ShellTexts,
  type StyleId,
  type StyleValues,
  WEIGHTS,
  contrast,
  isStyle,
  shippedStyle,
} from "@okfmono/okf-styles/style";
import { INTL_LOCALE, type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { StyleDialog } from "./style-dialog";
import {
  STYLE_API,
  chooseStyle,
  rememberCustom,
  setShellDefaults,
  showDraft,
  showStyle,
} from "./style-state";

/**
 * The editor of custom style variants. It changes the values of the variant
 * that applies, shows every change at once on the whole page and on a
 * preview, and stores the result under a name. Three areas as tabs after
 * ARIA; preview and buttons stay visible.
 *
 * It arises only in the browser (`StyleCustomize` loads it without server
 * rendering): it reads the colours of the base from the style sheets, which
 * exist only there.
 */

type T = { t: Pick<OkfLabels, "styles"> };

type AnyColourKey = ColourKey | HeaderColourKey | BadgeColourKey;
type Colours = Record<AnyColourKey, string>;

/** A colour as six-digit hex, by drawing it on a canvas: any CSS colour, oklch too. */
function toHex(colour: string, context: CanvasRenderingContext2D): string {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = "#000000";
  context.fillStyle = colour;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * The colours and the line height of the base, read from the style sheets: a
 * piece with `data-style` carries the tokens of the variant. So no colour
 * value stands in the code.
 */
function baseValues(base: StyleId): { colours: Colours; lineHeight: number } {
  const probe = document.createElement("div");
  probe.setAttribute("data-style", base);
  probe.hidden = true;
  const swatch = document.createElement("span");
  probe.append(swatch);
  document.body.append(probe);
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const resolve = (token: string) => {
    swatch.style.color = `var(${token})`;
    return toHex(getComputedStyle(swatch).color, context);
  };
  const colours = Object.fromEntries([
    ...COLOURS.map((c) => [c.key, resolve(c.tokens[0])]),
    ...HEADER_COLOURS.map((c) => [c.key, resolve(c.token)]),
    ...BADGE_COLOURS.map((c) => [c.key, resolve(c.token)]),
  ]) as Colours;
  const leading = parseFloat(getComputedStyle(probe).getPropertyValue("--leading-okf-body"));
  probe.remove();
  const step = LIMITS.lineHeight.step;
  const lineHeight = Number.isFinite(leading)
    ? Math.round((leading * 100) / step) * step
    : LIMITS.lineHeight.min;
  return { colours, lineHeight };
}

const TABS = ["colours", "shell", "font", "badges", "hazards"] as const;
type Tab = (typeof TABS)[number];

/** The tab list: arrow keys change, the tabulator reaches only the chosen tab. */
function Tabs({ chosen, choose, t }: { chosen: Tab; choose: (tab: Tab) => void } & T) {
  const names: Record<Tab, string> = {
    colours: t.styles.tabColours,
    shell: t.styles.tabShell,
    font: t.styles.tabFont,
    badges: t.styles.tabBadges,
    hazards: t.styles.tabHazards,
  };
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function key(e: React.KeyboardEvent, i: number) {
    const target =
      e.key === "ArrowRight"
        ? (i + 1) % TABS.length
        : e.key === "ArrowLeft"
          ? (i - 1 + TABS.length) % TABS.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? TABS.length - 1
              : -1;
    if (target < 0) return;
    e.preventDefault();
    choose(TABS[target]);
    buttons.current[target]?.focus();
  }
  return (
    <div role="tablist" aria-label={t.styles.tabs} className="okf-style-tabs">
      {TABS.map((tab, i) => {
        const on = tab === chosen;
        return (
          <button
            key={tab}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`okf-style-tab-${tab}`}
            aria-selected={on}
            aria-controls={`okf-style-panel-${tab}`}
            tabIndex={on ? 0 : -1}
            onClick={() => choose(tab)}
            onKeyDown={(e) => key(e, i)}
            className="okf-style-tab"
          >
            {names[tab]}
          </button>
        );
      })}
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="okf-style-group">
      <legend className="okf-style-group__title">{title}</legend>
      <div className="okf-style-group__body">{children}</div>
    </fieldset>
  );
}

function Reset({ name, click, t }: { name: string; click: () => void } & T) {
  return (
    <button
      type="button"
      onClick={click}
      title={`${name}: ${t.styles.reset}`}
      aria-label={`${name}: ${t.styles.reset}`}
      className="okf-style-reset"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <polyline points="1 4 1 10 7 10" />
        <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
      </svg>
    </button>
  );
}

function ColourRow({
  name,
  value,
  changed,
  ground,
  on,
  set,
  reset,
  locale,
  t,
}: {
  name: string;
  value: string;
  changed: boolean;
  /** The ground the colour stands on, when its contrast is to be named. */
  ground: string | null;
  /** How the contrast is named: on the page ground or on the header. */
  on: string;
  set: (value: string) => void;
  reset: () => void;
  locale: Locale;
} & T) {
  // The text field may hold something unfinished; only a whole hex value is taken.
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    setText(value);
  }
  const ratio = ground ? contrast(value, ground) : null;
  const weak = ratio !== null && ratio < 4.5;
  return (
    <div className="okf-style-row">
      <input
        type="color"
        className="okf-style-colour"
        value={COLOUR.test(value) ? value : undefined}
        aria-label={`${name}: ${t.styles.pickColour}`}
        onChange={(e) => set(e.target.value.toLowerCase())}
      />
      <div className="okf-style-row__main">
        <p className="okf-style-row__name">{name}</p>
        {ratio !== null && (
          <p className="okf-field__hint" data-contrast>
            {on}: {ratio.toLocaleString(INTL_LOCALE[locale], { maximumFractionDigits: 1 })}:1
            {weak && <strong> – {t.styles.contrastWeak}</strong>}
          </p>
        )}
      </div>
      <input
        type="text"
        value={text}
        spellCheck={false}
        maxLength={7}
        aria-label={`${name} ${t.styles.hexValue}`}
        onChange={(e) => {
          const next = e.target.value.trim().toLowerCase();
          setText(next);
          if (COLOUR.test(next)) {
            setSeen(next);
            set(next);
          }
        }}
        onBlur={() => setText(value)}
        className="okf-input okf-style-hex"
      />
      <span className="okf-style-row__reset">
        {changed && <Reset name={name} click={reset} t={t} />}
      </span>
    </div>
  );
}

/** A text of the shell. Taken is only what could be stored. */
function TextRow({
  name,
  value,
  length,
  empty,
  changed,
  set,
  reset,
  t,
}: {
  name: string;
  value: string;
  length: number;
  /** Whether the text may be empty. */
  empty: boolean;
  changed: boolean;
  set: (value: string) => void;
  reset: () => void;
} & T) {
  // The field may hold something unfinished, such as an empty required text while typing.
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    setText(value);
  }
  return (
    <div className="okf-style-row">
      <label className="okf-field okf-style-row__main">
        <span className="okf-field__label">{name}</span>
        <input
          type="text"
          value={text}
          maxLength={length}
          required={!empty}
          onChange={(e) => {
            const next = e.target.value.replace(/\p{Cc}/gu, "");
            setText(next);
            if (empty || next.trim()) {
              setSeen(next);
              set(next);
            }
          }}
          onBlur={() => setText(value)}
          className="okf-input"
        />
        <span className="okf-field__hint">{format(t.styles.characters, { n: length })}</span>
      </label>
      <span className="okf-style-row__reset">
        {changed && <Reset name={name} click={reset} t={t} />}
      </span>
    </div>
  );
}

/** A choice of a few values as buttons that stay pressed. */
function Choice<V extends string | number>({
  name,
  value,
  options,
  set,
}: {
  name: string;
  value: V;
  options: readonly { value: V; name: string }[];
  set: (value: V) => void;
}) {
  return (
    <div className="okf-style-choice-row">
      <p className="okf-style-row__name">{name}</p>
      <div role="group" aria-label={name} className="okf-style-segments">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => set(o.value)}
            className="okf-style-segment"
          >
            {o.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Slider({
  name,
  value,
  unit,
  show,
  limits,
  set,
}: {
  name: string;
  value: number;
  unit: string;
  /** How the value is read, when not as the number itself. */
  show?: (value: number) => string;
  limits: { min: number; max: number; step: number };
  set: (value: number) => void;
}) {
  return (
    <label className="okf-style-slider">
      <span className="okf-style-slider__head">
        <span className="okf-style-row__name">{name}</span>
        <span className="okf-muted">
          {show ? show(value) : value} {unit}
        </span>
      </span>
      <input
        type="range"
        min={limits.min}
        max={limits.max}
        step={limits.step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
    </label>
  );
}

/**
 * The general safety alert sign for the preview, in the safety colours. Only
 * here: a safety message of a bundle shows the sign of its bundle.
 */
function AlertSign() {
  return (
    <svg viewBox="0 0 24 22" width="24" height="22" aria-hidden className="okf-hazard__sign">
      <path
        d="M12 1.5 23 20.5H1Z"
        fill="var(--okf-safety-yellow)"
        stroke="var(--okf-safety-dark)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 8v6"
        stroke="var(--okf-safety-dark)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.3" r="1.3" fill="var(--okf-safety-dark)" />
    </svg>
  );
}

/** A safety message with the classes of `hazard-box`, so that the rules of the form apply. */
function SampleHazard({
  level,
  signal,
  title,
  text,
}: {
  level: "warning" | "caution" | "notice";
  signal: string;
  title: string;
  text: string;
}) {
  return (
    <div className={`okf-hazard okf-hazard--${level}`}>
      <div className="okf-hazard__head">
        <AlertSign />
        <span className="okf-hazard__signal">{signal}</span>
      </div>
      <div className="okf-hazard__text">
        <p className="okf-hazard__title">{title}</p>
        <p>{text}</p>
      </div>
    </div>
  );
}

/** Typical elements on which the change shows, with the classes of the components. */
function Preview({ t }: T) {
  return (
    <div className="okf-style-preview">
      <p className="okf-style-preview__label">{t.styles.sampleLabel}</p>
      <h2 className="okf-style-preview__title">{t.styles.sampleTitle}</h2>
      <p className="okf-style-preview__text">
        {t.styles.previewText} <span className="okf-link">{t.styles.sampleLink}</span>.
      </p>
      <div className="okf-page-tags">
        <span className="okf-page-tags__type">{t.styles.previewType}</span>
        <span className="okf-page-tags__tag">{t.styles.previewTag}</span>
      </div>
      <div className="okf-badges">
        <span className="okf-badge okf-badge--human-reviewed">{t.styles.previewBadge}</span>
        <span className="okf-badge okf-badge--machine-confirmed">
          {t.styles.previewMachine}
        </span>
        <span className="okf-badge okf-badge--unverified">{t.styles.previewUnverified}</span>
        <span className="okf-badge okf-badge--status">{t.styles.previewStatus}</span>
      </div>
      <div className="okf-style-preview__hazards">
        <SampleHazard
          level="warning"
          signal={t.styles.previewWarning}
          title={t.styles.previewWarningTitle}
          text={t.styles.previewWarningText}
        />
        <SampleHazard
          level="caution"
          signal={t.styles.previewCaution}
          title={t.styles.previewCautionTitle}
          text={t.styles.previewCautionText}
        />
        <SampleHazard
          level="notice"
          signal={t.styles.previewNotice}
          title={t.styles.previewNoticeTitle}
          text={t.styles.previewNoticeText}
        />
      </div>
      <p className="okf-muted">{t.styles.previewSecondary}</p>
      <div className="okf-style-buttons" aria-hidden>
        <span className="okf-button okf-button--primary">{t.styles.previewPrimary}</span>
        <span className="okf-button">{t.styles.previewSecondaryButton}</span>
      </div>
    </div>
  );
}

/** The dialog with the font catalogue: each font set in itself. */
function FontDialog({
  role,
  chosen,
  choose,
  close,
  t,
}: {
  role: { key: FontRole; name: string } | null;
  chosen: FontKey | undefined;
  choose: (key: FontKey | undefined) => void;
  close: () => void;
} & T) {
  const entry = (key: FontKey | undefined, name: string, stack: string | undefined) => (
    <li key={key ?? "base"}>
      <button
        type="button"
        aria-pressed={key === chosen}
        onClick={() => choose(key)}
        className="okf-style-font"
      >
        <span className="okf-style-font__name">{name}</span>
        <span
          className="okf-style-font__sample"
          style={stack ? { fontFamily: stack } : undefined}
        >
          {t.styles.fontSample}
        </span>
      </button>
    </li>
  );
  return (
    <StyleDialog
      open={role !== null}
      title={`${t.styles.fontDialog} ${role?.name ?? ""}`}
      close={close}
      t={t}
    >
      <p className="okf-field__hint">{t.styles.fontHint}</p>
      <ul className="okf-style-fonts">{entry(undefined, t.styles.asBase, undefined)}</ul>
      {FONT_KINDS.map((kind) => (
        <div key={kind}>
          <p className="okf-style-row__name">{t.styles.fontKinds[kind]}</p>
          <ul className="okf-style-fonts">
            {FONTS.filter((f) => f.kind === kind).map((f) => entry(f.key, f.name, f.stack))}
          </ul>
        </div>
      ))}
    </StyleDialog>
  );
}

function SaveDialog({
  open,
  suggestion,
  custom,
  save,
  close,
  t,
}: {
  open: boolean;
  suggestion: string;
  custom: CustomStyle[];
  save: (name: string, id: string) => Promise<string | null>;
  close: () => void;
} & T) {
  const [name, setName] = useState(suggestion);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const id = slugify(name, LIMITS.id);
  const hint = !id
    ? name.trim()
      ? t.styles.nameMissing
      : null
    : isStyle(id)
      ? t.styles.nameTaken
      : custom.some((c) => c.id === id)
        ? t.styles.nameExists
        : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!id || hint) return;
    setRunning(true);
    setError(null);
    const answer = await save(name.trim(), id);
    setRunning(false);
    if (answer) setError(answer);
  }

  return (
    <StyleDialog open={open} title={t.styles.saveAsTitle} close={close} t={t}>
      <form onSubmit={submit} className="okf-stack">
        <label className="okf-field">
          <span className="okf-field__label">{t.styles.name}</span>
          <input
            type="text"
            required
            maxLength={LIMITS.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="okf-input"
          />
          {id && !hint && (
            <span className="okf-field__hint">
              {t.styles.identifier}: <code>{id}</code>
            </span>
          )}
        </label>
        {hint && <p>{hint}</p>}
        {error && (
          <p role="alert" className="okf-state">
            {error}
          </p>
        )}
        <div className="okf-style-buttons okf-style-buttons--end">
          <button type="button" onClick={close} className="okf-button">
            {t.styles.cancel}
          </button>
          <button
            type="submit"
            disabled={running || !id || hint !== null}
            className="okf-button okf-button--primary"
          >
            {t.styles.publish}
          </button>
        </div>
      </form>
    </StyleDialog>
  );
}

const WEIGHT_NAMES = { 400: "normal", 600: "semibold", 700: "bold" } as const;

export function StyleEditor({
  start,
  own = null,
  custom,
  shell,
  close,
  saved,
  locale,
  t,
}: {
  /** The identifier of the variant that applied when the editor opened. */
  start: string;
  /** The variant the admin chose for himself, shown again on leaving; null for none. */
  own?: string | null;
  custom: CustomStyle[];
  /** The texts of the shell without a custom variant, in the language of the page. */
  shell: ShellTexts;
  close: () => void;
  saved: () => void;
  locale: Locale;
} & T) {
  const existing = custom.find((c) => c.id === start) ?? null;
  const base: StyleId = existing?.base ?? (isStyle(start) ? start : DEFAULT_STYLE);
  const shipped = shippedStyle(base);
  const [values, setValues] = useState<StyleValues>(existing?.values ?? {});
  const [from] = useState(() => baseValues(base));
  const [fontRole, setFontRole] = useState<{ key: FontRole; name: string } | null>(null);
  const [tab, setTab] = useState<Tab>("colours");
  const [saveOpen, setSaveOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  // What applies again on leaving: the choice from before or the one just saved.
  const after = useRef(start);

  useEffect(() => setShellDefaults(shell), [shell]);
  // Show every change at once. On leaving, what is chosen applies again.
  useEffect(() => {
    showDraft(base, existing ? start : "", values);
  }, [base, existing, start, values]);
  const ownRef = useRef(own);
  useEffect(() => () => showStyle(ownRef.current ?? after.current), []);

  const put = <K extends keyof StyleValues>(key: K, value: StyleValues[K] | undefined) =>
    setValues((old) => {
      const next = { ...old };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    });

  const colour = (key: AnyColourKey) => values[key] ?? from.colours[key];
  const formBase = shipped.presets.hazardForm ?? "subtle";
  const collapsibleBase = shipped.presets.hazardsCollapsible ?? "no";
  const signBase = shipped.presets.noticeSign ?? "show";
  const buttonBase = shipped.presets.buttonShape ?? "radius";
  const shapeBase = shipped.presets.badgeShape ?? "pill";
  const fillBase = shipped.presets.badgeFill ?? "soft";
  const caseBase = shipped.presets.badgeCase ?? "normal";
  const changed = Object.keys(values).length > 0;

  async function save(name: string, id: string): Promise<string | null> {
    try {
      const answer = await fetch(`${STYLE_API.custom}/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, base, values }),
      });
      if (!answer.ok) return t.styles.failed;
      const style = (await answer.json()) as CustomStyle;
      rememberCustom([style]);
      after.current = style.id;
      if (!(await chooseStyle(style.id))) return t.styles.failed;
      setSaveOpen(false);
      saved();
      return null;
    } catch {
      return t.styles.failed;
    }
  }

  // Save: the custom variant that applies is written over, under its name.
  // A shipped variant has only "Save as new layout".
  async function overwrite() {
    if (!existing) return;
    setSaving(true);
    setFailure(null);
    const answer = await save(existing.name, existing.id);
    setSaving(false);
    if (answer) setFailure(answer);
  }

  return (
    <div className="okf-style-editor">
      <p className="okf-muted">{t.styles.editorText}</p>
      <p className="okf-field__hint">
        {t.styles.base}: {shipped.name}
        {existing && ` · ${existing.name}`}
      </p>

      <div className="okf-style-editor__grid">
        <div className="okf-style-editor__controls">
          <Tabs chosen={tab} choose={setTab} t={t} />
          <div
            role="tabpanel"
            id={`okf-style-panel-${tab}`}
            aria-labelledby={`okf-style-tab-${tab}`}
            className="okf-stack okf-style-panel"
          >
            {tab === "colours" &&
              COLOUR_GROUPS.map((g) => (
                <Group key={g.group} title={t.styles.groups[g.group]}>
                  {g.colours.map((c) => (
                    <ColourRow
                      key={c.key}
                      name={t.styles.colours[c.key]}
                      value={colour(c.key)}
                      changed={values[c.key] !== undefined}
                      ground={c.contrast ? colour("canvas") : null}
                      on={t.styles.contrast}
                      set={(v) => put(c.key, v)}
                      reset={() => put(c.key, undefined)}
                      locale={locale}
                      t={t}
                    />
                  ))}
                </Group>
              ))}

            {tab === "shell" && (
              <>
                <Group title={t.styles.headerGroup}>
                  <p className="okf-field__hint">{t.styles.headerHint}</p>
                  {HEADER_COLOURS.map((c) => (
                    <ColourRow
                      key={c.key}
                      name={t.styles.headerColours[c.key]}
                      value={colour(c.key)}
                      changed={values[c.key] !== undefined}
                      ground={c.contrast ? colour("headerGround") : null}
                      on={t.styles.contrastHeader}
                      set={(v) => put(c.key, v)}
                      reset={() => put(c.key, undefined)}
                      locale={locale}
                      t={t}
                    />
                  ))}
                </Group>
                <Group title={t.styles.texts}>
                  <p className="okf-field__hint">{t.styles.textsHint}</p>
                  {SHELL_TEXTS.map((s) => (
                    <TextRow
                      key={s.key}
                      name={t.styles.shell[s.key]}
                      value={values[s.key] ?? shell[s.key]}
                      length={s.length}
                      empty={s.empty}
                      changed={values[s.key] !== undefined}
                      set={(v) => put(s.key, v === shell[s.key] ? undefined : v)}
                      reset={() => put(s.key, undefined)}
                      t={t}
                    />
                  ))}
                </Group>
              </>
            )}

            {tab === "font" && (
              <>
                <Group title={t.styles.font}>
                  {FONT_ROLES.map((role) => {
                    const chosen = values[role.key];
                    const entry = chosen ? font(chosen) : null;
                    const name = t.styles.fontRoles[role.key];
                    return (
                      <div key={role.key} className="okf-style-row">
                        <div className="okf-style-row__main">
                          <p className="okf-style-row__name">{name}</p>
                          <p className="okf-field__hint">{t.styles.fontRoleHints[role.key]}</p>
                          <p
                            className="okf-style-font__sample"
                            style={entry ? { fontFamily: entry.stack } : undefined}
                          >
                            {entry?.name ?? t.styles.asBase}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`${t.styles.chooseFont}: ${name}`}
                          onClick={() => setFontRole({ key: role.key, name })}
                          className="okf-button"
                        >
                          {t.styles.chooseFont}
                        </button>
                      </div>
                    );
                  })}
                  <Choice
                    name={t.styles.weight}
                    value={values.headingWeight ?? shipped.base.headingWeight}
                    options={WEIGHTS.map((w) => ({
                      value: w,
                      name: t.styles.weights[WEIGHT_NAMES[w]],
                    }))}
                    set={(w) => put("headingWeight", w)}
                  />
                  <Slider
                    name={t.styles.fontSize}
                    value={values.fontSize ?? LIMITS.fontSize.base}
                    unit="%"
                    limits={LIMITS.fontSize}
                    set={(v) => put("fontSize", v === LIMITS.fontSize.base ? undefined : v)}
                  />
                  <Slider
                    name={t.styles.lineHeight}
                    value={values.lineHeight ?? from.lineHeight}
                    unit=""
                    show={(v) => (v / 100).toFixed(2)}
                    limits={LIMITS.lineHeight}
                    set={(v) => put("lineHeight", v === from.lineHeight ? undefined : v)}
                  />
                </Group>
                <Group title={t.styles.form}>
                  <Slider
                    name={t.styles.radius}
                    value={values.radius ?? shipped.base.radius}
                    unit="px"
                    limits={LIMITS.radius}
                    set={(v) => put("radius", v)}
                  />
                  <Choice
                    name={t.styles.readingWidth}
                    value={values.readingWidth ?? "normal"}
                    options={READING_WIDTHS.map((w) => ({
                      value: w.value,
                      name: t.styles.widths[w.value],
                    }))}
                    set={(w) => put("readingWidth", w === "normal" ? undefined : w)}
                  />
                </Group>
              </>
            )}

            {tab === "badges" && (
              <>
                <Group title={t.styles.badges}>
                  <Choice
                    name={t.styles.badgeShape}
                    value={values.badgeShape ?? shapeBase}
                    options={BADGE_SHAPES.map((v) => ({
                      value: v,
                      name: t.styles.badgeShapes[v],
                    }))}
                    set={(v) => put("badgeShape", v === shapeBase ? undefined : v)}
                  />
                  <p className="okf-field__hint">{t.styles.badgeShapeHint}</p>
                  <Choice
                    name={t.styles.badgeFill}
                    value={values.badgeFill ?? fillBase}
                    options={BADGE_FILLS.map((v) => ({
                      value: v,
                      name: t.styles.badgeFills[v],
                    }))}
                    set={(v) => put("badgeFill", v === fillBase ? undefined : v)}
                  />
                  <Choice
                    name={t.styles.badgeCase}
                    value={values.badgeCase ?? caseBase}
                    options={BADGE_CASES.map((v) => ({
                      value: v,
                      name: t.styles.badgeCases[v],
                    }))}
                    set={(v) => put("badgeCase", v === caseBase ? undefined : v)}
                  />
                </Group>
                <Group title={t.styles.badgeColoursGroup}>
                  <p className="okf-field__hint">{t.styles.badgeColoursHint}</p>
                  {BADGE_COLOURS.map((c) => (
                    <ColourRow
                      key={c.key}
                      name={t.styles.badgeColours[c.key]}
                      value={colour(c.key)}
                      changed={values[c.key] !== undefined}
                      ground={colour("canvas")}
                      on={t.styles.contrast}
                      set={(v) => put(c.key, v)}
                      reset={() => put(c.key, undefined)}
                      locale={locale}
                      t={t}
                    />
                  ))}
                </Group>
                <Group title={t.styles.buttons}>
                  <Choice
                    name={t.styles.buttonShape}
                    value={values.buttonShape ?? buttonBase}
                    options={BUTTON_SHAPES.map((v) => ({
                      value: v,
                      name: t.styles.buttonShapes[v],
                    }))}
                    set={(v) => put("buttonShape", v === buttonBase ? undefined : v)}
                  />
                </Group>
              </>
            )}

            {tab === "hazards" && (
              <Group title={t.styles.hazards}>
                <Choice
                  name={t.styles.hazardForm}
                  value={values.hazardForm ?? formBase}
                  options={HAZARD_FORMS.map((f) => ({
                    value: f,
                    name: t.styles.hazardForms[f],
                  }))}
                  set={(f) => put("hazardForm", f === formBase ? undefined : f)}
                />
                <p className="okf-field__hint">{t.styles.hazardFormHint}</p>
                <Choice
                  name={t.styles.hazardsCollapsible}
                  value={values.hazardsCollapsible ?? collapsibleBase}
                  options={HAZARD_COLLAPSIBLE.map((c) => ({
                    value: c,
                    name: t.styles.hazardCollapsibles[c],
                  }))}
                  set={(c) => put("hazardsCollapsible", c === collapsibleBase ? undefined : c)}
                />
                <p className="okf-field__hint">{t.styles.hazardsCollapsibleHint}</p>
                <Choice
                  name={t.styles.noticeSign}
                  value={values.noticeSign ?? signBase}
                  options={NOTICE_SIGNS.map((s) => ({
                    value: s,
                    name: t.styles.noticeSigns[s],
                  }))}
                  set={(s) => put("noticeSign", s === signBase ? undefined : s)}
                />
                <p className="okf-field__hint">{t.styles.noticeSignHint}</p>
              </Group>
            )}
          </div>
        </div>

        <div className="okf-style-editor__aside">
          <p className="okf-style-group__title">{t.styles.preview}</p>
          <Preview t={t} />
          <div className="okf-style-buttons">
            {existing && (
              <button
                type="button"
                disabled={saving}
                onClick={overwrite}
                className="okf-button okf-button--primary"
              >
                {t.styles.publish}
              </button>
            )}
            <button
              type="button"
              onClick={() => setSaveOpen(true)}
              className={existing ? "okf-button" : "okf-button okf-button--primary"}
            >
              {t.styles.saveAs}
            </button>
            <button
              type="button"
              disabled={!changed && !existing}
              onClick={() => setValues(existing?.values ?? {})}
              className="okf-button"
            >
              {t.styles.discard}
            </button>
            <button type="button" onClick={close} className="okf-button">
              {t.styles.close}
            </button>
          </div>
          {failure && (
            <p role="alert" className="okf-state">
              {failure}
            </p>
          )}
        </div>
      </div>

      <FontDialog
        role={fontRole}
        chosen={fontRole ? values[fontRole.key] : undefined}
        choose={(key) => {
          if (fontRole) put(fontRole.key, key);
          setFontRole(null);
        }}
        close={() => setFontRole(null)}
        t={t}
      />
      <SaveDialog
        key={saveOpen ? "open" : "closed"}
        open={saveOpen}
        suggestion=""
        custom={custom}
        save={save}
        close={() => setSaveOpen(false)}
        t={t}
      />
    </div>
  );
}
