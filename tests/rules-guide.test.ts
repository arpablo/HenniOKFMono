import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import type { CheckModule } from "@okfmono/okf/checks/module";
import { parseFrontMatter } from "@okfmono/okf/front-matter";
import { RULE_KEY, fieldEntries, readRule } from "@okfmono/okf/rule-pages";
import { type Checked, checkReport, checkSources } from "@okfmono/okf-producer/check";
import { cleanUp, makeBundle, tempDir, writeFiles } from "../test-support/helpers";

/**
 * The chapter on rules in `manuals/developer-handbook/rules`: every rule page
 * and every rule in code it quotes, put together as a reader would, with the
 * findings the pages promise.
 */

const REPOSITORY = fileURLToPath(new URL("..", import.meta.url));
const GUIDE = path.join(REPOSITORY, "manuals/developer-handbook/rules");
const read = (page: string) =>
  fs.readFileSync(path.join(GUIDE, page), "utf8").replaceAll("\r\n", "\n");

/** The blocks of a text in one language, in their order. */
const blocks = (text: string, language: string) =>
  [...text.matchAll(new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)^\`\`\`$`, "gm"))].map(
    (match) => match[1]!,
  );

/** The mapping some lines of YAML hold, read as the front matter of a page. */
function parse(yaml: string): Record<string, unknown> {
  const read = parseFrontMatter(`---\n${yaml}\n---\n`);
  if (read.state !== "ok") throw new Error(`No mapping: ${yaml}`);
  return read.data;
}

afterAll(cleanUp);

const directory = (root: string, id = "kitchen") => ({
  kind: "directory" as const,
  id,
  directory: root,
  layout: "bundle" as const,
});
/** What `check-bundle` prints for the files of a bundle named kitchen. */
async function report(files: Record<string, string>): Promise<string> {
  const checked: Checked = await checkSources([directory(makeBundle(files, "kitchen"))]);
  return checkReport(checked);
}

describe("a rule as a page", () => {
  it("the first rule finds the page without a source, until it is repaired", async () => {
    const text = read("write-a-rule-page.md");
    const [index, carbonara, pancakes, rule, repaired] = blocks(text, "markdown");
    const files = {
      "index.md": index!,
      "carbonara.md": carbonara!,
      "pancakes.md": pancakes!,
      "rules/no-source.md": rule!,
    };
    expect(`${await report(files)}\n`).toBe(blocks(text, "text")[0]);
    expect(await report({ ...files, "pancakes.md": repaired! })).toBe(
      "kitchen: 4 pages, 0 errors, 0 warnings, 0 info, conformant with OKF 0.3",
    );
  });

  const examples = read("rule-page-examples.md")
    .split(/^# /m)
    .filter((section) => section.includes("```yaml"));
  it("has the nine examples its description names", () => expect(examples).toHaveLength(9));

  it.each(examples.map((section) => [section.split("\n")[0]!, section]))(
    "%s: gives the finding it shows",
    async (_, section) => {
      const [rule] = blocks(section, "yaml");
      const [page] = blocks(section, "markdown");
      const [shown] = blocks(section, "text");
      const [, file, slug] = /^\w+ +(\S+) {2}own:kitchen\/rules\/(\S+)/.exec(shown!)!;
      const found = await report({
        "index.md": '---\nokf_version: "0.3"\n---\n',
        [`rules/${slug}.md`]: rule!,
        [file!]: page!,
      });
      // Only what the rule finds: a new built-in rule may have more to say.
      const lines = found.split("\n").filter((line) => line.includes("  own:"));
      expect(`${lines.map((line) => line.trim()).join("\n")}\n`).toBe(shown);
    },
  );

  it("names the text of every mistake as the viewer gives it", () => {
    const text = read("how-a-rule-page-is-read.md");
    const good = { severity: "info", for: { type: "Recipe" }, require: [{ field: "a" }] };
    const mistakes: unknown[] = [
      { ...good, severity: "high" },
      { ...good, require: undefined },
      { ...good, fields: "sources" },
      { ...good, for: "Recipe" },
      { ...good, for: { type: ["Recipe", "Menu"] } },
      { ...good, require: [{ field: "a", "links-to": "b" }] },
      { ...good, require: [{ field: "a", max: 0 }] },
      { ...good, require: [{ field: "a", "one-of": "easy" }] },
    ];
    for (const mistake of mistakes) {
      const { problems } = readRule(mistake);
      expect(problems).toHaveLength(1);
      expect(text).toContain(`| ${problems[0]} |`);
    }
    // The block that shows every key is a rule.
    expect(readRule(parse(blocks(text, "yaml")[0]!)[RULE_KEY]).problems).toEqual([]);
  });

  it("counts the entries of a field as the table says", () => {
    const rows = [
      ...read("how-a-rule-page-is-read.md").matchAll(
        /^\| `([^`]+)`[^|]*\| `([\w.-]+)` \| (\d) \|$/gm,
      ),
    ].filter(([, yaml]) => !yaml!.endsWith(":"));
    expect(rows.length).toBe(6);
    for (const [, yaml, field, n] of rows) {
      const data = parse(yaml!.replace(", at: …", ""));
      expect(fieldEntries(data, field!), yaml).toHaveLength(Number(n));
    }
    expect(fieldEntries({ verified: [{ by: "a" }, { by: "b" }] }, "verified.by")).toHaveLength(
      2,
    );
  });

  it("the programs write rules without a mistake and report with them", () => {
    const [write, show] = blocks(read("rule-pages-by-program.md"), "ts");
    const app = fs.mkdtempSync(path.join(REPOSITORY, "apps/rules-guide-"));
    try {
      writeFiles(app, { "main.mts": write!, "report.mts": show! });
      const rules = tempDir("rules-guide");
      const run = (...args: string[]) => {
        const done = spawnSync(process.execPath, args, { cwd: REPOSITORY, encoding: "utf8" });
        expect(done.status, done.stderr).toBe(0);
        return done.stdout;
      };
      expect(run(path.join(app, "main.mts"), rules)).toBe("3 rules written.\n");
      expect(readBundle(rules, "rules").findings).toEqual([]);
      const bundle = makeBundle({
        "index.md": "# Kitchen\n",
        "a.md": "---\ntype: Recipe\ntitle: A\ndescription: Text\n---\n",
        "b.md": "---\ntype: Ingredient\ntitle: B\n---\n",
      });
      expect(
        run(path.join(app, "report.mts"), bundle, rules).trim().split("\n").sort(),
      ).toEqual(["Ingredient without description: b.md", "Recipe without sources: a.md"]);
    } finally {
      fs.rmSync(app, { recursive: true, force: true });
    }
  });
});

describe("a rule in code", () => {
  /** The rule and the check of two blocks, as if they stood in `packages/okf/src`. */
  async function moduleOf(rule: string, check: string): Promise<CheckModule> {
    const dir = tempDir("rules-guide-code");
    const core = (file: string) =>
      pathToFileURL(path.join(REPOSITORY, "packages/okf/src", file)).href;
    const name = /from "\.\.\/rules\/([\w-]+)\.ts"/.exec(check)![1]!;
    writeFiles(dir, {
      [`rules/${name}.ts`]: rule.replace("./module.ts", core("rules/module.ts")),
      [`checks/${name}.ts`]: check.replace("./module.ts", core("checks/module.ts")),
    });
    const file = pathToFileURL(path.join(dir, `checks/${name}.ts`)).href;
    const [module] = Object.values(await import(/* @vite-ignore */ file)) as CheckModule[];
    expect(module!.rules.id).toBe(name);
    return module!;
  }
  /** What a module reports in a bundle, as file, line and text; its codes are not in the register. */
  function found(module: CheckModule, files: Record<string, string>) {
    const reported: [string | null, number | null, string][] = [];
    const watched: CheckModule = {
      ...module,
      check: (bundle) =>
        module.check(bundle, (code, file, text, line) => {
          expect(module.rules.rules.map((r) => r.code)).toContain(code);
          reported.push([file, line ?? null, text]);
        }),
    };
    readBundle(makeBundle(files), "kitchen", { modules: [watched] });
    return reported;
  }
  const note = (title: string, body = "", type = "Note") =>
    `---\ntype: ${type}\ntitle: ${title}\n---\n\n${body}\n`;
  const examples = blocks(read("code-examples.md"), "ts");

  it("the first rule finds a title with a period", async () => {
    const [rule, check, test] = blocks(read("write-a-rule-in-code.md"), "ts");
    expect(
      found(await moduleOf(rule!, check!), { "a.md": note("Salt."), "b.md": note("Pepper") }),
    ).toEqual([["a.md", 1, 'The title "Salt." ends with a period.']]);
    expect(test).toContain("title-ends-with-period");
  });

  it("the examples find what they say, and nothing else", async () => {
    expect(examples).toHaveLength(8);
    const [pictures, procedures, orphans, titles] = await Promise.all(
      [0, 2, 4, 6].map((i) => moduleOf(examples[i]!, examples[i + 1]!)),
    );
    expect(
      found(pictures!, { "a.md": note("A", "![](x.png)\n\n![A cup](x.png)"), "x.png": "" }),
    ).toEqual([["a.md", 6, "The picture x.png has no alternative text."]]);
    expect(
      found(procedures!, {
        "a.md": note("A", "## Steps", "Procedure"),
        "b.md": note("B", "## Safety", "Procedure"),
        "c.md": note("C"),
      }),
    ).toEqual([["a.md", null, "The section Safety is missing."]]);
    expect(
      found(orphans!, {
        "index.md": "[A](a.md)\n",
        "a.md": note("A"),
        "b.md": note("B", "[B](b.md)"),
      }),
    ).toEqual([["b.md", null, "No other page links to this page."]]);
    expect(
      found(titles!, { "a.md": note("Salt"), "b.md": note("salt"), "c.md": note("Pepper") }),
    ).toEqual([["b.md", 1, 'The title "salt" also belongs to a.md.']]);
  });
});
