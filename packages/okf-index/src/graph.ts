import { pageHrefOf } from "./config.ts";
import {
  type GraphData,
  type GraphEdge,
  type GraphNode,
  GRAPH_LIMIT,
  typeSlots,
} from "./graph-model.ts";
import { openIndex } from "./read.ts";

export * from "./graph-model.ts";

/**
 * The graph of a bundle and the local graph of a page, from the index. A
 * graph never leaves its bundle: the nodes are its pages (concepts,
 * `index.md`, `log.md` and pages without `type`), the edges its links
 * between any two pages (`page_link`) and the path fields of its concepts
 * (`edge`). Without an index the functions answer null.
 */

export type GraphOptions = {
  /** Whether the `index.md` files are nodes; true by default. */
  index?: boolean;
  /** Whether `log.md` is a node; true by default. */
  log?: boolean;
  /** Whether pages without an edge are nodes; true by default. */
  orphans?: boolean;
};

type PageRaw = {
  page_id: string;
  route: string;
  kind: string;
  title: string;
  type: string | null;
};

const empty = (bundle: string): GraphData => ({
  bundle,
  nodes: [],
  edges: [],
  types: [],
  truncated: false,
});

function dedupe(edges: GraphEdge[]): GraphEdge[] {
  const seen = new Set<string>();
  return edges.filter((e) => {
    const key = `${e.from}\0${e.to}\0${e.kind}`;
    if (e.from === e.to || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Nodes and edges from pages and candidate edges: drops loose ends, counts degrees, colours. */
function assemble(
  bundle: string,
  pages: PageRaw[],
  candidates: GraphEdge[],
  orphans: boolean,
): GraphData {
  const ids = new Set(pages.map((p) => p.page_id));
  const edges = dedupe(candidates).filter((e) => ids.has(e.from) && ids.has(e.to));
  const degree = new Map<string, number>();
  for (const e of edges) {
    degree.set(e.from, (degree.get(e.from) ?? 0) + 1);
    degree.set(e.to, (degree.get(e.to) ?? 0) + 1);
  }
  const kept = orphans ? pages : pages.filter((p) => (degree.get(p.page_id) ?? 0) > 0);
  const types = typeSlots(kept.map((p) => p.type));
  const slotOf = new Map(types.map((t) => [t.type, t.slot]));
  const nodes: GraphNode[] = kept.map((p) => ({
    id: p.page_id,
    title: p.title,
    type: p.type,
    kind: p.kind,
    href: pageHrefOf(bundle, p.route),
    degree: degree.get(p.page_id) ?? 0,
    slot: slotOf.get(p.type) ?? "none",
  }));
  return { bundle, nodes, edges, types, truncated: false };
}

const PAGES =
  "SELECT page_id, route, kind, title, type FROM page WHERE bundle = ? ORDER BY file";

/**
 * The graph of a bundle: every page and every edge between them. An unknown
 * bundle gives an empty graph; more than `GRAPH_LIMIT` pages a truncated one.
 */
export function bundleGraph(bundle: string, options: GraphOptions = {}): GraphData | null {
  const db = openIndex();
  if (!db) return null;
  let pages = db.prepare(PAGES).all(bundle) as PageRaw[];
  pages = pages.filter(
    (p) =>
      !(p.kind === "index" && options.index === false) &&
      !(p.kind === "log" && options.log === false),
  );
  if (pages.length > GRAPH_LIMIT) return { ...empty(bundle), truncated: true };
  const links = db
    .prepare("SELECT from_page, to_page FROM page_link WHERE bundle = ?")
    .all(bundle) as { from_page: string; to_page: string }[];
  const fields = db
    .prepare("SELECT from_page, to_page, kind FROM edge WHERE bundle = ? AND kind <> 'link'")
    .all(bundle) as { from_page: string; to_page: string; kind: string }[];
  return assemble(
    bundle,
    pages,
    [
      ...links.map((l) => ({ from: l.from_page, to: l.to_page, kind: "link" })),
      ...fields.map((f) => ({ from: f.from_page, to: f.to_page, kind: f.kind })),
    ],
    options.orphans !== false,
  );
}

/**
 * The local graph of a page: the page and every page of its bundle within
 * `depth` steps along an edge in either direction, with the edges among
 * them. An unknown page gives an empty graph.
 */
export function localGraph(bundle: string, pageId: string, depth: 1 | 2 = 1): GraphData | null {
  const db = openIndex();
  if (!db) return null;
  if (!db.prepare("SELECT 1 FROM page WHERE bundle = ? AND page_id = ?").get(bundle, pageId)) {
    return empty(bundle);
  }
  const links = db.prepare(
    "SELECT from_page, to_page FROM page_link WHERE bundle = ? AND (from_page = ? OR to_page = ?)",
  );
  const fields = db.prepare(
    `SELECT from_page, to_page, kind FROM edge
     WHERE bundle = ? AND kind <> 'link' AND (from_page = ? OR to_page = ?)`,
  );
  const around = (id: string): GraphEdge[] => [
    ...(links.all(bundle, id, id) as { from_page: string; to_page: string }[]).map((l) => ({
      from: l.from_page,
      to: l.to_page,
      kind: "link",
    })),
    ...(
      fields.all(bundle, id, id) as { from_page: string; to_page: string; kind: string }[]
    ).map((f) => ({ from: f.from_page, to: f.to_page, kind: f.kind })),
  ];
  const reached = new Set([pageId]);
  let frontier = [pageId];
  const candidates: GraphEdge[] = [];
  for (let step = 0; step < depth; step++) {
    const next: string[] = [];
    for (const id of frontier) {
      for (const e of around(id)) {
        candidates.push(e);
        for (const end of [e.from, e.to]) {
          if (!reached.has(end)) {
            reached.add(end);
            next.push(end);
          }
        }
      }
    }
    frontier = next;
  }
  const pages = (db.prepare(PAGES).all(bundle) as PageRaw[]).filter((p) =>
    reached.has(p.page_id),
  );
  // Only the edges among the reached pages: an edge to a page one step
  // beyond the depth leads out of the graph and is dropped by `assemble`.
  return assemble(bundle, pages, candidates, true);
}

/** What an address asks of a graph: the whole bundle, or the local graph of a page. */
export type GraphRequest =
  ({ page: null } & Required<GraphOptions>) | { page: string; depth: 1 | 2 };

/**
 * Reads the request of a graph from an address or a form: `page` (a
 * `pageId`) with `depth` `1` or `2` for a local graph, otherwise `index`,
 * `log` and `orphans` (`show` or `hide`) for the graph of the bundle. The
 * older `files` stands for `index` and `log` together where they are absent.
 * Null for a malformed value; the bundle is the application's, in its route.
 */
export function readGraphRequest(params: {
  get(name: string): string | null;
}): GraphRequest | null {
  const page = params.get("page");
  if (page !== null && page !== "") {
    if (!/^[0-9a-f]{32}$/.test(page)) return null;
    const depth = params.get("depth") ?? "1";
    if (depth !== "1" && depth !== "2") return null;
    return { page, depth: depth === "2" ? 2 : 1 };
  }
  const flag = (name: string, fallback = true) => {
    const v = params.get(name);
    return v === null || v === ""
      ? fallback
      : v === "show"
        ? true
        : v === "hide"
          ? false
          : null;
  };
  const files = flag("files");
  if (files === null) return null;
  const index = flag("index", files);
  const log = flag("log", files);
  const orphans = flag("orphans");
  if (index === null || log === null || orphans === null) return null;
  return { page: null, index, log, orphans };
}

/** The graph a request asks for. */
export function graphFor(bundle: string, request: GraphRequest): GraphData | null {
  return request.page === null
    ? bundleGraph(bundle, request)
    : localGraph(bundle, request.page, request.depth);
}
