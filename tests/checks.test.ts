import path from "node:path";
import { describe, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { BUNDLE_CHECKS } from "@okfmono/okf/checks";
import type { CheckModule } from "@okfmono/okf/checks/module";
import { RULE_MODULES } from "@okfmono/okf/rules";
import type { RuleModule } from "@okfmono/okf/rules/module";
import { scpModule } from "@okfmono/okf-scp/scp";

/** The checks of the modules of rules that look at a bundle that was read. */
const CHECKS = [...BUNDLE_CHECKS, scpModule];

describe("the checks of a bundle", () => {
  it("are one for every module of rules with at: bundle, and no other", () => {
    const modules: readonly RuleModule[] = RULE_MODULES;
    const expected = modules.filter((m) => m.at === "bundle").map((m) => m.id);
    expect(CHECKS.map((c) => c.rules.id).sort()).toEqual(expected.sort());
  });

  it("report only codes of their module and those they name", () => {
    const reported = new Map<string, Set<string>>();
    const watched = ({ rules, also, check }: CheckModule): CheckModule => ({
      rules,
      also,
      check: (bundle, report) =>
        check(bundle, (code, ...rest) => {
          reported.set(rules.id, (reported.get(rules.id) ?? new Set()).add(code));
          report(code, ...rest);
        }),
    });
    for (const name of ["faulty-okf", "faulty-scp"]) {
      readBundle(path.join(import.meta.dirname, "../faulty-examples", name), name, {
        modules: CHECKS.map(watched),
      });
    }
    for (const { rules, also } of CHECKS) {
      const own = [...rules.rules.map((r) => r.code), ...also];
      for (const code of reported.get(rules.id) ?? []) expect(own, rules.id).toContain(code);
    }
    expect(reported.get("links")).toContain("path-outside");
    expect(reported.size).toBeGreaterThan(5);
  });
});
