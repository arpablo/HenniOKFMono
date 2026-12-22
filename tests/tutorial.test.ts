import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * The chapters of `manuals/build-your-own-okf-app` against the code of
 * `tutorial/`: a chapter carries the name of the folder of its step, and
 * every block of code it quotes stands in a file there word for word.
 */

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TUTORIAL = path.join(ROOT, "tutorial");
const CHAPTERS = path.join(ROOT, "manuals/build-your-own-okf-app");
const read = (file: string) => fs.readFileSync(file, "utf8").replaceAll("\r\n", "\n");
const steps = fs.readdirSync(TUTORIAL).filter((name) => name.startsWith("step-"));

/** The languages whose blocks quote the code; a block of `bash` or `text` does not. */
const QUOTED = /^```(?:ts|tsx|css|json)\n([\s\S]*?)^```$/gm;

function filesBelow(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (["node_modules", ".next", ".data"].includes(entry.name)) return [];
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return filesBelow(file);
    return /\.(tsx?|css|json)$/.test(entry.name) ? [file] : [];
  });
}

describe("the tutorial", () => {
  it("has a chapter for every step and a step for every chapter", () => {
    const chapters = fs.readdirSync(CHAPTERS).filter((name) => name.startsWith("step-"));
    expect(steps.length).toBeGreaterThan(0);
    expect(chapters.sort()).toEqual(steps.map((step) => `${step}.md`).sort());
  });

  it.each(steps)("%s: the chapter quotes the code as it stands", (step) => {
    const code = filesBelow(path.join(TUTORIAL, step)).map(read);
    const blocks = [...read(path.join(CHAPTERS, `${step}.md`)).matchAll(QUOTED)];
    expect(blocks.length).toBeGreaterThan(0);
    for (const [, block] of blocks) {
      expect(
        code.some((text) => text.includes(block)),
        `no file of ${step} holds:\n${block}`,
      ).toBe(true);
    }
  });
});
