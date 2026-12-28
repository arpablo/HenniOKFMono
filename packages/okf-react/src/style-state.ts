"use client";

import { useSyncExternalStore } from "react";
import {
  type CustomStyle,
  DEFAULT_STYLE,
  type ShellTexts,
  type ShippedStyle,
  type StyleId,
  type StyleValues,
  applyShellTexts,
  applyStyle,
  isStyle,
  registerStyles,
  shellTexts,
} from "@okfmono/okf-styles/style";

/**
 * Which style variant applies, in the browser. It stands on the element
 * `html` (`data-style`, for a custom variant also `data-style-custom` and its
 * values); on loading `/style.js` sets it before the first paint. The admin
 * chooses it for everyone through `PUT /api/style`; a visitor who may
 * chooses one for himself through `PUT /api/style/personal`.
 */

/** The routes of an application with style variants. */
export const STYLE_API = {
  choice: "/api/style",
  custom: "/api/styles",
  /** The variant a visitor chooses for himself. */
  personal: "/api/style/personal",
} as const;

const EVENT = "okf-style";

/** The custom variants this page knows: from the server and freshly saved. */
const known = new Map<string, CustomStyle>();

/** The texts of the shell without a custom variant, in the language of the page. */
let defaults: ShellTexts | null = null;

/** Takes over the shipped variants the page brings along, in the browser and while rendering. */
export function rememberShipped(styles: readonly ShippedStyle[]): void {
  registerStyles(styles);
}

export function rememberCustom(styles: readonly CustomStyle[]): void {
  for (const s of styles) known.set(s.id, s);
}

export function forgetCustom(id: string): void {
  known.delete(id);
}

export function setShellDefaults(texts: ShellTexts): void {
  defaults = texts;
}

/**
 * The variant outside a place with one of its own, once it was chosen in
 * this tab. A page the browser kept from before still names the earlier one.
 */
let general: string | null = null;

/** Notes the variant that applies outside a place with one of its own. */
export function rememberGeneral(id: string): void {
  general = id;
}

/** Leaves a place with a variant of its own; `fallback` is what the server found to apply. */
export function leavePlace(fallback: string): void {
  showStyle(general ?? fallback);
}

function subscribe(notify: () => void): () => void {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}

function read(): string {
  const html = document.documentElement;
  // An empty `data-style-custom` is a draft of the editor over a shipped variant.
  return (
    html.getAttribute("data-style-custom") || html.getAttribute("data-style") || DEFAULT_STYLE
  );
}

/** The identifier of the variant that applies; on the server and before hydration OKF. */
export function useStyle(): string {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_STYLE);
}

function texts(values: StyleValues): void {
  if (defaults) applyShellTexts(shellTexts(values, defaults));
}

/** Shows a variant without choosing it. Something unknown falls back to OKF. */
export function showStyle(id: string): void {
  const html = document.documentElement;
  const custom = known.get(id);
  if (custom) applyStyle(html, custom.base, custom);
  else applyStyle(html, isStyle(id) ? id : DEFAULT_STYLE, null);
  texts(custom?.values ?? {});
  window.dispatchEvent(new Event(EVENT));
}

/** Shows a draft that is not saved: the base with changed values. */
export function showDraft(base: StyleId, id: string, values: StyleValues): void {
  applyStyle(document.documentElement, base, { id, values });
  texts(values);
  window.dispatchEvent(new Event(EVENT));
}

/**
 * Chooses a variant for everyone (only the admin) and shows it at once.
 * Returns whether the server took the choice; otherwise the previous one stays.
 */
export async function chooseStyle(id: string): Promise<boolean> {
  const before = read();
  showStyle(id);
  try {
    const answer = await fetch(STYLE_API.choice, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (answer.ok) {
      rememberGeneral(id);
      return true;
    }
  } catch {
    // No network: as refused.
  }
  showStyle(before);
  return false;
}

/**
 * Chooses a variant for oneself, or with null goes back to the one for
 * everyone (`fallback`), and shows it at once. Returns whether the server
 * took the choice; otherwise the previous one stays.
 */
export async function choosePersonalStyle(
  id: string | null,
  fallback: string,
): Promise<boolean> {
  const before = read();
  showStyle(id ?? fallback);
  try {
    const answer = await fetch(STYLE_API.personal, {
      method: id === null ? "DELETE" : "PUT",
      headers: { "content-type": "application/json" },
      body: id === null ? undefined : JSON.stringify({ id }),
    });
    if (answer.ok) {
      rememberGeneral(id ?? fallback);
      return true;
    }
  } catch {
    // No network: as refused.
  }
  showStyle(before);
  return false;
}
