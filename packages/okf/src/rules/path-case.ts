import type { RuleModule } from "./module.ts";

/** Paths that collide on a file system that ignores case. */
export const pathCaseRules = {
  id: "path-case",
  at: "bundle",
  rules: [
    {
      code: "path-case-clash",
      severity: "warning",
      source: "§6",
      label: {
        en: "Paths differ only by case",
        de: "Pfade unterscheiden sich nur in der Schreibung",
      },
    },
  ],
} as const satisfies RuleModule;
