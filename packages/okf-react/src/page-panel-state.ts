"use client";

import { useSyncExternalStore } from "react";

/**
 * The state of the panel of a page (`page-panel.tsx`): whether it is open,
 * which view it shows, and whether it is pinned as a column. Open holds
 * for the address it was set at, so that moving to another page closes
 * the panel over the page. The view is kept from page to page: who follows
 * a link in the graph sees the graph of the next page. Pinned stands in
 * `localStorage`, so that the browser remembers it.
 *
 * A thread of comments can stand in the panel for a while (`openThread`):
 * it takes the place of the views, which come back as they were when it
 * closes, and the panel closes again where it was not open before.
 */

export type PagePanelView = "details" | "graph";

export type PagePanelState = {
  /** The address the panel was opened at, or null. */
  openAt: string | null;
  view: PagePanelView;
  pinned: boolean;
  /** The thread shown in the panel: its place on the page and its address, or null. */
  thread: { place: string; at: string; wasOpen: boolean } | null;
};

const KEY = "okf:page-panel-pinned";
const EVENT = "okf:page-panel";
const INITIAL: PagePanelState = { openAt: null, view: "details", pinned: false, thread: null };

let state: PagePanelState = INITIAL;
let loaded = false;
/** The address of the page the panel stands on, as the panel gives it. */
let here = "";

/** Called by the panel with the address of its page. */
export function setPagePanelPlace(at: string): void {
  here = at;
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
 * panel opens on "Details" first. `then` runs once it can be seen.
 */
export function revealElement(id: string, then?: (el: HTMLElement) => void): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  const panel = el.closest<HTMLElement>(PAGE_PANEL_SELECTOR);
  const show = () => {
    for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) {
      d.open = true;
    }
    el.scrollIntoView({ block: "start" });
    then?.(el);
  };
  if (panel) {
    change({ openAt: here, view: "details", thread: null });
    // The panel stands visible after the next paint.
    requestAnimationFrame(() => requestAnimationFrame(show));
  } else {
    show();
  }
  return true;
}
