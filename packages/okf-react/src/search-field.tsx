"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { OkfLabels } from "./labels-en";
import { type ScopeChoice, type ScopeOptions, ScopePicker, scopeQuery } from "./search-scope";

/**
 * The search of a header: the magnifier opens a panel below the header with
 * a field that suggests up to eight titles from `suggest` while typing
 * (`?q=` is added), slightly delayed; a later input drops the earlier one.
 * A combobox: the arrow keys choose, Enter opens the chosen suggestion or
 * else the search page `action`, Escape closes the panel and gives the focus
 * back to the magnifier, a click outside closes it too.
 *
 * With `scope` the panel offers the choice of folders and bundles
 * (`ScopePicker`), starting from `scope.initial`, such as the bundle that
 * is open; the query then carries `folder` and `bundle`, for the
 * suggestions and the search page alike.
 */

export type SearchSuggestion = { title: string; href: string; context: string };

export type SearchScope = {
  options: ScopeOptions;
  /** The choice the panel opens with. */
  initial: ScopeChoice;
  locale?: string;
};

export function Magnifier() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export function SearchField({
  action,
  suggest,
  title,
  label,
  placeholder,
  scope = null,
  t,
}: {
  /** The search page, as `/search`. */
  action: string;
  /** The address of the suggestions, answering `{ suggestions: SearchSuggestion[] }`. */
  suggest: string;
  /** The name of the magnifier, such as "Search". */
  title: string;
  /** The accessible name of the field. */
  label: string;
  placeholder: string;
  scope?: SearchScope | null;
  t: Pick<OkfLabels, "search">;
}) {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [list, setList] = useState<SearchSuggestion[]>([]);
  const [chosen, setChosen] = useState(-1);
  const [choice, setChoice] = useState<ScopeChoice | null>(scope?.initial ?? null);
  const query = choice ? scopeQuery(choice) : "";
  const extra = query ? `&${query}` : "";
  const button = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "k" ||
        document.querySelector('dialog[open], [aria-modal="true"]') ||
        !button.current?.getClientRects().length
      )
        return;
      event.preventDefault();
      if (!open) {
        const active = document.activeElement;
        previous.current =
          active instanceof HTMLElement && active !== document.body ? active : null;
        setOpen(true);
      } else field.current?.focus();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [open]);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);

  useEffect(() => {
    const term = q.trim();
    if (!term) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const separator = suggest.includes("?") ? "&" : "?";
        const answer = await fetch(
          `${suggest}${separator}q=${encodeURIComponent(term)}${extra}`,
          { signal: abort.signal },
        );
        const data = answer.ok ? await answer.json() : { suggestions: [] };
        setList(Array.isArray(data.suggestions) ? data.suggestions : []);
        setChosen(-1);
      } catch {
        // aborted or not reachable: no suggestions
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [q, suggest, extra]);

  // A click outside closes.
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
    (previous.current?.isConnected ? previous.current : button.current)?.focus();
  };
  const visible = q.trim() ? list : [];

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const key = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown" && visible.length) {
      e.preventDefault();
      setChosen((c) => (c + 1) % visible.length);
    } else if (e.key === "ArrowUp" && visible.length) {
      e.preventDefault();
      setChosen((c) => (c <= 0 ? visible.length - 1 : c - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = chosen >= 0 ? visible[chosen]?.href : null;
      go(target ?? `${action}?q=${encodeURIComponent(q.trim())}${extra}`);
    }
  };

  return (
    <div ref={frame} className="okf-search-field">
      <button
        ref={button}
        type="button"
        onClick={() => {
          previous.current = null;
          setOpen((o) => !o);
        }}
        aria-label={title}
        aria-expanded={open}
        aria-keyshortcuts="Control+k Meta+k"
        title={title + " (Ctrl+K / ⌘K)"}
        className="okf-search-field__button"
      >
        <Magnifier />
      </button>
      {open && (
        <div className="okf-search-field__drop">
          <div role="search" className="okf-search-field__form">
            <input
              ref={field}
              type="search"
              value={q}
              maxLength={200}
              onChange={(e) => {
                // The choice belongs to the old list; a new input drops it.
                setQ(e.target.value);
                setChosen(-1);
              }}
              onKeyDown={key}
              placeholder={placeholder}
              role="combobox"
              aria-label={label}
              aria-expanded={visible.length > 0}
              aria-controls={`${id}-list`}
              aria-activedescendant={
                chosen >= 0 && visible.length ? `${id}-${chosen}` : undefined
              }
              aria-autocomplete="list"
              aria-describedby={`${id}-hint`}
              className="okf-search-field__input"
            />
            <ul
              id={`${id}-list`}
              role="listbox"
              aria-label={t.search.suggestions}
              hidden={visible.length === 0}
              className="okf-search-field__list"
            >
              {visible.map((s, i) => (
                // An option holds no link: axe forbids interactive content inside it.
                // The field keeps the focus; a click opens the page.
                <li
                  key={s.href}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={chosen === i}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(s.href)}
                  className="okf-search-field__option"
                >
                  <span className="okf-search-field__title">{s.title}</span>
                  <span className="okf-search-field__context">{s.context}</span>
                </li>
              ))}
            </ul>
            {scope && choice && (
              <ScopePicker
                options={scope.options}
                value={choice}
                onChange={(next) => {
                  setChoice(next);
                  setList([]);
                }}
                locale={scope.locale}
                t={t}
              />
            )}
            <p id={`${id}-hint`} className="okf-search-field__hint">
              {t.search.fieldHint}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
