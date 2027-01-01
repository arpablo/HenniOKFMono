import type { RuleModule } from "./module.ts";

/** The embeds of a bundle (`embeds.ts`). */
export const embedsRules = {
  id: "embeds",
  at: "bundle",
  extension: "embeds",
  rules: [
    {
      code: "embed-inline",
      severity: "warning",
      source: "Embeds",
      label: { en: "Embed in running text", de: "Einbettung im Fließtext" },
    },
    {
      code: "embed-target",
      severity: "warning",
      source: "Embeds",
      label: { en: "Embed leads to no concept", de: "Einbettung führt zu keinem Konzept" },
    },
    {
      code: "embed-section",
      severity: "warning",
      source: "Embeds",
      label: { en: "Embedded section not found", de: "Eingebetteter Abschnitt nicht gefunden" },
    },
    {
      code: "embed-cycle",
      severity: "warning",
      source: "Embeds",
      label: { en: "Embeds in a cycle", de: "Einbettungen im Kreis" },
    },
    {
      code: "embed-depth",
      severity: "warning",
      source: "Embeds",
      label: { en: "Embeds nested too deep", de: "Einbettungen zu tief verschachtelt" },
    },
  ],
} as const satisfies RuleModule;
