import { GRAPH_LIMIT, type GraphData } from "@okfmono/okf-index/graph-model";
import { GraphCanvas } from "./graph-canvas";
import { GraphLegend, GraphList } from "./graph-parts";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The graph of a bundle as a page shows it: the count, the drawing, the
 * legend and the list. A graph with too many pages or none shows a notice
 * instead. The data comes from `bundleGraph()` of `@okfmono/okf-index/graph`.
 */
export function GraphView({
  data,
  height,
  t,
}: {
  data: GraphData;
  height?: number;
  t: Pick<OkfLabels, "graph">;
}) {
  const G = t.graph;
  if (data.truncated) {
    return (
      <p className="okf-notice okf-graph__notice" role="status">
        {format(G.tooMany, { n: GRAPH_LIMIT })}
      </p>
    );
  }
  if (data.nodes.length === 0) {
    return (
      <p className="okf-graph__notice" role="status">
        {G.empty}
      </p>
    );
  }
  return (
    <div className="okf-graph-view">
      <p className="okf-graph__count">
        {format(G.count, { pages: data.nodes.length, links: data.edges.length })}
      </p>
      {/* Only the labels of the graph go to the browser. */}
      <GraphCanvas data={data} height={height} t={{ graph: G }} />
      <GraphLegend types={data.types} t={t} />
      <GraphList data={data} t={t} />
    </div>
  );
}
