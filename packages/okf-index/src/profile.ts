import {
  type RelationType,
  type ScpRole,
  RELATION_TYPES,
  isUrn,
  urnKey,
} from "@okfmono/okf/scp";
import { type TreeNode, openIndex } from "./read";

/**
 * The OKF Structured Concept Profile in the index: where a concept id lives
 * across all bundles, and the relations of a page. The profile itself is read
 * by `@okfmono/okf/scp`; this module only reads what the build stored.
 */

/** A page that carries a concept id. */
export type ConceptPlace = {
  bundle: string;
  bundleTitle: string;
  /** The position of the bundle in the order of the sources. */
  bundlePosition: number;
  pageId: string;
  route: string;
  title: string;
  /** The id as this page writes it. */
  id: string;
  revision: number;
  lang: string | null;
  role: ScpRole | null;
};

type RawPlace = {
  bundle: string;
  bundle_title: string;
  position: number;
  page_id: string;
  route: string;
  title: string;
  scp_id: string;
  scp_revision: number;
  scp_lang: string | null;
  scp_role: ScpRole | null;
};

const place = (r: RawPlace): ConceptPlace => ({
  bundle: r.bundle,
  bundleTitle: r.bundle_title,
  bundlePosition: r.position,
  pageId: r.page_id,
  route: r.route,
  title: r.title,
  id: r.scp_id,
  revision: r.scp_revision,
  lang: r.scp_lang,
  role: r.scp_role,
});

/**
 * Every page that carries a concept id, compared by its key (RFC 8141):
 * the highest revision first, then by the position of the bundle. Empty for
 * a value that is no URN.
 */
export function conceptPlaces(urn: string): ConceptPlace[] {
  return isUrn(urn) ? placesOf(urnKey(urn)) : [];
}

function placesOf(key: string): ConceptPlace[] {
  const db = openIndex();
  if (!db) return [];
  return (
    db
      .prepare(
        `SELECT page.bundle, bundle.title AS bundle_title, bundle.position, page.page_id,
           page.route, page.title, page.scp_id, page.scp_revision, page.scp_lang, page.scp_role
         FROM page JOIN bundle ON bundle.slug = page.bundle
         WHERE page.scp_key = ?
         ORDER BY page.scp_revision DESC, bundle.position, page.route`,
      )
      .all(key) as RawPlace[]
  ).map(place);
}

/**
 * Where an id leads from a page: the best place, preferring the bundle the
 * reader comes from, then the language of the page, then the highest
 * revision, then the position of the bundle (decision 62).
 */
export function bestPlace(
  places: readonly ConceptPlace[],
  from: { bundle?: string | null; lang?: string | null } = {},
): ConceptPlace | null {
  if (places.length === 0) return null;
  const score = (p: ConceptPlace) => [
    p.bundle === from.bundle ? 0 : 1,
    from.lang && p.lang === from.lang ? 0 : 1,
    -p.revision,
    p.bundlePosition,
  ];
  return [...places].sort((a, b) => {
    const x = score(a);
    const y = score(b);
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return 0;
  })[0];
}

/** The other end of a relation as the page shows it. */
export type RelationTarget =
  | { kind: "page"; bundle: string; pageId: string; route: string; title: string }
  | { kind: "id"; id: string };

export type PageRelation = {
  /** The type in the direction of the vocabulary. */
  type: RelationType;
  /** The name as seen from the page: the type itself, or its inverse. */
  name: string;
  /** Whether the page is the second end, so that the inverse name applies. */
  inverse: boolean;
  target: RelationTarget;
};

type RawRelation = {
  bundle: string;
  type: RelationType;
  from_page: string | null;
  from_id: string | null;
  from_key: string | null;
  to_page: string | null;
  to_id: string | null;
  to_key: string | null;
};

type PageInfo = {
  route: string;
  title: string;
  scp_key: string | null;
  scp_lang: string | null;
};

/**
 * The relations of a page: those its bundle states between the page and
 * another end, and those any bundle states about its concept id. An id at
 * the other end leads to its best place; without one it stays an id. Each
 * relation once, the forward names first, in the order of the vocabulary.
 */
export function pageRelations(slug: string, pageId: string): PageRelation[] {
  const db = openIndex();
  if (!db) return [];
  const page = db
    .prepare(
      "SELECT route, title, scp_key, scp_lang FROM page WHERE bundle = ? AND page_id = ?",
    )
    .get(slug, pageId) as PageInfo | undefined;
  if (!page) return [];
  const key = page.scp_key;
  const rows = db
    .prepare(
      `SELECT bundle, type, from_page, from_id, from_key, to_page, to_id, to_key
       FROM scp_relation
       WHERE (bundle = ? AND (from_page = ? OR to_page = ?))
          OR (? IS NOT NULL AND (from_key = ? OR to_key = ?))`,
    )
    .all(slug, pageId, pageId, key, key, key) as RawRelation[];
  const pageOf = db.prepare("SELECT route, title FROM page WHERE bundle = ? AND page_id = ?");
  const isPage = (bundle: string, p: string | null) =>
    p !== null && bundle === slug && p === pageId;
  const isSelf = (bundle: string, p: string | null, k: string | null) =>
    isPage(bundle, p) || (k !== null && k === key);

  // An end with a concept id leads to its best place as seen from this page;
  // a page without an id is itself the end.
  const resolve = (
    bundle: string,
    p: string | null,
    id: string | null,
    k: string | null,
    asPage = false,
  ): RelationTarget => {
    const best =
      k && !asPage ? bestPlace(placesOf(k), { bundle: slug, lang: page.scp_lang }) : null;
    if (best)
      return {
        kind: "page",
        bundle: best.bundle,
        pageId: best.pageId,
        route: best.route,
        title: best.title,
      };
    if (p !== null) {
      const r = pageOf.get(bundle, p) as { route: string; title: string } | undefined;
      return { kind: "page", bundle, pageId: p, route: r?.route ?? p, title: r?.title ?? p };
    }
    return { kind: "id", id: id! };
  };

  const out = new Map<string, PageRelation>();
  for (const r of rows) {
    let fromSelf = isSelf(r.bundle, r.from_page, r.from_key);
    let toSelf = isSelf(r.bundle, r.to_page, r.to_key);
    // Both ends are the concept of this page: a relation between two of its
    // pages, such as two languages. The page decides, and the other end is
    // the page the relation names, not the best place of the id.
    const within = fromSelf && toSelf;
    if (within) {
      fromSelf = isPage(r.bundle, r.from_page);
      toSelf = isPage(r.bundle, r.to_page);
    }
    if (fromSelf === toSelf) continue;
    const inverse = toSelf;
    if (within && (inverse ? r.from_page : r.to_page) === null) continue;
    const target = inverse
      ? resolve(r.bundle, r.from_page, r.from_id, r.from_key, within)
      : resolve(r.bundle, r.to_page, r.to_id, r.to_key, within);
    if (target.kind === "page" && target.bundle === slug && target.pageId === pageId) continue;
    const name = inverse ? RELATION_TYPES[r.type] : r.type;
    const where =
      target.kind === "page" ? `${target.bundle}/${target.pageId}` : urnKey(target.id);
    const k = `${name}|${where}`;
    if (!out.has(k)) out.set(k, { type: r.type, name, inverse, target });
  }
  const order = Object.keys(RELATION_TYPES);
  return [...out.values()].sort(
    (a, b) =>
      Number(a.inverse) - Number(b.inverse) ||
      order.indexOf(a.type) - order.indexOf(b.type) ||
      (a.target.kind === "page" ? a.target.title : a.target.id).localeCompare(
        b.target.kind === "page" ? b.target.title : b.target.id,
      ),
  );
}

/** The other places of the concept of a page. */
export type ConceptCopies = {
  /** The same id in the same language on other pages, mostly in other bundles. */
  copies: ConceptPlace[];
  /** The same id in other languages: per language its best place, by language. */
  translations: ConceptPlace[];
  /** A place of a higher revision, in the language of the page if there is one; else null. */
  newer: ConceptPlace | null;
};

/**
 * The copies and translations of the concept of a page, in every bundle of
 * the index (decision 62). Empty for a page without a concept id.
 */
export function conceptCopies(slug: string, pageId: string): ConceptCopies {
  const none: ConceptCopies = { copies: [], translations: [], newer: null };
  const db = openIndex();
  if (!db) return none;
  const page = db
    .prepare(
      "SELECT scp_key, scp_lang, scp_revision FROM page WHERE bundle = ? AND page_id = ?",
    )
    .get(slug, pageId) as
    | { scp_key: string | null; scp_lang: string | null; scp_revision: number | null }
    | undefined;
  if (!page?.scp_key) return none;
  const others = placesOf(page.scp_key).filter(
    (p) => !(p.bundle === slug && p.pageId === pageId),
  );
  const copies = others.filter((p) => p.lang === page.scp_lang);
  const langs = [...new Set(others.filter((p) => p.lang !== page.scp_lang).map((p) => p.lang))];
  const translations = langs
    .map((lang) =>
      bestPlace(
        others.filter((p) => p.lang === lang),
        { bundle: slug, lang },
      ),
    )
    .filter((p): p is ConceptPlace => p !== null)
    .sort((a, b) => (a.lang ?? "").localeCompare(b.lang ?? ""));
  // The newest revision, in the language of the page where it has one.
  const higher = others.filter((p) => p.revision > (page.scp_revision ?? 1));
  const sameLang = higher.filter((p) => p.lang === page.scp_lang);
  const pool = sameLang.length > 0 ? sameLang : higher;
  const top = Math.max(0, ...pool.map((p) => p.revision));
  const newer = bestPlace(
    pool.filter((p) => p.revision === top),
    { bundle: slug, lang: page.scp_lang },
  );
  return { copies, translations, newer };
}

/** A map of a bundle: a concept with `role: map`. */
export type MapRow = { pageId: string; route: string; title: string };

/** The maps of a bundle, by title. */
export function bundleMaps(slug: string): MapRow[] {
  return (openIndex()
    ?.prepare(
      `SELECT page_id AS pageId, route, title FROM page
       WHERE bundle = ? AND scp_role = 'map' ORDER BY title COLLATE NOCASE, route`,
    )
    .all(slug) ?? []) as MapRow[];
}

/** The map of a bundle at a route, or null when the page there is no map. */
export function mapByRoute(slug: string, route: string): MapRow | null {
  return (
    (openIndex()
      ?.prepare(
        `SELECT page_id AS pageId, route, title FROM page
         WHERE bundle = ? AND route = ? AND scp_role = 'map'`,
      )
      .get(slug, route) as MapRow | undefined) ?? null
  );
}

type RawEntry = {
  map_page: string;
  id: number;
  parent: number | null;
  title: string;
  page_id: string | null;
};

/**
 * The structure of a map as a tree in the shape of the outline, so that the
 * table of contents and the navigation can show it in place of the folders.
 * An entry that links another map stands for that map's structure, which
 * is taken in once: a map already on the way is not followed again.
 */
export function mapTree(slug: string, mapPageId: string): TreeNode[] {
  const db = openIndex();
  if (!db) return [];
  const rows = db
    .prepare(
      "SELECT map_page, id, parent, title, page_id FROM scp_map_entry WHERE bundle = ? ORDER BY map_page, id",
    )
    .all(slug) as RawEntry[];
  const byMap = new Map<string, RawEntry[]>();
  for (const r of rows) byMap.set(r.map_page, [...(byMap.get(r.map_page) ?? []), r]);
  let position = 0;
  const build = (
    map: string,
    parent: number | null,
    parentId: string | null,
    depth: number,
    way: Set<string>,
    prefix: string = parentId ?? map,
  ): TreeNode[] =>
    (byMap.get(map) ?? [])
      .filter((r) => r.parent === parent)
      .map((r) => {
        const id = `${prefix}/${r.id}`;
        const node: TreeNode = {
          id,
          position: position++,
          parent: parentId,
          depth,
          title: r.title,
          pageId: r.page_id,
          children: build(map, r.id, id, depth + 1, way),
        };
        // A linked map lends its structure, below its own entry. Its entries
        // carry its page in their id, apart from the entries nested here.
        if (r.page_id && byMap.has(r.page_id) && !way.has(r.page_id)) {
          node.children.push(
            ...build(
              r.page_id,
              null,
              id,
              depth + 1,
              new Set([...way, r.page_id]),
              `${id}/${r.page_id}`,
            ),
          );
        }
        return node;
      });
  return build(mapPageId, null, null, 0, new Set([mapPageId]));
}
