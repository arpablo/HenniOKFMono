import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const APP = path.join(import.meta.dirname, "..");
export const EXAMPLES = path.join(APP, "../../examples");

/** Writes a page of the bundle with its front matter. */
export function writePage(bundle: string, file: string, head: string[], body = "Text.\n") {
  const target = path.join(bundle, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, ["---", "type: Guide", ...head, "---", "", body].join("\n"));
}

/**
 * A directory to run the application in, with a `sources.json` that names its
 * folder `bundles/`, and in there one bundle, `plants`.
 */
export function makeLibrary(): { dir: string; plants: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "review-list-"));
  const plants = path.join(dir, "bundles", "plants");
  fs.mkdirSync(plants, { recursive: true });
  fs.writeFileSync(path.join(plants, "index.md"), "# Plants\n\n* [Fern](fern.md)\n");
  fs.writeFileSync(path.join(plants, "leaf.svg"), "<svg xmlns='http://www.w3.org/2000/svg'/>");
  writePage(plants, "fern.md", ["title: Fern", "stale_after: 2999-01-01T00:00:00Z"]);
  writePage(plants, "moss.md", ["title: Moss", "stale_after: 2020-05-01T00:00:00Z"]);
  writePage(plants, "ivy.md", ["title: Ivy", "status: draft"]);
  writePage(
    plants,
    "old/rose.md",
    [
      "title: Rose",
      "status: deprecated",
      "superseded_by: /fern.md",
      "stale_after: 2020-05-01T00:00:00Z",
      "sources:",
      "  - { id: book, title: The Rose Book, resource: https://example.org/rose }",
    ],
    "![A leaf](../leaf.svg)\n\nSee [the moss](../moss.md).[^book]\n\n[^book]: Page 4.\n",
  );
  configure(dir, "bundles");
  return { dir, plants };
}

/** Names the one folder of bundles that the application reads. */
export function configure(dir: string, directory: string) {
  fs.writeFileSync(
    path.join(dir, "sources.json"),
    JSON.stringify({
      sources: [{ id: "bundles", kind: "directory", directory, layout: "collection" }],
    }),
  );
}
