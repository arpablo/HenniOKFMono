"use client";

import { type MouseEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { PageHead, type PageHeadLabels } from "@okfmono/okf-react/page-head";
import { Heading } from "@okfmono/okf-react/heading";
import { Unfold } from "@okfmono/okf-react/unfold";
import { INSIDE, type ReaderEntry, flatEntries } from "../lib/reader-entries";

/**
 * The outline of a map with its concepts to open and close in place. Every
 * entry is a heading of its level, and the one of a concept holds the button
 * that opens its text below it. A text is fetched when it is first opened and
 * then kept. A link to an entry of the map, and the fragment of the address,
 * open the entry and go there. Which concepts are open is kept for the tab,
 * so that the way back from another page leads to the same state.
 */

export type MapReaderLabels = {
  expandAll: string;
  collapseAll: string;
  loading: string;
  failed: string;
  retry: string;
};

/** How many texts one request fetches when all are opened. */
const BATCH = 8;

/** The size of a heading by its level. */
const SIZES: Record<number, string> = {
  2: "text-2xl",
  3: "text-xl",
  4: "text-lg",
};

export function MapReader({
  entries,
  load,
  storageKey,
  unfolds,
  labels,
  head,
}: {
  entries: ReaderEntry[];
  /** Fetches the texts of entries by their IDs. */
  load: (ids: string[]) => Promise<Record<string, ReactNode>>;
  /** Where the open entries are kept in the browser. */
  storageKey: string;
  /** Whether a concept unfolds when it opens, or stands open at once. */
  unfolds: boolean;
  labels: MapReaderLabels;
  /** The head of the page; the button that opens all concepts joins its actions. */
  head: {
    title: string;
    labels: PageHeadLabels;
    above: ReactNode;
    about: ReactNode;
    actions: ReactNode;
  };
}) {
  const concepts = useMemo(() => flatEntries(entries).filter((e) => e.pageId), [entries]);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [texts, setTexts] = useState<Record<string, ReactNode>>({});
  /** Entries that open without unfolding: those kept from before and the aim of a link. */
  const [still, setStill] = useState<ReadonlySet<string>>(new Set());
  const [failed, setFailed] = useState<ReadonlySet<string>>(new Set());
  /** The request each text comes with, so that none is fetched twice. */
  const requests = useRef(new Map<string, Promise<void>>());

  const keep = (next: ReadonlySet<string>) => {
    setOpen(next);
    try {
      window.sessionStorage.setItem(storageKey, JSON.stringify([...next]));
    } catch {
      // Blocked storage: the state then lasts as long as the page.
    }
  };

  const fetchTexts = async (ids: string[]) => {
    const missing = ids.filter((id) => !requests.current.has(id));
    let before: Promise<void> = Promise.resolve();
    for (let i = 0; i < missing.length; i += BATCH) {
      const batch = missing.slice(i, i + BATCH);
      before = before.then(async () => {
        try {
          const got = await load(batch);
          setTexts((t) => ({ ...t, ...got }));
        } catch {
          for (const id of batch) requests.current.delete(id);
          setFailed((f) => new Set([...f, ...batch]));
        }
      });
      for (const id of batch) requests.current.set(id, before);
    }
    if (missing.length > 0) {
      setFailed((f) => new Set([...f].filter((id) => !missing.includes(id))));
    }
    await Promise.all(ids.map((id) => requests.current.get(id)));
  };

  const show = (ids: string[]) => {
    keep(new Set([...open, ...ids]));
    return fetchTexts(ids);
  };

  /** Opens the entry a fragment names and goes there; false when it names none. */
  const reveal = (fragment: string, from: ReadonlySet<string> = open): boolean => {
    const all = flatEntries(entries);
    const entry =
      all.find((e) => e.id === fragment) ??
      all
        .filter((e) => fragment.startsWith(e.id + INSIDE))
        .sort((a, b) => b.id.length - a.id.length)[0];
    if (!entry) return false;
    const go = () =>
      requestAnimationFrame(() => {
        const target = document.getElementById(fragment) ?? document.getElementById(entry.id);
        target?.scrollIntoView();
        // The heading, not its button: a browser may frame a button a script
        // focuses, and the next Tab leads to the button anyway.
        if (target?.id === entry.id) target.focus({ preventScroll: true });
      });
    if (!entry.pageId) {
      go();
      return true;
    }
    // Whoever jumps to a place needs it to stand still.
    if (!from.has(entry.id)) setStill((s) => new Set([...s, entry.id]));
    keep(new Set([...from, entry.id]));
    void fetchTexts([entry.id]).then(go);
    return true;
  };

  // The browser knows what was open and where the address points; the server does not.
  useEffect(() => {
    let kept: string[] = [];
    try {
      const stored: unknown = JSON.parse(window.sessionStorage.getItem(storageKey) ?? "[]");
      if (Array.isArray(stored)) {
        kept = concepts.map((e) => e.id).filter((id) => stored.includes(id));
      }
    } catch {
      // Nothing to take.
    }
    if (kept.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStill(new Set(kept));
      setOpen(new Set(kept));
    }
    void fetchTexts(kept);
    reveal(fragmentOf(window.location.hash), new Set(kept));
    // Only once, for the page as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const follow = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const href = (event.target as Element).closest("a")?.getAttribute("href");
    if (!href?.startsWith("#") || !reveal(fragmentOf(href))) return;
    event.preventDefault();
    window.history.pushState(null, "", href);
  };

  const allOpen = concepts.every((e) => open.has(e.id));

  const list = (items: ReaderEntry[]): ReactNode =>
    items.map((e) => {
      const isOpen = open.has(e.id);
      const size = SIZES[e.level] ?? "text-base";
      const heading = `scroll-mt-[calc(6rem+var(--okf-page-head-height,0px))] font-okf-display font-medium leading-snug text-okf-ink outline-none ${size}`;
      return (
        <div
          key={e.id}
          data-reader-entry={e.title}
          className={e.level === 2 ? "border-b border-okf-line py-3" : "mt-2 pl-3 sm:pl-5"}
        >
          {e.pageId ? (
            <Heading level={e.level} id={e.id} tabIndex={-1} className={heading}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={isOpen ? `${e.id}${INSIDE}text` : undefined}
                onClick={() => {
                  setStill((s) => new Set([...s].filter((id) => id !== e.id)));
                  if (!isOpen) void show([e.id]);
                  else keep(new Set([...open].filter((id) => id !== e.id)));
                }}
                className="flex w-full cursor-pointer items-baseline gap-3 py-1 text-left transition-colors hover:text-okf-accent"
              >
                <span
                  aria-hidden
                  className={`inline-block w-3 shrink-0 text-[0.7em] leading-none text-okf-muted transition-transform motion-reduce:transition-none ${isOpen ? "rotate-90" : ""}`}
                >
                  ▶
                </span>
                <span className="min-w-0 [overflow-wrap:anywhere]">{e.title}</span>
              </button>
            </Heading>
          ) : (
            <Heading level={e.level} id={e.id} tabIndex={-1} className={`${heading} py-1`}>
              {e.title}
            </Heading>
          )}
          {e.id in texts ? (
            <Unfold
              open={isOpen}
              still={!unfolds || still.has(e.id)}
              id={`${e.id}${INSIDE}text`}
              className="pt-2 pb-6 sm:pl-6"
            >
              {texts[e.id]}
            </Unfold>
          ) : (
            isOpen && (
              <div id={`${e.id}${INSIDE}text`} className="pt-2 pb-6 sm:pl-6">
                {failed.has(e.id) ? (
                  <p role="alert">
                    {labels.failed}{" "}
                    <button
                      type="button"
                      className="okf-link cursor-pointer"
                      onClick={() => void fetchTexts([e.id])}
                    >
                      {labels.retry}
                    </button>
                  </p>
                ) : (
                  <p role="status" className="text-okf-muted">
                    {labels.loading}
                  </p>
                )}
              </div>
            )
          )}
          {list(e.children)}
        </div>
      );
    });

  return (
    <div onClickCapture={follow}>
      <PageHead title={head.title} labels={head.labels} above={head.above}>
        {head.about}
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-okf-muted">
          {head.actions}
          {concepts.length > 0 && (
            <button
              type="button"
              className="okf-page-panel-button ml-auto cursor-pointer"
              onClick={() => {
                setStill(new Set());
                if (allOpen) keep(new Set());
                else void show(concepts.map((e) => e.id));
              }}
            >
              {allOpen ? labels.collapseAll : labels.expandAll}
            </button>
          )}
        </div>
      </PageHead>
      <div className="border-t border-okf-line">{list(entries)}</div>
    </div>
  );
}

/** The fragment of an address as the ID it names. */
function fragmentOf(hash: string): string {
  try {
    return decodeURIComponent(hash.replace(/^#/, ""));
  } catch {
    return "";
  }
}
