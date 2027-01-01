import type { RuleModule } from "./module.ts";

/** The sources a concept names in `sources`. */
export const conceptSourcesRules = {
  id: "concept-sources",
  at: "reading",
  rules: [
    {
      code: "source-id-duplicate",
      severity: "warning",
      source: "§5.1",
      label: { en: "Source identifier twice", de: "Kennung einer Quelle doppelt" },
    },
    {
      code: "usage-window-missing",
      severity: "warning",
      source: "§5.1",
      label: { en: "Usage without window", de: "Nutzung ohne Zeitraum" },
    },
  ],
} as const satisfies RuleModule;
