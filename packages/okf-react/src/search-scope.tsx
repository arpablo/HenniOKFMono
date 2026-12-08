"use client";

import { useEffect, useId, useRef, useState } from "react";
import { format } from "./i18n";
import { CloseIcon } from "./icons";
import type { OkfLabels } from "./labels-en";

/**
 * Where a search looks: any number of folders (each with its subfolders)
 * and bundles; none chosen means every bundle. The chosen ones stand as
 * chips with a cross; "Choose" opens a list of the folders, indented by
 * level, and of the bundles, each with a box, the bundles with the number
 * of their hits when `counts` names them.
 *
 * With `inputs` the choice also stands as hidden fields `folder` and
 * `bundle` of the surrounding form, which is sent again on every change.
 */

export type ScopeFolder = { id: string; name: string; parent: string | null };
export type ScopeBundle = { slug: string; title: string };
export type ScopeOptions = { folders: ScopeFolder[]; bundles: ScopeBundle[] };
export type ScopeChoice = { folders: string[]; bundles: string[] };

export const NO_SCOPE: ScopeChoice = { folders: [], bundles: [] };

/** The query of a choice, `folder=a&bundle=b`, without a leading `&`. */
export function scopeQuery(choice: ScopeChoice): string {
  const q = new URLSearchParams();
  for (const f of choice.folders) q.append("folder", f);
  for (const b of choice.bundles) q.append("bundle", b);
  return q.toString();
}

/** The folders in the order of the tree, each with its level from 0. */
function ordered(folders: ScopeFolder[], collator: Intl.Collator) {
  const out: Array<ScopeFolder & { level: number }> = [];
  const ids = new Set(folders.map((f) => f.id));
  const walk = (parent: string | null, level: number) => {
    const children = folders
      .filter((f) =>
        parent === null ? f.parent === null || !ids.has(f.parent) : f.parent === parent,
      )
      .sort((a, b) => collator.compare(a.name, b.name));
    for (const f of children) {
      out.push({ ...f, level });
      walk(f.id, level + 1);
    }
  };
  walk(null, 0);
  return out;
}

export function ScopePicker({
  options,
  value,
  onChange,
  counts,
  inputs = false,
  locale = "en",
  t,
}: {
  options: ScopeOptions;
  value: ScopeChoice;
  /** Called with every new choice. */
  onChange?: (choice: ScopeChoice) => void;
  /** The hits per bundle slug, shown beside the bundle. */
  counts?: Record<string, number>;
  /** Hidden fields `folder` and `bundle`; a change sends the form. */
  inputs?: boolean;
  locale?: string;
  t: Pick<OkfLabels, "search">;
}) {
  const s = t.search.scope;
  const id = useId();
  const [choice, setChoice] = useState<ScopeChoice>(value);
  const [open, setOpen] = useState(false);
  // A change waiting to be sent with the form.
  const pending = useRef(false);
  const frame = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const collator = new Intl.Collator(locale);
  const folders = ordered(options.folders, collator);
  const bundles = [...options.bundles].sort((a, b) => collator.compare(a.title, b.title));
  const folderName = new Map(options.folders.map((f) => [f.id, f.name]));
  const bundleTitle = new Map(options.bundles.map((b) => [b.slug, b.title]));

  const set = (next: ScopeChoice) => {
    setChoice(next);
    pending.current = true;
    onChange?.(next);
  };
  const toggle = (kind: keyof ScopeChoice, key: string) =>
    set({
      ...choice,
      [kind]: choice[kind].includes(key)
        ? choice[kind].filter((k) => k !== key)
        : [...choice[kind], key],
    });

  // The form is sent once the hidden fields show the new choice; while the
  // list is open, only when it closes.
  useEffect(() => {
    if (!inputs || !pending.current || open) return;
    pending.current = false;
    frame.current?.closest("form")?.requestSubmit();
  }, [inputs, open, choice]);

  // A click outside closes the list.
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => {
      if (!frame.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", click);
    return () => document.removeEventListener("mousedown", click);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const none = choice.folders.length === 0 && choice.bundles.length === 0;
  const chip = (kind: keyof ScopeChoice, key: string, name: string, mark: string) => (
    <span key={`${kind}:${key}`} className="okf-scope__chip" data-scope={kind}>
      <span className="okf-scope__mark">{mark}</span>
      {name}
      <button
        type="button"
        onClick={() => toggle(kind, key)}
        aria-label={format(s.remove, { name })}
        title={format(s.remove, { name })}
        className="okf-scope__remove"
      >
        <CloseIcon />
      </button>
    </span>
  );

  return (
    <div
      ref={frame}
      role="group"
      aria-labelledby={`${id}-label`}
      className="okf-scope"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
      }}
    >
      <span className="okf-scope__label" id={`${id}-label`}>
        {s.label}
      </span>
      {none && <span className="okf-scope__all">{s.all}</span>}
      {choice.folders.map((f) => chip("folders", f, folderName.get(f) ?? f, s.folder))}
      {choice.bundles.map((b) => chip("bundles", b, bundleTitle.get(b) ?? b, s.bundle))}
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        className="okf-scope__choose"
      >
        {s.choose}
      </button>
      {inputs && (
        <>
          {choice.folders.map((f) => (
            <input key={`f:${f}`} type="hidden" name="folder" value={f} />
          ))}
          {choice.bundles.map((b) => (
            <input key={`b:${b}`} type="hidden" name="bundle" value={b} />
          ))}
        </>
      )}
      {open && (
        <div id={`${id}-panel`} className="okf-scope__panel">
          {folders.length > 0 && (
            <fieldset className="okf-scope__group">
              <legend>{s.folders}</legend>
              {folders.map((f) => (
                <label
                  key={f.id}
                  className="okf-scope__option"
                  style={{ paddingInlineStart: `${f.level * 1.25}rem` }}
                >
                  <input
                    type="checkbox"
                    checked={choice.folders.includes(f.id)}
                    onChange={() => toggle("folders", f.id)}
                  />
                  {f.name}
                </label>
              ))}
            </fieldset>
          )}
          <fieldset className="okf-scope__group">
            <legend>{s.bundles}</legend>
            {bundles.map((b) => (
              <label key={b.slug} className="okf-scope__option">
                <input
                  type="checkbox"
                  checked={choice.bundles.includes(b.slug)}
                  onChange={() => toggle("bundles", b.slug)}
                />
                {b.title}
                {counts && counts[b.slug] !== undefined && (
                  <span className="okf-chip__count">{counts[b.slug]}</span>
                )}
              </label>
            ))}
          </fieldset>
          <div className="okf-scope__actions">
            <button
              type="button"
              onClick={() => set({ folders: [], bundles: [] })}
              disabled={none}
              className="okf-scope__reset"
            >
              {s.reset}
            </button>
            <button type="button" onClick={close} className="okf-scope__done">
              {s.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
