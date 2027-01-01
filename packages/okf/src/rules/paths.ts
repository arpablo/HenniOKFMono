import type { RuleModule } from "./module.ts";

/** The paths of the front matter and of the text. `path-outside` and `path-hidden` concern links and images too. */
export const pathsRules = {
  id: "paths",
  at: "reading",
  rules: [
    {
      code: "path-unresolved",
      severity: "warning",
      source: "§6.2, §8.1",
      label: { en: "Path field without target", de: "Pfadfeld ohne Ziel" },
    },
    {
      code: "path-fallback",
      severity: "warning",
      source: "§6.2, §12.1",
      versions: ["0.3"],
      label: { en: "Path resolved from the root", de: "Pfad von der Wurzel aufgelöst" },
    },
    {
      code: "path-outside",
      severity: "warning",
      source: "§6",
      label: { en: "Path leaves the bundle", de: "Pfad verlässt das Bundle" },
    },
    {
      code: "path-hidden",
      severity: "warning",
      source: "§3.2(4)",
      label: { en: "Path into a hidden folder", de: "Pfad in einen versteckten Ordner" },
    },
  ],
} as const satisfies RuleModule;
