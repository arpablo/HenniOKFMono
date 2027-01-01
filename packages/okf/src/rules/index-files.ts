import type { RuleModule } from "./module.ts";

/** The `index.md` of a bundle and of its folders. */
export const indexFilesRules = {
  id: "index-files",
  at: "bundle",
  rules: [
    {
      code: "index-missing",
      severity: "warning",
      source: "§8.1, §11.2",
      label: { en: "Bundle without root index", de: "Bundle ohne Wurzel-Index" },
    },
    {
      code: "index-front-matter",
      severity: "error",
      source: "§8, §11.1(2)",
      conformance: true,
      label: { en: "Index with front matter", de: "Index mit Kopf" },
    },
    {
      code: "root-index-keys",
      severity: "error",
      source: "OKF 0.2 §8, OKF 0.1 §11",
      conformance: true,
      versions: ["0.1", "0.2"],
      label: {
        en: "Root index with keys of a later version",
        de: "Oberster Index mit Schlüsseln einer späteren Version",
      },
    },
  ],
} as const satisfies RuleModule;
