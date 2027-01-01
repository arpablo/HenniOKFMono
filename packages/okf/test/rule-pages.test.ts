import { afterAll, describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { extensionSet } from "@okfmono/okf/extensions";
import { conformance, countBySeverity, ownCode } from "@okfmono/okf/findings";
import {
  type RuledPage,
  fieldEntries,
  readRule,
  ruleConcerns,
  unmetConditions,
} from "@okfmono/okf/rule-pages";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

/** The rules a bundle states itself: what a block says, and what it finds on a page. */

const rule = (require: unknown[], about?: unknown) => {
  const { rule, problems } = readRule({
    severity: "warning",
    ...(about !== undefined && { for: about }),
    require,
  });
  expect(problems).toEqual([]);
  return rule!;
};
const page = (frontMatter: Record<string, unknown> = {}, more: Partial<RuledPage> = {}) => ({
  file: "recipes/soup.md",
  type: "Recipe",
  tags: ["soup"],
  frontMatter,
  linkedTypes: [],
  ...more,
});

describe("the conditions of a rule", () => {
  it.each([
    ["field", { field: "author" }, { author: "Ann" }, { author: " " }],
    ["field, a list", { field: "sources" }, { sources: [{ id: "a" }] }, { sources: [] }],
    ["field, nested", { field: "generated.by" }, { generated: { by: "x" } }, { generated: {} }],
    ["min", { field: "sources", min: 2 }, { sources: ["a", "b"] }, { sources: ["a"] }],
    ["min: 0", { field: "x", min: 0, "one-of": ["a"] }, {}, { x: "b" }],
    ["max", { field: "tags", max: 1 }, { tags: ["a"] }, { tags: ["a", "b"] }],
    ["max: 0", { field: "draft", min: 0, max: 0 }, {}, { draft: true }],
    ["one-of", { field: "level", "one-of": ["easy", 2] }, { level: 2 }, { level: "hard" }],
    ["one-of, a list", { field: "l", "one-of": ["a"] }, { l: ["a"] }, { l: ["a", "b"] }],
  ])("%s holds on one page and not on another", (_, condition, good, bad) => {
    const r = rule([condition]);
    expect(unmetConditions(r, page(good))).toEqual([]);
    expect(unmetConditions(r, page(bad))).toHaveLength(1);
  });

  it("links-to holds with a link to a concept of the type, also by its other name", () => {
    const r = rule([{ "links-to": "Ingredient" }]);
    expect(unmetConditions(r, page({}, { linkedTypes: ["ingredient"] }))).toEqual([]);
    expect(unmetConditions(r, page({}, { linkedTypes: ["Tool"] }))).toEqual([
      "links-to: Ingredient",
    ]);
    const nameOf = (_: string, raw: string) => (raw === "Zutat" ? "Ingredient" : raw);
    expect(unmetConditions(r, page({}, { linkedTypes: ["Zutat"] }), nameOf)).toEqual([]);
  });

  it("hold together, and the text names those that do not", () => {
    const r = rule([{ field: "a" }, { field: "b", min: 1, max: 2 }, { field: "c" }]);
    expect(unmetConditions(r, page({ a: 1 }))).toEqual([
      "field: b, min: 1, max: 2",
      "field: c",
    ]);
  });

  it("take a name with a dot as a key first, and read through lists", () => {
    expect(fieldEntries({ "a.b": 1, a: { b: 2 } }, "a.b")).toEqual([1]);
    expect(fieldEntries({ s: [{ t: "x" }, {}, { t: "y" }] }, "s.t")).toEqual(["x", "y"]);
    expect(fieldEntries({ a: false }, "a")).toEqual([false]);
    expect(fieldEntries({}, "constructor")).toEqual([]);
  });
});

describe("the concepts a rule is about", () => {
  it.each([
    ["type", { type: "recipe" }, { type: "Tool" }],
    ["tag", { tag: "Soup" }, { tags: ["cake"] }],
    ["folder", { folder: "/recipes/" }, { file: "recipes-old/soup.md" }],
  ])("have the %s in common", (_, about, other) => {
    const r = rule([{ field: "a" }], about);
    expect(ruleConcerns(r, page())).toBe(true);
    expect(ruleConcerns(r, page({}, other))).toBe(false);
  });

  it("are all without for, and share every part with several", () => {
    expect(ruleConcerns(rule([{ field: "a" }]), page({}, { type: null }))).toBe(true);
    const both = rule([{ field: "a" }], { type: "Recipe", tag: "cake" });
    expect(ruleConcerns(both, page())).toBe(false);
    const deep = page({}, { file: "recipes/warm/soup.md" });
    expect(ruleConcerns(rule([{ field: "a" }], { folder: "recipes" }), deep)).toBe(true);
  });

  it("include those under another name of the vocabulary", () => {
    const nameOf = (_: string, raw: string) => (raw === "Rezept" ? "Recipe" : raw);
    const r = rule([{ field: "a" }], { type: "Rezept" });
    expect(ruleConcerns(r, page(), nameOf)).toBe(true);
  });
});

describe("a faulty rule", () => {
  const require = [{ field: "a" }];
  it.each([
    [undefined, "missing or no mapping"],
    [{ require }, "severity is one of error, warning, info"],
    [{ severity: "serious", require }, "severity is one of"],
    [{ severity: "info", require, when: 1 }, 'unknown key "when"'],
    [{ severity: "info" }, "require is a list"],
    [{ severity: "info", require: [] }, "require is a list"],
    [{ severity: "info", require, for: {} }, "for is a mapping"],
    [{ severity: "info", require, for: { type: ["a"] } }, "for.type names one type"],
    [{ severity: "info", require, for: { folder: "/" } }, "for.folder names one folder"],
    [{ severity: "info", require, for: { title: "a" } }, 'unknown key "title"'],
    [{ severity: "info", require: ["a"] }, "either field or links-to"],
    [{ severity: "info", require: [{ min: 1 }] }, "either field or links-to"],
    [{ severity: "info", require: [{ field: "a", "links-to": "b" }] }, "either field or"],
    [{ severity: "info", require: [{ field: "a", mim: 1 }] }, 'unknown key "mim"'],
    [{ severity: "info", require: [{ field: "a", min: -1 }] }, "min is a whole number"],
    [{ severity: "info", require: [{ field: "a", max: "2" }] }, "max is a whole number"],
    [
      { severity: "info", require: [{ field: "a", max: 0 }] },
      "max is less than min, which is 1",
    ],
    [{ severity: "info", require: [{ field: "a", "one-of": [] }] }, "one-of is a list"],
    [{ severity: "info", require: [{ "links-to": "b", min: 2 }] }, 'unknown key "min"'],
  ])("is not applied: %j", (block, problem) => {
    const read = readRule(block);
    expect(read.rule).toBeNull();
    expect(read.problems.join(" ")).toContain(problem);
  });

  it("is a finding of its page, unless the extension is off", () => {
    const root = makeBundle({
      "index.md": "# A\n\n* [R](r.md)\n* [S](s.md)\n",
      "r.md": "---\ntype: okf-rule\ntitle: R\nx-okf-rule: { severity: info }\n---\n",
      "s.md": "---\ntype: Note\ntitle: S\nx-okf-rule: 7\n---\n",
    });
    const invalid = (on?: string[]) =>
      readBundle(root, "a", on ? { extensions: extensionSet(on) } : {}).findings.filter(
        (f) => f.code === "rule-invalid",
      );
    expect(invalid().map((f) => f.file)).toEqual(["r.md"]);
    expect(invalid(["maps"])).toEqual([]);
  });
  afterAll(cleanUp);
});

describe("the findings of a rule", () => {
  it("count with their severity and never decide conformance", () => {
    const findings = [
      { code: ownCode("a", "r"), severity: "error" as const },
      { code: "link-broken" as const },
    ];
    expect(countBySeverity(findings).error).toBe(1);
    expect(conformance(findings)).toEqual({ conformant: true, errors: 0 });
  });
});
