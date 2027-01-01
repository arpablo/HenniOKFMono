import type { RuleModule } from "./module.ts";

/** The values of the front matter that are not written as OKF asks for. */
export const valuesRules = {
  id: "values",
  at: "reading",
  rules: [
    {
      code: "value-unquoted",
      severity: "warning",
      source: "§4",
      label: { en: "Value not quoted", de: "Wert nicht in Anführungszeichen" },
    },
    {
      code: "legacy-key",
      severity: "warning",
      source: "§12.1, B.1",
      label: { en: "Key of an earlier version", de: "Schlüssel einer früheren Version" },
    },
    {
      code: "tags-scalar",
      severity: "warning",
      source: "§4.1, §11.2(2)",
      label: { en: "Tags not a list", de: "Tags keine Liste" },
    },
    {
      code: "entry-incomplete",
      severity: "warning",
      source: "§11.2(3)",
      label: { en: "Entry incomplete", de: "Eintrag unvollständig" },
    },
    {
      code: "value-unknown",
      severity: "warning",
      source: "§11.2(4), §5.4",
      label: { en: "Value outside its vocabulary", de: "Wert außerhalb des Vokabulars" },
    },
    {
      code: "timestamp-malformed",
      severity: "warning",
      source: "§5",
      label: { en: "Time not readable", de: "Zeit nicht lesbar" },
    },
    {
      code: "timestamp-date-only",
      severity: "warning",
      source: "§5",
      label: { en: "Time without time of day", de: "Zeit ohne Uhrzeit" },
    },
    {
      code: "actor-malformed",
      severity: "warning",
      source: "§7",
      label: { en: "Actor not readable", de: "Akteur nicht lesbar" },
    },
    {
      code: "extension-unprefixed",
      severity: "info",
      source: "§4.1",
      versions: ["0.3"],
      label: { en: "Extension key without x-", de: "Erweiterungsschlüssel ohne x-" },
    },
  ],
} as const satisfies RuleModule;
