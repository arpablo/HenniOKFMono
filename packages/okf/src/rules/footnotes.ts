import type { RuleModule } from "./module.ts";

/** Footnotes that name a source of the concept. */
export const footnotesRules = {
  id: "footnotes",
  at: "bundle",
  rules: [
    {
      code: "footnote-source",
      severity: "info",
      source: "§4.2, §5.1",
      label: { en: "Footnote without source", de: "Fußnote ohne Quelle" },
    },
  ],
} as const satisfies RuleModule;
