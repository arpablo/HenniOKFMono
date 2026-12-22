import fs from "node:fs";
import path from "node:path";

/**
 * A synthetic library of any size, the same for the same arguments: for the
 * tests that count operations and for the load test
 * (`apps/bundle-viewer/scripts/load.mjs`). It is written where the caller
 * says, never into the repository.
 *
 * A bundle has a root index, chapters of up to 100 pages and concept pages
 * of about 250 words with a type, tags and a link to the next page. Every
 * concept page holds the word `lantern`, every hundredth also `heron`.
 */

/** The most Markdown files of a bundle that the reading core takes. */
export const MOST = 5000;
/** The concept pages of a chapter. */
const CHAPTER = 100;
/** On every concept page. */
export const COMMON = "lantern";
/** On every hundredth concept page. */
export const RARE = "heron";
/** The type of every second concept page. */
export const TYPE = "Routine";

const WORDS = (
  "the lamp stands on a dry shelf and keeps its glass clean while the wick rests " +
  "in oil from spring to autumn turn the small wheel slowly until the flame is even " +
  "then close the door and wait before you carry it across the yard to the shed"
).split(" ");

/** Words that differ from page to page, always the same for the same page. */
function text(seed, count) {
  let n = seed * 7919 + 17;
  const words = [];
  for (let i = 0; i < count; i++) {
    n = (n * 1103515245 + 12345) % 2147483648;
    words.push(WORDS[n % WORDS.length]);
  }
  return `${words.join(" ")}.`;
}

/**
 * Writes one bundle with exactly `pages` Markdown files into `dir`.
 * Returns what a search must find in it.
 */
export function writeSyntheticBundle(dir, pages, name = path.basename(dir)) {
  if (pages < 3 || pages > MOST) throw new Error(`A bundle has 3 to ${MOST} pages.`);
  // The root, then per chapter its index and up to CHAPTER concept pages.
  let left = pages - 1;
  const chapters = [];
  while (left > 1) {
    const size = Math.min(CHAPTER, left - 1);
    chapters.push(size);
    left -= size + 1;
  }
  // A single page left over stands in the root.
  const inRoot = left;
  const total = chapters.reduce((sum, n) => sum + n, 0) + inRoot;
  const found = { common: 0, rare: 0, typed: 0 };

  const concept = (n, next) => {
    const rare = n % 100 === 0;
    const typed = n % 2 === 0;
    found.common++;
    if (rare) found.rare++;
    if (typed) found.typed++;
    return [
      "---",
      `type: ${typed ? TYPE : "Note"}`,
      `title: Page ${n} of ${name}`,
      `description: What page ${n} says.`,
      `tags: [tag-${n % 10}, all]`,
      "---",
      "",
      `The ${COMMON} number ${n}.${rare ? ` A ${RARE} sits beside it.` : ""}`,
      "",
      "## First",
      "",
      text(n, 120),
      "",
      "## Second",
      "",
      text(n + total, 120),
      "",
      ...(next ? [`See [the next page](${next}).`, ""] : []),
    ].join("\n");
  };

  fs.mkdirSync(dir, { recursive: true });
  const root = [`# ${name}`, ""];
  let n = 0;
  chapters.forEach((size, c) => {
    const folder = `chapter-${c + 1}`;
    fs.mkdirSync(path.join(dir, folder));
    root.push(`- [Chapter ${c + 1}](${folder}/index.md) - Pages of chapter ${c + 1}.`);
    const list = [`# Chapter ${c + 1}`, ""];
    for (let i = 0; i < size; i++) {
      const file = `page-${n}.md`;
      list.push(`- [Page ${n}](${file}) - What page ${n} says.`);
      const next = i + 1 < size ? `page-${n + 1}.md` : null;
      fs.writeFileSync(path.join(dir, folder, file), concept(n, next));
      n++;
    }
    fs.writeFileSync(path.join(dir, folder, "index.md"), `${list.join("\n")}\n`);
  });
  if (inRoot) {
    root.push(`- [Page ${n}](page-${n}.md) - What page ${n} says.`);
    fs.writeFileSync(path.join(dir, `page-${n}.md`), concept(n, null));
  }
  fs.writeFileSync(path.join(dir, "index.md"), `${root.join("\n")}\n`);
  return found;
}

/**
 * Writes a library with `pages` Markdown files in as few bundles as they fit
 * in, `<dir>/bundles/large-1` and so on, and its library file.
 */
export function writeSyntheticLibrary(dir, pages) {
  const count = Math.ceil(pages / MOST);
  const bundles = [];
  const found = { common: 0, rare: 0, typed: 0 };
  let left = pages;
  for (let i = 0; i < count; i++) {
    const size = Math.ceil(left / (count - i));
    left -= size;
    const name = `large-${i + 1}`;
    const of = writeSyntheticBundle(path.join(dir, "bundles", name), size, name);
    for (const key of Object.keys(found)) found[key] += of[key];
    bundles.push({ name, pages: size, found: of });
  }
  const file = path.join(dir, "library.json");
  const source = { id: "large", kind: "directory", directory: "bundles", layout: "collection" };
  fs.writeFileSync(
    file,
    `${JSON.stringify({ title: "Load test", sources: [source] }, null, 2)}\n`,
  );
  return { file, bundles, found };
}
