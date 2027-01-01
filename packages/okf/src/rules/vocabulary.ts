import type { RuleModule } from "./module.ts";

/** The definitions of types and tags (`vocabulary.ts`). */
export const vocabularyRules = {
  id: "vocabulary",
  at: "bundle",
  extension: "vocabulary",
  rules: [
    {
      code: "vocabulary-aliases",
      severity: "warning",
      source: "OKF-Typedef",
      label: {
        en: "Aliases that are no list of names",
        de: "Aliase, die keine Liste von Namen sind",
      },
    },
    {
      code: "vocabulary-duplicate",
      severity: "warning",
      source: "OKF-Typedef",
      label: { en: "Type or tag defined twice", de: "Typ oder Tag doppelt definiert" },
    },
  ],
} as const satisfies RuleModule;
