/** The parts of the daily counter that the browser and the proxy need too (`visits.ts`). */

/** The pages that are counted. */
export const VISIT_PAGES = ["home", "welcome"] as const;
export type VisitPage = (typeof VISIT_PAGES)[number];

/** Where an opened page reports itself. */
export const VISIT_PATH = "/api/visit";

/**
 * Set for a few minutes when the start page leads a browser to the welcome
 * page on its first visit, sent to `VISIT_PATH` alone and removed there, so
 * that the visit counts as a first one. The same for every browser.
 */
export const FIRST_COOKIE = "okf-first";
export const FIRST_COOKIE_MAX_AGE = 300;
