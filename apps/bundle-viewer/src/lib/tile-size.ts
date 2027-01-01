/**
 * The size of the tiles on the start page and on a folder page, as a number
 * of steps below the full size: each step puts one more tile into a row.
 * The cookie keeps the choice in the browser, and the server reads it, so
 * that the page arrives in the chosen size.
 */
export const TILE_STEP_COOKIE = "okf-tile-step";

/** The steps a wide window offers; narrower ones offer fewer (`home.css`). */
export const TILE_STEPS = 4;

/** Steps a window of the breakpoints `sm` and `lg` or below offers. */
export const TILE_STEPS_TABLET = 3;
export const TILE_STEPS_PHONE = 2;

/** The step a cookie names; anything else is the full size. */
export function readTileStep(value: string | undefined): number {
  return value !== undefined && /^\d$/.test(value) ? Math.min(Number(value), TILE_STEPS) : 0;
}
