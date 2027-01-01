import type { RuleModule } from "./module.ts";

/** The bundles of a library beside each other; `@okfmono/okf-index` checks them. */
export const libraryRules = {
  id: "library",
  at: "library",
  rules: [
    {
      code: "bundle-duplicate",
      severity: "warning",
      source: "application",
      label: { en: "Bundle twice", de: "Bundle doppelt" },
    },
  ],
} as const satisfies RuleModule;
