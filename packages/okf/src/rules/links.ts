import type { RuleModule } from "./module.ts";

/** The links and images in the text of a page. */
export const linksRules = {
  id: "links",
  at: "bundle",
  rules: [
    {
      code: "link-broken",
      severity: "info",
      source: "§6.1",
      label: {
        en: "Link to a page not written yet",
        de: "Verweis auf eine noch nicht geschriebene Seite",
      },
    },
    {
      code: "link-scheme",
      severity: "info",
      source: "§6(1)",
      label: { en: "Link with another scheme", de: "Verweis mit anderem Schema" },
    },
    {
      code: "media-missing",
      severity: "warning",
      source: "§3.2(3)",
      label: { en: "File missing", de: "Datei fehlt" },
    },
    {
      code: "media-type",
      severity: "info",
      source: "§3.2(3)",
      label: { en: "File of a type not served", de: "Datei eines nicht ausgelieferten Typs" },
    },
  ],
} as const satisfies RuleModule;
