"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import type { OkfLabels } from "./labels-en";

/**
 * The search field of a header with suggestions while typing: up to eight
 * titles from `suggest` (`?q=` is added), slightly delayed; a later input
 * drops the earlier one. A combobox: the arrow keys choose, Enter opens the
 * chosen suggestion or else sends the form to `action`, Escape closes the
 * list, a click outside too. Without JavaScript it is a plain form that
 * sends `q` to `action`.
 */

export type SearchSuggestion = { title: string; href: string; context: string };

export function SearchField({
  action,
  suggest,
  placeholder,
  label,
  t,
}: {
  /** The search page, as `/search`. */
  action: string;
  /** The address of the suggestions, answering `{ suggestions: SearchSuggestion[] }`. */
  suggest: string;
  placeholder: string;
  /** The accessible name of the field. */
  label: string;
  t: Pick<OkfLabels, "search">;
}) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [list, setList] = useState<SearchSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState(-1);
  const frame = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (!term) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const separator = suggest.includes("?") ? "&" : "?";
        const answer = await fetch(`${suggest}${separator}q=${encodeURIComponent(term)}`, {
          signal: abort.signal,
        });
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
  }, [q, suggest]);

  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => {
      if (!frame.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", click);
    return () => document.removeEventListener("mousedown", click);
  }, [open]);

  const visible = open && q.trim() ? list : [];

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const key = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && visible.length) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown" && list.length && q.trim()) {
      e.preventDefault();
      setOpen(true);
      setChosen((c) => (c + 1) % list.length);
    } else if (e.key === "ArrowUp" && visible.length) {
      e.preventDefault();
      setChosen((c) => (c <= 0 ? visible.length - 1 : c - 1));
    } else if (e.key === "Enter" && chosen >= 0 && visible[chosen]) {
      e.preventDefault();
      go(visible[chosen].href);
    }
  };

  return (
    <form ref={frame} action={action} role="search" className="okf-search-field">
      <input
        type="search"
        name="q"
        value={q}
        maxLength={200}
        onChange={(e) => {
          // The choice belongs to the old list; a new input drops it.
          setQ(e.target.value);
          setChosen(-1);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={key}
        placeholder={placeholder}
        role="combobox"
        aria-label={label}
        aria-expanded={visible.length > 0}
        aria-controls={`${id}-list`}
        aria-activedescendant={chosen >= 0 && visible.length ? `${id}-${chosen}` : undefined}
        aria-autocomplete="list"
        aria-describedby={`${id}-hint`}
        className="okf-search-field__input"
      />
      <span id={`${id}-hint`} className="sr-only">
        {t.search.fieldHint}
      </span>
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
    </form>
  );
}
