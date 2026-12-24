import {
  type LayoutManifest,
  type ResolvedLayout,
  layoutStyle,
  resolveLayout,
} from "@okfmono/okf-styles/layout";
import { registerStyles } from "@okfmono/okf-styles/style";
import { LAYOUT_FILES } from "./layout-files";
import { type LayoutPlace, STANDARD_LAYOUT, type ViewerLayout } from "./layouts";

/**
 * The layouts of the folders `layouts/` as the shipped style variants of the
 * viewer. Importing this file registers them; `instance.ts` does, which every
 * page and route goes through before it reads a stored variant.
 */

const manifestOf = (id: string) => LAYOUT_FILES[id].manifest as ViewerLayout;

/** Every layout by its identifier, filled from the standard. */
export const RESOLVED_LAYOUTS: Record<string, ResolvedLayout<LayoutPlace>> = Object.fromEntries(
  Object.keys(LAYOUT_FILES).map((id) => [
    id,
    resolveLayout<LayoutPlace>(manifestOf(id), manifestOf(STANDARD_LAYOUT)),
  ]),
);

/** The same as style variants, the standard first. */
export const SHIPPED_LAYOUTS = Object.values(RESOLVED_LAYOUTS).map((layout) =>
  layoutStyle(layout, (manifestOf(layout.id) as LayoutManifest).colors),
);

registerStyles(SHIPPED_LAYOUTS);
