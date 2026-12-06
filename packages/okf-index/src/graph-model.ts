/**
 * The shape of a graph of pages and the colour slots of its types. This
 * module imports nothing, so that a component in the browser can use it
 * without the index; `graph.ts` fills it from the index.
 */

/** At most this many nodes; a larger graph is refused (`truncated`). */
export const GRAPH_LIMIT = 5000;

/** How many types get a colour of their own; the rest share the last one. */
export const TYPE_COLOURS = 10;

/** The colour slot of a node: `1` to `10`, or `none` for a page without type. */
export type ColourSlot = `${number}` | "none";

export type GraphNode = {
  /** The `pageId` of the page. */
  id: string;
  title: string;
  type: string | null;
  /** `concept`, `index`, `log` or `other`. */
  kind: string;
  /** The address of the page in the reading view. */
  href: string;
  /** The number of edges that touch the node. */
  degree: number;
  slot: ColourSlot;
};

/**
 * A directed edge between two nodes: `link` for a Markdown link between any
 * two pages, otherwise the name of the path field of a concept
 * (`sources`, `resource`, `superseded_by`, `computation`, `executor`,
 * `attester`).
 */
export type GraphEdge = { from: string; to: string; kind: string };

export type GraphType = { type: string | null; count: number; slot: ColourSlot };

export type GraphData = {
  /** The slug of the bundle; a graph never leaves its bundle. */
  bundle: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
  /** The types in the order of the legend, with their count and colour slot. */
  types: GraphType[];
  /** More than `GRAPH_LIMIT` nodes: `nodes` and `edges` are empty. */
  truncated: boolean;
};

/**
 * The colour slots of the types: sorted by the number of their pages, then
 * by name; the first nine get a slot of their own, the rest share the tenth;
 * pages without type get `none`.
 */
export function typeSlots(types: (string | null)[]): GraphType[] {
  const counts = new Map<string, number>();
  let none = 0;
  for (const t of types) {
    if (t === null) none++;
    else counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const sorted = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en"));
  const result: GraphType[] = sorted.map(([type, count], i) => ({
    type,
    count,
    slot: `${Math.min(i + 1, TYPE_COLOURS)}` as ColourSlot,
  }));
  if (none > 0) result.push({ type: null, count: none, slot: "none" });
  return result;
}

/** The links out and in of every node. */
export function degreesOf(data: Pick<GraphData, "edges">): {
  out: Map<string, number>;
  into: Map<string, number>;
} {
  const out = new Map<string, number>();
  const into = new Map<string, number>();
  for (const e of data.edges) {
    out.set(e.from, (out.get(e.from) ?? 0) + 1);
    into.set(e.to, (into.get(e.to) ?? 0) + 1);
  }
  return { out, into };
}
