import type { RuleModule } from "./module.ts";

/** The review date of a concept, which passes without a new reading. */
export const reviewRules = {
  id: "review",
  at: "now",
  rules: [
    {
      code: "stale",
      severity: "info",
      source: "§5.5",
      label: { en: "Due for review", de: "Zur Überprüfung fällig" },
    },
  ],
} as const satisfies RuleModule;
