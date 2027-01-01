import type { RuleModule } from "./module.ts";

/** The hazards of a bundle (`hazards.ts`). */
export const hazardsRules = {
  id: "hazards",
  at: "bundle",
  extension: "hazards",
  rules: [
    {
      code: "hazard-block",
      severity: "info",
      source: "OKF-Hazard",
      label: {
        en: "Hazard block with an unknown key",
        de: "Gefahrenblock mit unbekanntem Schlüssel",
      },
    },
    {
      code: "hazard-level",
      severity: "warning",
      source: "OKF-Hazard",
      label: { en: "Hazard without a level", de: "Gefahrenhinweis ohne Stufe" },
    },
    {
      code: "hazard-image",
      severity: "warning",
      source: "OKF-Hazard",
      label: { en: "Hazard image not found", de: "Bild des Gefahrenhinweises nicht gefunden" },
    },
  ],
} as const satisfies RuleModule;
