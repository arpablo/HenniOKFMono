"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the comment mode is on. The state stands as `data-comment-mode`
 * on the element `html` and in `localStorage`, so that the browser
 * remembers it; the speech bubble of the header menu switches it,
 * `comment-mode.tsx` carries it out.
 */

const KEY = "okf:comment-mode";
const EVENT = "okf:comment-mode";

function subscribe(notify: () => void): () => void {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}

const read = () => document.documentElement.hasAttribute("data-comment-mode");

export function useCommentMode(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

export function setCommentMode(on: boolean, remember = true): void {
  document.documentElement.toggleAttribute("data-comment-mode", on);
  if (remember) {
    try {
      if (on) localStorage.setItem(KEY, "1");
      else localStorage.removeItem(KEY);
    } catch {
      // Without storage the mode lasts until the next load.
    }
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Whether the mode was on at the last visit. */
export function rememberedCommentMode(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * How many open comments stand on the fields of the panel "Concept" of the
 * page that is read. `comment-mode.tsx` sets it, the button that opens the
 * panel (`page-panel`) shows it, so that a reader sees them while the
 * panel is closed.
 */
const COUNT_EVENT = "okf:concept-comments";
let conceptCount = 0;

function subscribeCount(notify: () => void): () => void {
  window.addEventListener(COUNT_EVENT, notify);
  return () => window.removeEventListener(COUNT_EVENT, notify);
}

export function useConceptCommentCount(): number {
  return useSyncExternalStore(
    subscribeCount,
    () => conceptCount,
    () => 0,
  );
}

export function setConceptCommentCount(n: number): void {
  if (n === conceptCount) return;
  conceptCount = n;
  window.dispatchEvent(new Event(COUNT_EVENT));
}

/**
 * The comments on the page as a whole: whether the comment mode runs on
 * the page for this reader, and how many are open. `comment-mode.tsx` sets
 * it; `PageCommentButton` shows it and asks the mode to open the dialog of
 * the page as a whole (`openPageComments`), in the mode or outside it.
 */
export type PageComments = { available: boolean; count: number };
const PAGE_EVENT = "okf:page-comments";
export const OPEN_PAGE_COMMENTS = "okf:open-page-comments";
const NONE: PageComments = { available: false, count: 0 };
let pageComments = NONE;

function subscribePage(notify: () => void): () => void {
  window.addEventListener(PAGE_EVENT, notify);
  return () => window.removeEventListener(PAGE_EVENT, notify);
}

export function usePageComments(): PageComments {
  return useSyncExternalStore(
    subscribePage,
    () => pageComments,
    () => NONE,
  );
}

export function setPageComments(next: PageComments): void {
  if (next.available === pageComments.available && next.count === pageComments.count) return;
  pageComments = next.available ? next : NONE;
  window.dispatchEvent(new Event(PAGE_EVENT));
}

/** Opens the dialog of the page as a whole; `concept` names it the concept as a whole. */
export function openPageComments(concept: boolean, panelButton?: HTMLElement): void {
  window.dispatchEvent(
    new CustomEvent(OPEN_PAGE_COMMENTS, { detail: { concept, panelButton } }),
  );
}
