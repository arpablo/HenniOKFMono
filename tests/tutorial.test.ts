import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * The chapters of `manuals/developer-handbook/tutorial` against the code of
 * `tutorial/`: a chapter carries the name of the folder of its step, and
 * every block of code it quotes stands in a file there word for word.
 */

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TUTORIAL = path.join(ROOT, "tutorial");
const HANDBOOK = path.join(ROOT, "manuals/developer-handbook");
const CHAPTERS = path.join(HANDBOOK, "tutorial");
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

/** The names a module exports, from its source. */
function exportsOf(name: string, module: string): Set<string> {
  const base = path.join(ROOT, "packages", name, "src", module);
  const file = [`${base}.ts`, `${base}.tsx`].find((candidate) => fs.existsSync(candidate));
  expect(file, `@okfmono/${name}/${module}`).toBeDefined();
  const names = read(file!).matchAll(/^export (?:async )?(?:function|const|class) (\w+)/gm);
  return new Set([...names].map((match) => match[1]!));
}

describe("the reference of the packages", () => {
  /** The packages whose page stands with its topic instead of under `packages/`. */
  const ELSEWHERE: Record<string, string> = {
    "okf-react": "interface/overview.md",
    "okf-producer": "converters/framework.md",
  };
  const pageOf = (name: string) =>
    path.join(HANDBOOK, ELSEWHERE[name] ?? `packages/${name}.md`);

  it("has a page for every package", () => {
    const pages = fs
      .readdirSync(path.join(HANDBOOK, "packages"))
      .filter((name) => name !== "index.md")
      .map((name) => name.replace(/\.md$/, ""));
    const packages = fs.readdirSync(path.join(ROOT, "packages"));
    expect([...pages, ...Object.keys(ELSEWHERE)].sort()).toEqual(packages.sort());
  });

  it.each(fs.readdirSync(path.join(ROOT, "packages")))("%s: names what is there", (name) => {
    // A page may hold other tables, such as the fields of a type.
    const table = /^\| Module \| What it gives \|\n(?:\|.*\n)+/m.exec(read(pageOf(name)));
    const rows = [...(table?.[0] ?? "").matchAll(/^\| `([\w-]+)` \| (.*) \|$/gm)];
    expect(rows.length).toBeGreaterThan(0);
    for (const [, module, text] of rows) {
      const exported = exportsOf(name, module!);
      // A function with its brackets, or a component or constant with a capital.
      for (const [, called, named] of text!.matchAll(/`(?:(\w+)\(\)|([A-Z]\w+))`/g)) {
        const word = (called ?? named)!;
        // `readBundle()` stands on the page of the reader it takes.
        if (name === "okf-scp" && word === "readBundle") continue;
        expect(exported.has(word), `${name}/${module} exports ${word}`).toBe(true);
      }
    }
  });
});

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

describe("the steps with a coding agent", () => {
  const briefs = steps.filter((step) => fs.existsSync(path.join(TUTORIAL, step, "BRIEF.md")));

  it.each(briefs)("%s: the chapter quotes the request as it stands", (step) => {
    const request = read(path.join(TUTORIAL, step, "BRIEF.md"));
    expect(read(path.join(CHAPTERS, `${step}.md`))).toContain(`\`\`\`text\n${request}\`\`\``);
  });
});

describe("the skill okf-app-building", () => {
  const skill = read(path.join(ROOT, ".claude/skills/okf-app-building/SKILL.md"));

  it("names every step of the tutorial and no other", () => {
    const named = new Set([...skill.matchAll(/`(step-\d[\w-]*)`/g)].map((match) => match[1]!));
    expect([...named].sort()).toEqual([...steps].sort());
  });

  it("names only paths that exist", () => {
    const paths = [...skill.matchAll(/`((?:apps|manuals|packages|tutorial)\/[^`<>\s]*)`/g)];
    expect(paths.length).toBeGreaterThan(0);
    for (const [, named] of paths) {
      expect(fs.existsSync(path.join(ROOT, named!)), named).toBe(true);
    }
  });
});
