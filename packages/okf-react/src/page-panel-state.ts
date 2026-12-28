"use client";

import { useSyncExternalStore } from "react";

/**
 * The state of the panel of a page (`page-panel.tsx`): whether it is open,
 * which view it shows, and whether it is pinned as a column. What a reader
 * has on show is kept from page to page: the view, the parts he unfolded
 * (`usePagePanelFold`), the place he scrolled to, and on a wide enough
 * screen the open panel itself (`enterPagePanel`). Open holds for one
 * address, so a page reached by another way than from a page with the open
 * panel starts without it. Pinned stands in `localStorage`, so that the
 * browser remembers it, the rest lasts until the next load.
 *
 * A thread of comments can stand in the panel for a while (`openThread`):
 * it takes the place of the views, which come back as they were when it
 * closes, and the panel closes again where it was not open before.
 */

export type PagePanelView = "details" | "graph" | "technical";

export type PagePanelState = {
  /** The address the panel was opened at, or null. */
  openAt: string | null;
  view: PagePanelView;
  pinned: boolean;
  /** The thread shown in the panel: its place on the page and its address, or null. */
  thread: { place: string; at: string; wasOpen: boolean } | null;
  /** The parts of the panel the reader folded or unfolded, by name. */
  folds: Readonly<Record<string, boolean>>;
};

const KEY = "okf:page-panel-pinned";
const EVENT = "okf:page-panel";
const INITIAL: PagePanelState = {
  openAt: null,
  view: "details",
  pinned: false,
  thread: null,
  folds: {},
};

let state: PagePanelState = INITIAL;
let loaded = false;
/** The address of the page the panel stands on, as the panel gives it. */
let here = "";

/** The page whose panel is mounted, or null on a page without one. */
let mounted: string | null = null;

/**
 * Called by the panel with the address of its page, before it is painted.
 * With `keepOpen`, a panel that was open on the page before is open here
 * too. A thread belongs to its page and is not taken along. Returns what to
 * call when the panel goes.
 */
export function enterPagePanel(at: string, keepOpen: boolean): () => void {
  const from = mounted;
  here = at;
  mounted = at;
  const s = read();
  if (keepOpen && from !== null && from !== at && s.openAt === from) {
    if (!s.thread || s.thread.wasOpen) change({ openAt: at, thread: null });
  }
  return () => {
    // The panel of the next page comes in the same step, or there is none.
    queueMicrotask(() => {
      if (mounted === at && !document.querySelector(PAGE_PANEL_SELECTOR)) mounted = null;
    });
  };
}

function subscribe(notify: () => void): () => void {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}

function read(): PagePanelState {
  if (!loaded) {
    loaded = true;
    try {
      if (localStorage.getItem(KEY) === "1") state = { ...state, pinned: true };
    } catch {
      // Without storage the panel is not pinned at first.
    }
  }
  return state;
}

function change(next: Partial<PagePanelState>): void {
  state = { ...read(), ...next };
  window.dispatchEvent(new Event(EVENT));
}

export function usePagePanel(): PagePanelState {
  return useSyncExternalStore(subscribe, read, () => INITIAL);
}

/** Opens the panel on the current page, in the view chosen last or in `view`. */
export function openPagePanel(view?: PagePanelView): void {
  change(view ? { openAt: here, view } : { openAt: here });
}

export function closePagePanel(): void {
  change({ openAt: null, thread: null });
}

/** Shows the thread of a place (an element ID, or "" for the page as a whole) in the panel. */
export function openThread(place: string): void {
  const s = read();
  const wasOpen = s.thread?.at === here ? s.thread.wasOpen : s.openAt === here;
  change({ openAt: here, thread: { place, at: here, wasOpen } });
}

/** Closes the thread: the views come back, or the panel closes where it was closed before. */
export function closeThread(): void {
  const s = read();
  change(s.thread && !s.thread.wasOpen ? { thread: null, openAt: null } : { thread: null });
}

/** The thread shown on the page at `at`, or null. */
export function threadAt(s: PagePanelState, at: string): string | null {
  return s.thread && s.thread.at === at ? s.thread.place : null;
}

/** The address of the page the panel stands on. */
export function pagePanelPlace(): string {
  return here;
}

export function showPagePanelView(view: PagePanelView): void {
  change({ view, thread: null });
}

/** Whether a part of the panel is unfolded, on this page as on the one before. */
export function usePagePanelFold(name: string): boolean {
  return usePagePanel().folds[name] ?? false;
}

export function setPagePanelFold(name: string, open: boolean): void {
  const { folds } = read();
  if ((folds[name] ?? false) !== open) change({ folds: { ...folds, [name]: open } });
}

/**
 * Where the reader scrolled the details to: the part at the upper edge and
 * how far it is scrolled past, since the parts above it differ in length from
 * page to page. `placed` is where `restorePagePanelScroll` put the panel, which
 * on a short page is less far than the place to keep.
 */
type Position = { part: string | null; past: number; top: number };
const positions = new Map<string, Position>();
const placed = new WeakMap<HTMLElement, number>();

/** The parts of the details with their names, such as `okf-provenance`. */
function partsOf(details: Element): { name: string | null; el: Element }[] {
  return [...details.children].map((el) => ({
    name: [...el.classList].find((c) => c.startsWith("okf-") && c !== "okf-panel") ?? null,
    el,
  }));
}

// The sticky heading and tab strip cover the top of the scroll area.
function contentEdge(panel: HTMLElement) {
  return (
    panel.querySelector('[role="tablist"]')?.getBoundingClientRect().bottom ??
    panel.getBoundingClientRect().top
  );
}

export function keepPagePanelScroll(panel: HTMLElement, details: Element): void {
  if (panel.scrollTop === placed.get(panel)) return;
  placed.delete(panel);
  if (panel.scrollTop === 0) {
    positions.delete(details.id);
    return;
  }
  const edge = contentEdge(panel);
  const part = partsOf(details).find((p) => p.el.getBoundingClientRect().bottom > edge);
  positions.set(details.id, {
    part: part?.name ?? null,
    past: part ? edge - part.el.getBoundingClientRect().top : 0,
    top: panel.scrollTop,
  });
}

export function restorePagePanelScroll(panel: HTMLElement, details: Element): void {
  const scrolled = positions.get(details.id);
  if (!scrolled) {
    panel.scrollTop = 0;
    placed.set(panel, 0);
    return;
  }
  const { part, past, top } = scrolled;
  const el = part === null ? null : partsOf(details).find((p) => p.name === part)?.el;
  panel.scrollTop = el
    ? panel.scrollTop + el.getBoundingClientRect().top - contentEdge(panel) + past
    : top;
  placed.set(panel, panel.scrollTop);
}

export function pinPagePanel(pinned: boolean): void {
  try {
    if (pinned) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    // Without storage the pin lasts until the next load.
  }
  change({ pinned });
}

/** The element of the panel, where its content stands whether it is open or not. */
export const PAGE_PANEL_SELECTOR = "[data-page-panel]";

/**
 * Brings an element into view, such as a source a footnote points to or the
 * provenance a badge opens. Where it stands in the panel of the page, the
 * panel opens on the corresponding view first, and only the panel scrolls: the
 * page stays where the reader is. `then` runs once it can be seen.
 */
export function revealElement(id: string, then?: (el: HTMLElement) => void): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const panel = el.closest<HTMLElement>(PAGE_PANEL_SELECTOR);
  const show = () => {
    for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) {
      d.open = true;
    }
    // `scrollIntoView` would move the page behind the panel along.
    if (panel) {
      panel.scrollTop += el.getBoundingClientRect().top - contentEdge(panel);
    } else {
      el.scrollIntoView({ block: "start" });
    }
    then?.(el);
  };
  if (panel) {
    const tab = el.closest('[role="tabpanel"]')?.id;
    const view =
      tab === "okf-page-panel-technical"
        ? "technical"
        : tab === "okf-page-panel-graph"
          ? "graph"
          : "details";
    change({ openAt: here, view, thread: null });
    // The panel stands visible after the next paint.
    requestAnimationFrame(() => requestAnimationFrame(show));
  } else {
    show();
  }
  return true;
}
