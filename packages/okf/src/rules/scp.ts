import type { RuleModule } from "./module.ts";

/** The OKF Structured Concept Profile in one bundle; `@okfmono/okf-scp` checks it. */
export const scpRules = {
  id: "scp",
  at: "bundle",
  extension: "scp",
  rules: [
    {
      code: "scp-not-mapping",
      severity: "error",
      source: "SCP 0.2",
      label: { en: "Profile block not readable", de: "Profilblock nicht lesbar" },
    },
    {
      code: "scp-key-unknown",
      severity: "info",
      source: "SCP 0.2",
      label: { en: "Profile key unknown", de: "Profilschlüssel unbekannt" },
    },
    {
      code: "scp-version-unknown",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Profile version unknown", de: "Profilversion unbekannt" },
    },
    {
      code: "scp-id-invalid",
      severity: "error",
      source: "SCP 0.2",
      label: { en: "Concept id not a URN", de: "Konzept-ID keine URN" },
    },
    {
      code: "scp-id-duplicate",
      severity: "error",
      source: "SCP 0.2",
      label: { en: "Concept id twice", de: "Konzept-ID doppelt" },
    },
    {
      code: "scp-id-outside",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Concept id outside a concept", de: "Konzept-ID außerhalb eines Konzepts" },
    },
    {
      code: "scp-revision-invalid",
      severity: "error",
      source: "SCP 0.2",
      label: { en: "Revision not readable", de: "Revision nicht lesbar" },
    },
    {
      code: "scp-lang-invalid",
      severity: "error",
      source: "SCP 0.2",
      label: { en: "Language not readable", de: "Sprache nicht lesbar" },
    },
    {
      code: "scp-role-retired",
      severity: "info",
      source: "SCP 0.2",
      label: {
        en: "Role no longer part of the profile",
        de: "Rolle nicht mehr Teil des Profils",
      },
    },
    {
      code: "scp-relation-shape",
      severity: "error",
      source: "SCP 0.2",
      label: { en: "Relations not readable", de: "Relationen nicht lesbar" },
    },
    {
      code: "scp-relation-unknown",
      severity: "info",
      source: "SCP 0.2",
      label: { en: "Relation type unknown", de: "Relationstyp unbekannt" },
    },
    {
      code: "scp-relation-target",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Relation without target", de: "Relation ohne Ziel" },
    },
    {
      code: "scp-hazard-target",
      severity: "info",
      source: "SCP 0.2",
      label: {
        en: "Hazard relation to a page of another type",
        de: "Gefahren-Relation zu einer Seite anderen Typs",
      },
    },
    {
      code: "scp-embed-language",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Embed in another language", de: "Einbettung in anderer Sprache" },
    },
    {
      code: "scp-relation-cycle",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Relations in a cycle", de: "Relationen im Kreis" },
    },
    {
      code: "scp-relation-superseded",
      severity: "warning",
      source: "SCP 0.2",
      label: { en: "Replacement named twice", de: "Ersatz doppelt benannt" },
    },
  ],
} as const satisfies RuleModule;
