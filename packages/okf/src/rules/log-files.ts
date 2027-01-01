import type { RuleModule } from "./module.ts";

/** The `log.md` of a bundle and of its folders. */
export const logFilesRules = {
  id: "log-files",
  at: "bundle",
  rules: [
    {
      code: "log-front-matter",
      severity: "error",
      source: "§9, §11.1(2)",
      conformance: true,
      versions: ["0.3"],
      label: { en: "Log with front matter", de: "Log mit Kopf" },
    },
    {
      code: "log-date",
      severity: "error",
      source: "§9, §11.1(2)",
      conformance: true,
      label: { en: "Log date not readable", de: "Datum im Log nicht lesbar" },
    },
    {
      code: "log-order",
      severity: "warning",
      source: "§9",
      label: { en: "Log not newest first", de: "Log nicht neueste zuerst" },
    },
  ],
} as const satisfies RuleModule;
