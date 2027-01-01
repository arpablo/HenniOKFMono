import { type LayoutManifest, layoutManifest } from "@okfmono/okf-styles/layout";

/**
 * What the viewer offers a layout: the places for its pictures and the
 * classes its style sheet may address. A layout is a folder under
 * `layouts/` with `layout.json`, and optionally `layout.css`, `images/` and `fonts/`;
 * `okf` is the standard every other one inherits from. The contract itself
 * stands in `@okfmono/okf-styles/layout`, the check of the folders in
 * `scripts/layout-check.ts`.
 * Everything about a layout comes from its folder. `npm run layouts` writes
 * the two files through which the build finds it: the list `layout-files.ts`
 * and the style sheet `src/app/layouts.css`.
 */

/** The layout every other one inherits from. */
export const STANDARD_LAYOUT = "okf";

/** The places for pictures. A place without a flag is decoration, a WebP file, and may stay empty. */
export const LAYOUT_PLACES = {
  /** The mark before the name in the header. */
  mark: { vector: true },
  /** The head of the start page. */
  "library-head": {},
  /** The tile of a folder without an image of its own; always a picture (decision 97). */
  "folder-tile": { filled: true },
  /** The tile and the head of a bundle without a cover, below its initials; empty, a drawn cover. */
  "bundle-tile": {},
  /** The head of a folder page. */
  "folder-head": {},
  /** The start page of a bundle without pages. */
  "bundle-empty": {},
  /** An empty library or folder. */
  empty: {},
  "not-found": {},
  "search-none": {},
  /** The stage of the pages for signing in. */
  "sign-in": {},
  /** The tiles of the settings. */
  "settings-sources": {},
  "settings-folders": {},
  "settings-vocabulary": {},
  "settings-rules": {},
  "settings-users": {},
  "settings-visibility": {},
  "settings-styles": {},
  "settings-viewer": {},
  "settings-print": {},
  "settings-plugins": {},
  "settings-status": {},
  /** The wide picture under the stage of the welcome page. */
  "welcome-start": {},
  /** The chapters of the welcome page and its end. */
  "welcome-read": { described: true },
  "welcome-maps": { described: true },
  "welcome-trust": { described: true },
  "welcome-find": { described: true },
  "welcome-sources": { described: true },
  "welcome-converters": { described: true },
  "welcome-agents": { described: true },
  "welcome-layout": { described: true },
  "welcome-end": { described: true },
} as const;
export type LayoutPlace = keyof typeof LAYOUT_PLACES;

/** The schema of a `layout.json` of the viewer. */
export const ViewerLayout = layoutManifest(LAYOUT_PLACES);
export type ViewerLayout = LayoutManifest<LayoutPlace>;

/**
 * The classes a layout may address. The markup keeps them; a test finds
 * each in it. Whoever renames one changes it here and in every layout.
 */
export const LAYOUT_CLASSES = [
  // The frame of every page.
  "okf-shell-header",
  "okf-search-field__button",
  "site-brand",
  "site-brand__mark",
  // Controls and small parts.
  "accent-rule",
  "okf-button",
  "okf-button--primary",
  "okf-eyebrow",
  "okf-part",
  "okf-seek",
  "okf-title",
  "okf-tool-icon",
  "okf-views",
  "okf-views-list",
  // Tiles and covers.
  "okf-cover",
  "okf-cover__art",
  "okf-settings-tile",
  "okf-settings-tile__picture",
  "okf-tile",
  "okf-tile__title",
  // The heads.
  "okf-bundle-head",
  "okf-feature",
  "okf-feature__open",
  "okf-folder-head",
  "okf-masthead",
  "okf-masthead--library",
  "okf-masthead__body",
  "okf-masthead__image",
  "okf-masthead__veil",
  // The start page of a bundle.
  "okf-chapters",
  "okf-chapters__number",
  "okf-chapters__title",
  "okf-facts",
  "okf-map-card",
  // Reading, and places without content.
  "okf-content",
  "okf-page-head",
  "okf-play-empty",
  // The pages for signing in.
  "auth-stage",
  "auth-stage__front",
  "auth-stage__welcome",
  // The welcome page.
  "welcome",
  "welcome-band",
  "welcome-band__row",
  "welcome-end",
  "welcome-h2",
  "welcome-h3",
  "welcome-lead",
  "welcome-line",
  "welcome-roof",
  "welcome-stage",
  "welcome-start",
  "welcome-title",
] as const;

/** The classes of the pictures: one for all, and one for each place (`LayoutImage`). */
export const LAYOUT_PICTURE_CLASSES = [
  "okf-picture",
  ...Object.keys(LAYOUT_PLACES).map((place) => `okf-picture--${place}`),
];
