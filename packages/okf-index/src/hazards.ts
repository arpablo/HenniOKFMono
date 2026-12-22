import { EXTENSION_TYPES } from "@okfmono/okf/extension-types";
import { type HazardLevel, hazardLevel, hazardRank } from "@okfmono/okf/hazards";
import { pageRelations } from "./profile.ts";
import { extensionOn, openIndex } from "./read.ts";

/**
 * The hazards in the index: the concepts of the type `OKF-Hazard` and the
 * pages they belong to. A page is joined with a hazard in two ways. Under
 * the OKF Structured Concept Profile the relation `has-hazard` names it,
 * from either end, also across bundles. Without the profile a link in the
 * body of a concept to a hazard of its bundle does. A hazard is not
 * inherited: what a part has, the whole does not have by itself. While the
 * extension `hazards` is off, no page has a hazard.
 */

const SKIPPED = [EXTENSION_TYPES.hazard, EXTENSION_TYPES.map].map((t) => t.toLowerCase());

/** A hazard as a page shows it. */
export type HazardRow = {
  bundle: string;
  pageId: string;
  route: string;
  /** The title of the hazard: the kind of the danger. */
  title: string;
  description: string | null;
  level: HazardLevel | null;
  /** The images, files of the bundle of the hazard, or null. */
  sign: string | null;
  symbol: string | null;
  standard: string | null;
};

/** A page a hazard belongs to. */
export type HazardConcept = { bundle: string; pageId: string; route: string; title: string };

type Raw = {
  bundle: string;
  pageId: string;
  route: string;
  title: string;
  description: string | null;
  hazard_level: string | null;
  hazard_sign: string | null;
  hazard_symbol: string | null;
  hazard_standard: string | null;
};

const NAMES = [
  "bundle",
  "page_id AS pageId",
  "route",
  "title",
  "description",
  "hazard_level",
  "hazard_sign",
  "hazard_symbol",
  "hazard_standard",
];
const COLUMNS = NAMES.join(", ");
const PAGE_COLUMNS = NAMES.map((n) => `page.${n}`).join(", ");

const row = (r: Raw): HazardRow => ({
  bundle: r.bundle,
  pageId: r.pageId,
  route: r.route,
  title: r.title,
  description: r.description,
  level: hazardLevel(r.hazard_level),
  sign: r.hazard_sign,
  symbol: r.hazard_symbol,
  standard: r.hazard_standard,
});

/** The gravest level first, then by title. */
const byLevel = (a: HazardRow, b: HazardRow) =>
  hazardRank(a.level) - hazardRank(b.level) || a.title.localeCompare(b.title);

function hazardAt(bundle: string, pageId: string): HazardRow | null {
  const r = openIndex()
    ?.prepare(`SELECT ${COLUMNS} FROM page WHERE bundle = ? AND page_id = ? AND hazard = 1`)
    .get(bundle, pageId) as Raw | undefined;
  return r ? row(r) : null;
}

/** The hazards of a bundle, the gravest level first. */
export function bundleHazards(slug: string): HazardRow[] {
  if (!extensionOn("hazards")) return [];
  return (
    (openIndex()
      ?.prepare(`SELECT ${COLUMNS} FROM page WHERE bundle = ? AND hazard = 1`)
      .all(slug) ?? []) as Raw[]
  )
    .map(row)
    .sort(byLevel);
}

/**
 * The hazards a page has: those of its relation `has-hazard`, and for a
 * concept those its body links. Empty for a hazard and a map, which name
 * hazards without having them. The gravest level first.
 */
export function pageHazards(slug: string, pageId: string): HazardRow[] {
  const db = openIndex();
  if (!db || !extensionOn("hazards")) return [];
  const page = db
    .prepare("SELECT kind, type FROM page WHERE bundle = ? AND page_id = ?")
    .get(slug, pageId) as { kind: string; type: string | null } | undefined;
  if (!page || page.kind !== "concept") return [];
  if (SKIPPED.includes((page.type ?? "").trim().toLowerCase())) return [];
  const found = new Map<string, HazardRow>();
  const add = (h: HazardRow | null) => {
    if (h && !found.has(`${h.bundle}/${h.pageId}`)) found.set(`${h.bundle}/${h.pageId}`, h);
  };
  for (const r of pageRelations(slug, pageId)) {
    if (r.name === "has-hazard" && r.target.kind === "page") {
      add(hazardAt(r.target.bundle, r.target.pageId));
    }
  }
  const linked = db
    .prepare(
      `SELECT ${PAGE_COLUMNS}
       FROM edge JOIN page ON page.bundle = edge.bundle AND page.page_id = edge.to_page
       WHERE edge.bundle = ? AND edge.from_page = ? AND edge.kind = 'link' AND page.hazard = 1`,
    )
    .all(slug, pageId) as Raw[];
  for (const r of linked) add(row(r));
  return [...found.values()].sort(byLevel);
}

/**
 * The pages a hazard belongs to: those of its relation `hazard-of`, and the
 * concepts of its bundle whose body links it. By title.
 */
export function hazardConcepts(slug: string, pageId: string): HazardConcept[] {
  const db = openIndex();
  if (!db || !extensionOn("hazards") || !hazardAt(slug, pageId)) return [];
  const found = new Map<string, HazardConcept>();
  const add = (c: HazardConcept) => {
    if (!found.has(`${c.bundle}/${c.pageId}`)) found.set(`${c.bundle}/${c.pageId}`, c);
  };
  for (const r of pageRelations(slug, pageId)) {
    if (r.name === "hazard-of" && r.target.kind === "page") {
      const { bundle, pageId: id, route, title } = r.target;
      add({ bundle, pageId: id, route, title });
    }
  }
  const linking = db
    .prepare(
      `SELECT page.bundle AS bundle, page.page_id AS pageId, page.route AS route,
              page.title AS title
       FROM edge JOIN page ON page.bundle = edge.bundle AND page.page_id = edge.from_page
       WHERE edge.bundle = ? AND edge.to_page = ? AND edge.kind = 'link'
         AND page.kind = 'concept'
         AND lower(trim(coalesce(page.type, ''))) NOT IN (${SKIPPED.map(() => "?").join(", ")})`,
    )
    .all(slug, pageId, ...SKIPPED) as HazardConcept[];
  for (const c of linking) add(c);
  return [...found.values()].sort((a, b) => a.title.localeCompare(b.title));
}
