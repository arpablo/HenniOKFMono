import type { RuleModule } from "./module.ts";

/** The version of OKF a bundle declares in its root `index.md`. */
export const versionRules = {
  id: "version",
  at: "reading",
  rules: [
    {
      code: "okf-version-missing",
      severity: "warning",
      source: "§8.1",
      label: { en: "OKF version not declared", de: "OKF-Version nicht angegeben" },
    },
    {
      code: "okf-version-unknown",
      severity: "info",
      source: "§12",
      label: { en: "OKF version unknown", de: "OKF-Version unbekannt" },
    },
  ],
} as const satisfies RuleModule;
