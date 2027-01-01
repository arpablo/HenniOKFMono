/**
 * The types the extensions of a viewer know: a concept whose `type` is one
 * of these names is a map, a skill, a plugin, a hazard, the definition of a
 * type or a tag, or a rule. OKF leaves `type` free, so a reader that does not know the names shows such a page as any other. The
 * names are compared without regard to case. No profile is needed.
 */
export const EXTENSION_TYPES = {
  map: "OKF-Map",
  skill: "OKF-Skill",
  plugin: "OKF-Plugin",
  hazard: "OKF-Hazard",
  typedef: "OKF-Typedef",
  tagdef: "OKF-Tagdef",
  rule: "OKF-Rule",
} as const;

export type ExtensionType = keyof typeof EXTENSION_TYPES;

const BY_NAME = new Map<string, ExtensionType>(
  (Object.entries(EXTENSION_TYPES) as [ExtensionType, string][]).map(([kind, name]) => [
    name.toLowerCase(),
    kind,
  ]),
);

/** What a `type` makes of a concept for the extensions, or null for any other type. */
export function extensionType(type: unknown): ExtensionType | null {
  return typeof type === "string" ? (BY_NAME.get(type.trim().toLowerCase()) ?? null) : null;
}
