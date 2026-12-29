"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-okf-accent";

/** The button "?" that shows and hides an explanation. */
function HelpButton({
  label,
  open,
  controls,
  onClick,
}: {
  label: string;
  open: boolean;
  controls: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-controls={controls}
      title={label}
      onClick={onClick}
      className={`relative z-10 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border text-xs font-semibold hover:border-okf-accent hover:text-okf-accent ${FOCUS} ${open ? "border-okf-accent text-okf-accent" : "border-okf-line text-okf-muted"}`}
    >
      ?
    </button>
  );
}

/** The switch of a form. While the action runs it already shows the new state. */
function Toggle({ on, labelledBy }: { on: boolean; labelledBy: string }) {
  const { pending } = useFormStatus();
  const shown = pending ? !on : on;
  return (
    <button
      type="submit"
      role="switch"
      aria-checked={shown}
      aria-labelledby={labelledBy}
      aria-busy={pending}
      // Not `disabled`, which would take the focus away.
      onClick={(event) => pending && event.preventDefault()}
      className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full border px-0.5 transition-colors ${FOCUS} ${pending ? "cursor-progress opacity-60" : "cursor-pointer"} ${shown ? "border-okf-accent bg-okf-accent" : "border-okf-muted bg-okf-canvas"}`}
    >
      <span
        aria-hidden
        className={`size-4 rounded-full transition-transform ${shown ? "translate-x-5 bg-okf-canvas" : "bg-okf-muted"}`}
      />
    </button>
  );
}

/**
 * A section of settings that folds: its title, how many switches are on, an
 * explanation behind "?", and the rows. It starts open.
 */
export function SwitchSection({
  id,
  title,
  count,
  help,
  helpLabel,
  children,
}: {
  id: string;
  title: string;
  /** Left out where the rows are no switches. */
  count?: string;
  help: string;
  helpLabel: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const [explained, setExplained] = useState(false);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mt-6 scroll-mt-32 rounded-okf border border-okf-line bg-okf-canvas"
    >
      <div className="relative flex items-center gap-3 px-4 py-3">
        <h2 className="text-lg font-medium text-okf-ink">
          {/* The whole head folds the section, except the button "?". */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-body`}
            onClick={() => setOpen(!open)}
            className={`flex cursor-pointer items-center gap-2 after:absolute after:inset-0 hover:text-okf-accent ${FOCUS}`}
          >
            <span
              aria-hidden
              className={`text-xs text-okf-muted transition-transform ${open ? "rotate-90" : ""}`}
            >
              ▶
            </span>
            <span id={`${id}-title`}>{title}</span>
          </button>
        </h2>
        <HelpButton
          label={helpLabel}
          open={explained}
          controls={`${id}-help`}
          onClick={() => setExplained(!explained)}
        />
        {count && <span className="ml-auto text-sm text-okf-muted">{count}</span>}
      </div>
      <p
        id={`${id}-help`}
        hidden={!explained}
        className="px-4 pb-3 text-sm leading-relaxed text-okf-text"
      >
        {help}
      </p>
      <ul
        id={`${id}-body`}
        hidden={!open}
        className="divide-y divide-okf-line border-t border-okf-line"
      >
        {children}
      </ul>
    </section>
  );
}

/** One switch in a row: its name, an explanation behind "?", and the toggle. */
export function SwitchRow({
  name,
  on,
  help,
  helpLabel,
  reads,
  link,
  action,
  fields,
  ...data
}: {
  name: string;
  on: boolean;
  help: string;
  helpLabel: string;
  /** What an extension reads: a word before it, and the types and keys. */
  reads?: { label: string; names: string[] };
  /** A page that belongs to this switch: below the explanation, or `beside` the name, always in view. */
  link?: { href: string; label: string; beside?: boolean };
  action: (data: FormData) => Promise<void>;
  /** The hidden fields of the form. */
  fields: Record<string, string>;
  "data-guest-option"?: string;
  "data-extension"?: string;
}) {
  const id = useId();
  const [explained, setExplained] = useState(false);
  return (
    <li {...data} data-on={on ? "1" : "0"} className="px-4 py-2.5">
      <div className="flex items-center gap-3">
        <h3 id={`${id}-name`} className="min-w-0 wrap-anywhere text-okf-ink">
          {name}
        </h3>
        <HelpButton
          label={helpLabel}
          open={explained}
          controls={`${id}-help`}
          onClick={() => setExplained(!explained)}
        />
        {link?.beside && <RowLink {...link} />}
        <form action={action} className="ml-auto flex">
          {Object.entries(fields).map(([key, value]) => (
            <input key={key} type="hidden" name={key} value={value} />
          ))}
          <Toggle on={on} labelledBy={`${id}-name`} />
        </form>
      </div>
      <div
        id={`${id}-help`}
        hidden={!explained}
        className="mt-2 text-sm leading-relaxed text-okf-text"
      >
        <p>{help}</p>
        {reads && reads.names.length > 0 && (
          <p className="mt-1 text-okf-muted">
            {reads.label}{" "}
            {reads.names.map((r, i) => (
              <span key={r}>
                {i > 0 && ", "}
                <code>{r}</code>
              </span>
            ))}
          </p>
        )}
        {link && !link.beside && (
          <p className="mt-1">
            <RowLink {...link} />
          </p>
        )}
      </div>
    </li>
  );
}

function RowLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-okf-accent underline underline-offset-4 hover:text-okf-accent-hover"
    >
      {label}
    </Link>
  );
}

/** The button of a form with a number. */
function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-busy={pending}
      onClick={(event) => pending && event.preventDefault()}
      className="okf-button"
    >
      {label}
    </button>
  );
}

/** One number in a row: its name, an explanation behind "?", the field with its unit, and the button. */
export function NumberRow({
  name,
  value,
  max,
  unit,
  field,
  help,
  helpLabel,
  save,
  action,
}: {
  name: string;
  value: number;
  max: number;
  unit: string;
  /** The name of the field in the form. */
  field: string;
  /** The explanation, a paragraph each. */
  help: string[];
  helpLabel: string;
  save: string;
  action: (data: FormData) => Promise<void>;
}) {
  const id = useId();
  const [explained, setExplained] = useState(false);
  return (
    <li data-setting={field} data-value={value} className="px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 id={`${id}-name`} className="min-w-0 wrap-anywhere text-okf-ink">
          {name}
        </h3>
        <HelpButton
          label={helpLabel}
          open={explained}
          controls={`${id}-help`}
          onClick={() => setExplained(!explained)}
        />
        <form action={action} className="ml-auto flex items-center gap-2">
          <input
            // A new value from the server replaces what stands in the field.
            key={value}
            type="number"
            name={field}
            defaultValue={value}
            min={0}
            max={max}
            step={1}
            required
            aria-labelledby={`${id}-name ${id}-unit`}
            className="okf-input max-w-24"
          />
          <span id={`${id}-unit`} className="text-sm text-okf-muted">
            {unit}
          </span>
          <SaveButton label={save} />
        </form>
      </div>
      <div
        id={`${id}-help`}
        hidden={!explained}
        className="mt-2 space-y-2 text-sm leading-relaxed text-okf-text"
      >
        {help.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </li>
  );
}
