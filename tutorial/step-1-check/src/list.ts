import type { ReadBundle } from "@okfmono/okf/bundle";

/** The title of the bundle and one line per concept. */
export function listPages(bundle: ReadBundle): string {
  const concepts = bundle.pages.filter((page) => page.kind === "concept");
  const lines = concepts.map((page) => `  ${page.file}  ${page.title}`);
  return [`${bundle.title}, ${concepts.length} pages`, ...lines].join("\n");
}
