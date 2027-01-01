import type { RuleModule } from "./module.ts";

/** The concepts of the type `Attested Computation`. */
export const computationsRules = {
  id: "computations",
  at: "reading",
  rules: [
    {
      code: "runtime-missing",
      severity: "warning",
      source: "§10.2",
      label: { en: "Computation without runtime", de: "Berechnung ohne Laufzeit" },
    },
    {
      code: "computation-missing",
      severity: "warning",
      source: "§10.3",
      label: { en: "Computation missing", de: "Berechnung fehlt" },
    },
    {
      code: "computation-twice",
      severity: "warning",
      source: "§10.3",
      label: { en: "Computation given twice", de: "Berechnung doppelt angegeben" },
    },
    {
      code: "computation-blocks",
      severity: "warning",
      source: "§10.3",
      label: { en: "Several computation blocks", de: "Mehrere Berechnungsblöcke" },
    },
    {
      code: "attester-missing",
      severity: "info",
      source: "§10.2",
      label: { en: "Computation without attester", de: "Berechnung ohne Prüfer" },
    },
  ],
} as const satisfies RuleModule;
