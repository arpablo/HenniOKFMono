/** A publisher may supply a compact title in the root index. Never guess from a slug. */
export function shortTitle(frontMatter: Record<string, unknown> | null): string | undefined {
  const title = frontMatter?.["x-okf-viewer-short-title"];
  if (typeof title !== "string" || title.length > 80 || /[\r\n]/.test(title)) return;
  return title.trim() || undefined;
}
