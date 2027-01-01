import type { RuleModule } from "./module.ts";

/** The rules of the profile across bundles and readings; `@okfmono/okf-index` checks them. */
export const scpLibraryRules = {
  id: "scp-library",
  at: "library",
  extension: "scp",
  rules: [
    {
      code: "scp-revision-diverged",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Copies differ", de: "Kopien weichen ab" },
    },
    {
      code: "scp-revision-decreased",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Revision went down", de: "Revision gesunken" },
    },
    {
      code: "scp-translation-outdated",
      severity: "info",
      source: "SCP 0.2",
      label: { en: "Translation outdated", de: "Übersetzung veraltet" },
    },
  ],
} as const satisfies RuleModule;
