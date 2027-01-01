import type { RuleModule } from "./module.ts";

/** What kind of page a Markdown file is: whether its front matter can be read and whether it is a concept. */
export const pagesRules = {
  id: "pages",
  at: "reading",
  rules: [
    {
      code: "front-matter",
      severity: "error",
      source: "§4, §11.1(1)",
      conformance: true,
      label: { en: "Front matter not readable", de: "Kopf nicht lesbar" },
    },
    {
      code: "not-a-concept",
      severity: "warning",
      source: "§3.2(2)",
      versions: ["0.3"],
      label: { en: "Not an OKF concept", de: "Kein OKF-Konzept" },
    },
    {
      code: "type-required",
      severity: "error",
      source: "OKF 0.2 §11, OKF 0.1 §9",
      conformance: true,
      versions: ["0.1", "0.2"],
      replaces: "not-a-concept",
      label: { en: "File without a type", de: "Datei ohne Typ" },
    },
  ],
} as const satisfies RuleModule;
