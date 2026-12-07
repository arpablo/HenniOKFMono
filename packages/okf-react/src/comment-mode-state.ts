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
