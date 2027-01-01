"use client";

import { type ReactNode, useSyncExternalStore } from "react";
import {
  TILE_STEP_COOKIE,
  TILE_STEPS,
  TILE_STEPS_PHONE,
  TILE_STEPS_TABLET,
  readTileStep,
} from "../lib/tile-size";

/**
 * The slider for the size of the tiles, and the part of a page whose tiles
 * follow it. Both read the cookie, so a page the browser brings back from
 * its history has the size chosen last, too. At the right end the tiles
 * have their full size, which is the largest one.
 */

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function storedStep() {
  const prefix = `${TILE_STEP_COOKIE}=`;
  const entry = document.cookie.split("; ").find((c) => c.startsWith(prefix));
  return readTileStep(entry?.slice(prefix.length));
}

function chooseStep(step: number) {
  document.cookie = `${TILE_STEP_COOKIE}=${step}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  for (const listener of listeners) listener();
}

const WIDE = "(width >= 64rem)";
const TABLET = "(width >= 40rem)";

function subscribeWidth(listener: () => void) {
  const queries = [WIDE, TABLET].map((q) => window.matchMedia(q));
  for (const q of queries) q.addEventListener("change", listener);
  return () => {
    for (const q of queries) q.removeEventListener("change", listener);
  };
}

/** How many steps this window offers. */
function offeredSteps() {
  if (window.matchMedia(WIDE).matches) return TILE_STEPS;
  return window.matchMedia(TABLET).matches ? TILE_STEPS_TABLET : TILE_STEPS_PHONE;
}

/** The part of a page whose tiles have the chosen size; `step` is what the server read. */
export function TileArea({
  step,
  className,
  children,
}: {
  step: number;
  className?: string;
  children: ReactNode;
}) {
  const shown = useSyncExternalStore(subscribe, storedStep, () => step);
  return (
    <section data-tile-step={shown} className={className}>
      {children}
    </section>
  );
}

export function TileSize({ step, label }: { step: number; label: string }) {
  const stored = useSyncExternalStore(subscribe, storedStep, () => step);
  const steps = useSyncExternalStore(subscribeWidth, offeredSteps, () => TILE_STEPS);
  const size = steps - Math.min(stored, steps);
  return (
    <label className="okf-tile-size" title={label}>
      <span className="sr-only">{label}</span>
      <span aria-hidden className="okf-tile-size__mark okf-tile-size__mark--small" />
      <input
        type="range"
        min={0}
        max={steps}
        step={1}
        value={size}
        aria-valuetext={`${Math.round(((size + 1) / (steps + 1)) * 100)} %`}
        onChange={(e) => chooseStep(steps - Number(e.currentTarget.value))}
      />
      <span aria-hidden className="okf-tile-size__mark" />
    </label>
  );
}
