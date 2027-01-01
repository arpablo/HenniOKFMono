import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { EXTENSIONS } from "@okfmono/okf/extensions";
import { RULES, RULE_MODULES, codeUnder, ruleLabels, rulesByCode } from "@okfmono/okf/rules";
import { RULE_TIMES, type RuleModule } from "@okfmono/okf/rules/module";

/** The register of the rules. */
describe("the register of the rules", () => {
  const modules: readonly RuleModule[] = RULE_MODULES;

  it("holds every module of the folder once", () => {
    const files = fs
      .readdirSync(new URL("../src/rules", import.meta.url))
      .map((f) => f.replace(/\.ts$/, ""))
      .filter((f) => f !== "module");
    expect(modules.map((m) => m.id).sort()).toEqual(files.sort());
    for (const m of modules) {
      expect(m.rules.length, m.id).toBeGreaterThan(0);
      expect(RULE_TIMES, m.id).toContain(m.at);
    }
  });

  it("refuses a code that two rules have", () => {
    const [first] = modules;
    expect(() => rulesByCode([first, { ...first, id: "again" }])).toThrow(
      `Two rules have the code "${first.rules[0].code}".`,
    );
  });

  it("gives the codes of an extension its prefix, and no other code", () => {
    for (const m of modules) {
      const own = EXTENSIONS.find((e) => e.id === m.extension);
      if (m.extension) expect(own?.findings, m.id).toBeTruthy();
      for (const { code } of m.rules) {
        const prefix = EXTENSIONS.find((e) => e.findings && code.startsWith(e.findings));
        expect(prefix?.id, code).toBe(own?.id);
      }
    }
  });

  it("names every rule in both languages", () => {
    expect(ruleLabels("en")["log-order"]).toBe("Log not newest first");
    for (const rule of Object.values(RULES)) {
      expect(rule.label.en.trim(), rule.code).not.toBe("");
      expect(rule.label.de.trim(), rule.code).not.toBe("");
    }
  });

  it("knows which code a finding has under a version of OKF", () => {
    expect(codeUnder("0.3", "not-a-concept")).toBe("not-a-concept");
    expect(codeUnder("0.2", "not-a-concept")).toBe("type-required");
    expect(codeUnder("0.1", "path-fallback")).toBeNull();
    expect(codeUnder("0.1", "log-date")).toBe("log-date");
    for (const { code, replaces } of Object.values(RULES)) {
      if (replaces) expect(Object.keys(RULES), code).toContain(replaces);
    }
  });
});
