import type { RuleModule } from "./module.ts";

/** The maps of a bundle (`maps.ts`). */
export const mapsRules = {
  id: "maps",
  at: "bundle",
  extension: "maps",
  rules: [
    {
      code: "map-empty",
      severity: "warning",
      source: "OKF-Map",
      label: { en: "Map without structure", de: "Map ohne Struktur" },
    },
    {
      code: "map-entry",
      severity: "warning",
      source: "OKF-Map",
      label: { en: "Map entry without target", de: "Map-Eintrag ohne Ziel" },
    },
    {
      code: "map-cycle",
      severity: "warning",
      source: "OKF-Map",
      label: { en: "Maps in a cycle", de: "Maps im Kreis" },
    },
  ],
} as const satisfies RuleModule;
