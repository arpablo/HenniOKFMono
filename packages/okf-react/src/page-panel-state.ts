"use client";

import { useSyncExternalStore } from "react";

/**
 * The state of the panel of a page (`page-panel.tsx`): whether it is open,
 * which view it shows, and whether it is pinned as a column. Open and the
 * view hold for the address they were set at, so that moving to another
 * page closes the panel and brings it back to "Details". Pinned stands in
 * `localStorage`, so that the browser remembers it.
 */

export type PagePanelView = "details" | "graph";

export type PagePanelState = {
  /** The address the panel was opened at, or null. */
  openAt: string | null;
  /** The address the view "Graph" was chosen at, or null. */
  graphAt: string | null;
  pinned: boolean;
};

const KEY = "okf:page-panel-pinned";
const EVENT = "okf:page-panel";
const INITIAL: PagePanelState = { openAt: null, graphAt: null, pinned: false };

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

/** Opens the panel on the current page, with "Graph" or else "Details". */
export function openPagePanel(view: PagePanelView = "details"): void {
  change({ openAt: here, graphAt: view === "graph" ? here : null });
}

export function closePagePanel(): void {
  change({ openAt: null });
}

export function showPagePanelView(view: PagePanelView): void {
  change({ graphAt: view === "graph" ? here : null });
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

/** The view of the panel at `at`: "Graph" only where it was chosen there. */
export function viewAt(s: PagePanelState, at: string): PagePanelView {
  return s.graphAt === at ? "graph" : "details";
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
    openPagePanel();
    // The panel stands visible after the next paint.
    requestAnimationFrame(() => requestAnimationFrame(show));
  } else {
    show();
  }
  return true;
}
