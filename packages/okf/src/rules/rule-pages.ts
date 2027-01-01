import type { RuleModule } from "./module.ts";

/** The rules a bundle states in pages of its own (`rule-pages.ts`). */
export const rulePagesRules = {
  id: "rule-pages",
  at: "bundle",
  extension: "rules",
  rules: [
    {
      code: "rule-invalid",
      severity: "warning",
      source: "OKF-Rule",
      label: { en: "Rule that cannot be applied", de: "Regel, die nicht anwendbar ist" },
    },
  ],
} as const satisfies RuleModule;
