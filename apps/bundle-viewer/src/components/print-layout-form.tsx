"use client";

import { type ReactNode, useState } from "react";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import {
  LEADING_IDS,
  LIMITS,
  MARGIN_IDS,
  PAPER_IDS,
  PARTS,
  type PrintLayout,
  SIDES,
  type Sheet,
  paperName,
  paperSize,
  readPrintLayout,
  sheet,
} from "../lib/print-layout";

type FormTexts = Texts["print"] & Texts["printSettings"];

const FIELD =
  "min-w-0 rounded-okf border border-okf-faint bg-okf-canvas px-3 py-2 font-normal text-okf-ink";

/**
 * The fields of the layout of a PDF with a drawing of two pages, which follows
 * every change before it is saved. The names are those of an address of the
 * print view, so `readPrintLayout` reads both.
 */
export function PrintLayoutForm({
  layout: given,
  resettable,
  action,
  locale,
  t,
}: {
  layout: PrintLayout;
  /** Whether a layout of the admin is saved that can be taken back. */
  resettable: boolean;
  action: (data: FormData) => Promise<void>;
  locale: string;
  t: FormTexts;
}) {
  const [layout, setLayout] = useState(given);
  const now = sheet(layout);
  const usualSize = paperSize(layout.paper).toLocaleString(locale);
  const follow = (form: HTMLFormElement) => {
    const values = [...new FormData(form)].map(([name, value]) => [name, String(value)]);
    // Own margins begin with those that were there.
    const base = layout.margins === "own" ? layout : { ...layout, own: now };
    setLayout(readPrintLayout(new URLSearchParams(values), base));
  };
  return (
    <form
      action={action}
      onChange={(event) => follow(event.currentTarget)}
      className="mt-6 rounded-okf border border-okf-line bg-okf-canvas px-5 py-4"
    >
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="grid content-start gap-4">
          <Row label={t.paper}>
            <select name="paper" defaultValue={given.paper} className={FIELD}>
              {PAPER_IDS.map((id) => (
                <option key={id} value={id}>
                  {paperName(id)}
                </option>
              ))}
            </select>
          </Row>
          <Check name="facing" label={t.facing} hint={t.facingHint} on={given.facing} />
          <Row label={t.margins}>
            <select name="margins" defaultValue={given.margins} className={FIELD}>
              {MARGIN_IDS.map((id) => (
                <option key={id} value={id}>
                  {t.marginNames[id]}
                </option>
              ))}
            </select>
          </Row>
          {layout.margins === "own" && (
            <fieldset className="grid grid-cols-2 gap-3">
              <legend className="mb-2 text-sm text-okf-muted">{t.sides} (mm)</legend>
              {SIDES.map((side) => (
                <Row key={side} label={(layout.facing ? t.facingSides : t.singleSides)[side]}>
                  <input
                    type="number"
                    name={side}
                    step="any"
                    min={LIMITS.margin.min}
                    max={LIMITS.margin.max}
                    defaultValue={now[side]}
                    className={FIELD}
                  />
                </Row>
              ))}
            </fieldset>
          )}
          <div>
            <Row label={`${t.size} (pt)`}>
              <input
                type="number"
                name="size"
                step="any"
                min={LIMITS.size.min}
                max={LIMITS.size.max}
                defaultValue={given.size ?? ""}
                placeholder={usualSize}
                aria-describedby="print-size-hint"
                className={FIELD}
              />
            </Row>
            <p id="print-size-hint" className="mt-1 text-sm text-okf-muted">
              {format(t.sizeHint, { n: usualSize })}
            </p>
          </div>
          <Row label={t.leading}>
            <select name="leading" defaultValue={given.leading} className={FIELD}>
              {LEADING_IDS.map((id) => (
                <option key={id} value={id}>
                  {t.leadingNames[id]}
                </option>
              ))}
            </select>
          </Row>
          <fieldset className="grid gap-2">
            <legend className="mb-2 font-medium text-okf-ink">{t.parts}</legend>
            {PARTS.map((part) => (
              <Check key={part} name={part} label={t.partNames[part]} on={given[part]} />
            ))}
          </fieldset>
          <Check name="breaks" label={t.breaks} on={given.breaks} />
        </div>
        <Sketch layout={layout} page={now} label={t.sketch} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" className="okf-button okf-button--primary">
          {t.save}
        </button>
        {resettable && (
          <button type="submit" name="reset" value="1" className="okf-button">
            {t.reset}
          </button>
        )}
      </div>
    </form>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="grid gap-1 font-medium text-okf-ink">
      {label}
      {children}
    </label>
  );
}

/** A checkbox. Without a tick a form says nothing, so a `0` stands before it. */
function Check({
  name,
  label,
  hint,
  on,
}: {
  name: string;
  label: string;
  hint?: string;
  on: boolean;
}) {
  return (
    <label className="flex items-start gap-2 text-okf-text">
      <input type="hidden" name={name} value="0" />
      <input type="checkbox" name={name} value="1" defaultChecked={on} className="mt-1" />
      <span className="min-w-0">
        {label}
        {hint && <span className="block text-sm text-okf-muted">{hint}</span>}
      </span>
    </label>
  );
}

/** A left and a right page in millimetres, with the lines of the text at their true distance. */
function Sketch({
  layout,
  page: p,
  label,
}: {
  layout: PrintLayout;
  page: Sheet;
  label: string;
}) {
  const line = p.type * 0.3528 * p.leading;
  const count = Math.max(0, Math.floor((p.height - p.top - p.bottom) / line));
  return (
    <figure className="min-w-0 self-start md:sticky md:top-32">
      <svg
        role="img"
        aria-label={label}
        viewBox={`-1 -1 ${p.width * 2 + 2} ${p.height + 2}`}
        className="w-full bg-okf-surface text-okf-muted"
      >
        {[0, 1].map((n) => {
          const left = n === 0 && layout.facing ? p.outer : p.inner;
          const width = p.width - p.inner - p.outer;
          const x = n * p.width;
          const outside = n === 0 ? left : left + width;
          return (
            <g key={n} transform={`translate(${x} 0)`}>
              <rect
                width={p.width}
                height={p.height}
                fill="white"
                stroke="currentColor"
                strokeWidth={0.8}
              />
              {layout.head && (
                <rect
                  x={left}
                  y={p.top - Math.min(6, p.top * 0.25)}
                  width={width}
                  height={0.8}
                  fill="currentColor"
                />
              )}
              {Array.from({ length: count }, (_, i) => (
                <rect
                  key={i}
                  x={left}
                  y={p.top + i * line + line * 0.3}
                  width={i % 7 === 6 ? width * 0.6 : width}
                  height={line * 0.35}
                  fill="currentColor"
                  opacity={0.45}
                />
              ))}
              {layout.number && (
                <circle
                  cx={layout.facing ? outside + (n === 0 ? 2 : -2) : left + width / 2}
                  cy={p.height - p.bottom + Math.min(6.5, p.bottom * 0.3) + 1.5}
                  r={2}
                  fill="currentColor"
                />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-sm text-okf-muted">{label}</figcaption>
    </figure>
  );
}
