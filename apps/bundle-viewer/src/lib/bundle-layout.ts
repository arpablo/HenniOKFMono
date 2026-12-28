/** The key of the root `index.md` by which a bundle names its layout. */
export const BUNDLE_LAYOUT_KEY = "x-okf-viewer-layout";

/**
 * The layout a bundle names for itself, the identifier of a style variant,
 * or null. Whether the viewer has that layout, the caller finds out.
 */
export function bundleLayout(frontMatter: Record<string, unknown> | null): string | null {
  const layout = frontMatter?.[BUNDLE_LAYOUT_KEY];
  return typeof layout === "string" && layout.trim() ? layout.trim() : null;
}
