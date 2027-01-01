import type { RuleModule } from "./module.ts";

/** Status, replacement and review of a concept. */
export const lifecycleRules = {
  id: "lifecycle",
  at: "reading",
  rules: [
    {
      code: "superseded-not-deprecated",
      severity: "warning",
      source: "§5.4",
      label: { en: "Replacement without deprecation", de: "Ersatz ohne Abkündigung" },
    },
    {
      code: "verification-outdated",
      severity: "info",
      source: "§5.3",
      label: { en: "No current verification", de: "Keine aktuelle Prüfung" },
    },
  ],
} as const satisfies RuleModule;
