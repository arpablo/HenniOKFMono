import { GRAPH_LIMIT, type GraphData } from "@okfmono/okf-index/graph-model";
import { GraphCanvas } from "./graph-canvas";
import { GraphLegend } from "./graph-parts";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The graph of a bundle as a page shows it: the count, the drawing, the
 * legend and the list. A graph with too many pages or none shows a notice
 * instead. With `fill` the drawing takes the height its parent leaves it. The data comes from `bundleGraph()` of `@okfmono/okf-index/graph`.
 */
export function GraphView({
  data,
  height,
  fill = false,
  t,
}: {
  data: GraphData;
  height?: number;
  fill?: boolean;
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
    <div className={fill ? "okf-graph-view okf-graph-view--fill" : "okf-graph-view"}>
      {/* Filling a page, the count stands at the button of the list only. */}
      {!fill && (
        <p className="okf-graph__count">
          {format(G.count, { pages: data.nodes.length, links: data.edges.length })}
        </p>
      )}
      {/* Only the labels of the graph go to the browser. */}
      <GraphCanvas data={data} height={height} fill={fill} t={{ graph: G }} />
      <GraphLegend types={data.types} fold={fill ? "graph-legend" : undefined} t={t} />
    </div>
  );
}
