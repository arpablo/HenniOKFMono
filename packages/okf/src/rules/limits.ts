import type { RuleModule } from "./module.ts";

/** The limits of the reader, `BUNDLE_LIMITS` of `bundle.ts`. */
export const limitsRules = {
  id: "limits",
  at: "reading",
  rules: [
    {
      code: "bundle-size",
      severity: "error",
      source: "application",
      label: { en: "Bundle too large", de: "Bundle zu groß" },
    },
  ],
} as const satisfies RuleModule;
