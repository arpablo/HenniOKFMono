import path from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { conformance } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleFindings, countPageFindings } from "@okfmono/okf-index/findings";
import { listPages } from "@okfmono/okf-index/read";
import { configureRules, rulesFor, statedRules } from "@okfmono/okf-index/rule-pages";
import { configureScope } from "@okfmono/okf-index/scope";
import { cleanUp, makeBundle, setIndex, tempDir } from "../../../test-support/helpers";

/** The rules of a bundle on its concepts, from the index. */

const NOW = new Date("2027-01-01T00:00:00Z");
const rule = (title: string, block: string, more = "") =>
  `---\ntype: OKF-Rule\ntitle: ${title}\n${more}x-okf-rule:\n${block}---\n`;
const recipe = (title: string, more = "", body = "Text.") =>
  `---\ntype: Recipe\ntitle: ${title}\n${more}---\n\n${body}\n`;

const KITCHEN = {
  "index.md": "# Kitchen\n",
  "rules/source.md": rule(
    "Recipe without a source",
    "  severity: error\n  for: { type: Recipe }\n  require:\n    - field: sources\n",
    "description: Every recipe names a source.\n",
  ),
  "rules/ingredient.md": rule(
    "No ingredient",
    "  severity: info\n  for: { type: Rezept }\n  require:\n    - links-to: Ingredient\n",
  ),
  "rules/broken.md": rule("Broken", "  severity: info\n"),
  "recipe.md": "---\ntype: OKF-Typedef\ntitle: Recipe\nx-okf-aliases: [Rezept]\n---\n",
  "salt.md": "---\ntype: Ingredient\ntitle: Salt\n---\n",
  "good.md": recipe("Good", "sources:\n  - { id: a, title: Book }\n", "With [salt](salt.md)."),
  "bad.md": recipe("Bad"),
  "alt.md": "---\ntype: Rezept\ntitle: Alt\n---\n\nWith [Good](good.md).\n",
};
const OTHER = { "index.md": "# Other\n", "bad.md": recipe("Bad") };
const THIRD = {
  "index.md": "# Third\n",
  "tags.md": rule("No tag", "  severity: warning\n  require:\n    - field: tags\n"),
  "bad.md": recipe("Bad"),
};

describe("the rules of a bundle", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("rule-pages");
    const roots = {
      kitchen: makeBundle(KITCHEN, "kitchen"),
      other: makeBundle(OTHER, "other"),
      third: makeBundle(THIRD, "third"),
    };
    restore = setIndex(dir, roots);
    buildIndex(
      Object.entries(roots).map(([name, root]) => ({
        name,
        directory: `local/${name}`,
        root,
        source: "",
        location: name,
        commit: null,
        rank: 0,
      })),
      path.join(dir, "index.sqlite"),
    );
  });
  afterEach(() => {
    configureScope(null);
    configureRules(null);
  });
  afterAll(() => {
    restore();
    cleanUp();
  });
  const share = (shared: string, exempt: string[] = []) =>
    configureRules(() => ({
      shared: (b) => b.slug === shared,
      exempt: (b) => exempt.includes(b.slug),
    }));
  const own = (slug: string) => bundleFindings(slug, NOW).filter((f) => f.own);

  it("find what is missing, under every name of a type, with the page of the rule", () => {
    expect(own("kitchen").map((f) => [f.file, f.code, f.severity, f.text])).toEqual([
      [
        "alt.md",
        "own:kitchen/rules/ingredient",
        "info",
        "No ingredient (links-to: Ingredient)",
      ],
      [
        "alt.md",
        "own:kitchen/rules/source",
        "error",
        "Every recipe names a source. (field: sources)",
      ],
      [
        "bad.md",
        "own:kitchen/rules/ingredient",
        "info",
        "No ingredient (links-to: Ingredient)",
      ],
      [
        "bad.md",
        "own:kitchen/rules/source",
        "error",
        "Every recipe names a source. (field: sources)",
      ],
    ]);
    expect(own("kitchen")[0].own).toEqual({
      title: "No ingredient",
      bundle: "kitchen",
      route: "rules/ingredient",
    });
  });

  it("count for their bundle alone, and a faulty one for none", () => {
    expect(own("other")).toEqual([]);
    expect(rulesFor("kitchen").map((r) => r.route)).toEqual([
      "rules/ingredient",
      "rules/source",
    ]);
  });

  it("count for every bundle when they are shared, before its own and not twice", () => {
    share("kitchen");
    const source = "own:kitchen/rules/source";
    const ingredient = "own:kitchen/rules/ingredient";
    expect(own("other").map((f) => [f.bundle, f.code, f.own?.bundle])).toEqual([
      // "Rezept" is another name of Recipe in the kitchen only.
      ["other", source, "kitchen"],
    ]);
    expect(rulesFor("third").map((r) => r.code)).toEqual([
      ingredient,
      source,
      "own:third/tags",
    ]);
    expect(rulesFor("kitchen").map((r) => r.code)).toEqual([ingredient, source]);
    expect(conformance(bundleFindings("other", NOW)).conformant).toBe(true);
    expect(statedRules().map((r) => r.code)).toEqual([ingredient, source, "own:third/tags"]);
  });

  it("leave out an exempt bundle, which keeps its own", () => {
    share("kitchen", ["other", "third"]);
    expect(rulesFor("other")).toEqual([]);
    expect(rulesFor("third").map((r) => r.code)).toEqual(["own:third/tags"]);
  });

  it("are nothing when shared from a bundle the reader does not see", () => {
    share("kitchen");
    configureScope(() => (b) => b.slug !== "kitchen");
    expect(own("other")).toEqual([]);
    expect(statedRules().map((r) => r.code)).toEqual(["own:third/tags"]);
  });

  it("do not decide conformance", () => {
    const all = bundleFindings("kitchen", NOW);
    expect(all.some((f) => f.own && f.severity === "error")).toBe(true);
    expect(conformance(all).conformant).toBe(true);
  });

  it("count on each page as in the list of the bundle", () => {
    const all = bundleFindings("kitchen", NOW);
    for (const p of listPages("kitchen")) {
      expect(countPageFindings(p, NOW), p.file).toBe(
        all.filter((f) => f.file === p.file).length,
      );
    }
  });

  it("are nothing for a reader who does not see the bundle", () => {
    configureScope(() => (b) => b.slug !== "kitchen");
    expect(rulesFor("kitchen")).toEqual([]);
    expect(own("kitchen")).toEqual([]);
  });
});
