import { type ExtensionType, extensionType } from "./extension-types.ts";

/**
 * The register of the extensions: what a reader does beyond plain OKF, each
 * part with a name, so that an application can switch it on and off.
 *
 * - `maps`: concepts of the type `OKF-Map` as structures of a bundle.
 * - `skills`: concepts of the types `OKF-Skill` and `OKF-Plugin`, offered to
 *   agents as plugins.
 * - `hazards`: concepts of the type `OKF-Hazard` with the block
 *   `x-okf-hazard`, safety messages shown as boxes, and the blocks `warning`
 *   in the text of a page.
 * - `embeds`: a link with the title `embed` that stands alone in its
 *   paragraph takes in the text of the concept it leads to (`embeds.ts`).
 * - `vocabulary`: concepts of the types `OKF-Typedef` and `OKF-Tagdef`, which
 *   say what a type or a tag means and which other names it has
 *   (`vocabulary.ts`).
 * - `rules`: concepts of the type `OKF-Rule` with the block `x-okf-rule`, which
 *   say what the concepts of their bundle need (`rule-pages.ts`).
 * - `scp`: the OKF Structured Concept Profile, the block `x-okf-scp` with
 *   concept ids, revisions, languages and relations.
 *
 * An extension that is off leaves no trace: its pages are ordinary concepts
 * with a type the reader does not know, its keys ordinary extension keys,
 * and none of its findings is reported. Without a set every extension is on.
 */
export const EXTENSION_IDS = [
  "maps",
  "skills",
  "hazards",
  "embeds",
  "vocabulary",
  "rules",
  "scp",
] as const;

export type ExtensionId = (typeof EXTENSION_IDS)[number];

export type Extension = {
  id: ExtensionId;
  /** The types of concepts it knows. */
  types: readonly ExtensionType[];
  /** The key of the front matter it reads, or null. */
  key: string | null;
  /** How the codes of its findings begin, or null when it reports none. */
  findings: string | null;
};

export const EXTENSIONS: readonly Extension[] = [
  { id: "maps", types: ["map"], key: null, findings: "map-" },
  { id: "skills", types: ["skill", "plugin"], key: null, findings: null },
  { id: "hazards", types: ["hazard"], key: "x-okf-hazard", findings: "hazard-" },
  { id: "embeds", types: [], key: null, findings: "embed-" },
  {
    id: "vocabulary",
    types: ["typedef", "tagdef"],
    key: "x-okf-aliases",
    findings: "vocabulary-",
  },
  { id: "rules", types: ["rule"], key: "x-okf-rule", findings: "rule-" },
  { id: "scp", types: [], key: "x-okf-scp", findings: "scp-" },
];

/** The extensions that are on. */
export type ExtensionSet = ReadonlySet<ExtensionId>;

export const ALL_EXTENSIONS: ExtensionSet = new Set(EXTENSION_IDS);

export function isExtensionId(value: unknown): value is ExtensionId {
  return EXTENSION_IDS.includes(value as ExtensionId);
}

/** The set from a list of ids as stored; what is no id of an extension is left out. */
export function extensionSet(ids: readonly unknown[]): ExtensionSet {
  return new Set(ids.filter(isExtensionId));
}

/** The set as a list, in the order of the register. */
export function extensionList(on: ExtensionSet): ExtensionId[] {
  return EXTENSION_IDS.filter((id) => on.has(id));
}

/** The extension a type of concept belongs to. */
export function extensionOfType(kind: ExtensionType): ExtensionId {
  return EXTENSIONS.find((e) => e.types.includes(kind))!.id;
}

/** What a `type` makes of a concept while the extension of that type is on, else null. */
export function activeType(type: unknown, on: ExtensionSet): ExtensionType | null {
  const kind = extensionType(type);
  return kind && on.has(extensionOfType(kind)) ? kind : null;
}
