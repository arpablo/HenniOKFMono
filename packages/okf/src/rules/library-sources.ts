import type { RuleModule } from "./module.ts";

/** The sources of a library; `@okfmono/okf-sources` reports them. */
export const librarySourcesRules = {
  id: "library-sources",
  at: "source",
  rules: [
    {
      code: "sources-file",
      severity: "error",
      source: "application",
      label: { en: "List of sources faulty", de: "Liste der Quellen fehlerhaft" },
    },
    {
      code: "source-fetch",
      severity: "error",
      source: "application",
      label: { en: "Source not fetched", de: "Quelle nicht geholt" },
    },
    {
      code: "source-empty",
      severity: "warning",
      source: "application",
      label: { en: "Source without bundle", de: "Quelle ohne Bundle" },
    },
  ],
} as const satisfies RuleModule;
