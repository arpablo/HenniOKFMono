import Link from "next/link";
import {
  type GraphData,
  type GraphType,
  TYPE_COLOURS,
  degreesOf,
} from "@okfmono/okf-index/graph-model";
import { format } from "./i18n";
import { KeptDetails } from "./kept-details";
import type { OkfLabels } from "./labels-en";

/**
 * The parts beside a drawing: the legend of the colours and the list of the
 * pages, each a `<details>` closed at first. With `fold`, a name, they stay
 * as the reader left them from page to page. They hold no state, so the
 * server renders them under a graph of a bundle and the local graph renders
 * them in the browser. The list is the graph for a reader without a canvas:
 * every page with its links out and in.
 */

function Swatch({ slot }: { slot: string }) {
  return <span aria-hidden className="okf-graph-swatch" data-slot={slot} />;
}

/** The colours by type: one row per colour, the shared last colour with its types. */
export function GraphLegend({
  types,
  fold,
  t,
}: {
  types: GraphType[];
  fold?: string;
  t: Pick<OkfLabels, "graph">;
}) {
  const own = types.filter((x) => x.type !== null && x.slot !== `${TYPE_COLOURS}`);
  const others = types.filter((x) => x.type !== null && x.slot === `${TYPE_COLOURS}`);
  const none = types.find((x) => x.type === null);
  // With exactly ten types the tenth keeps its own name.
  const shared = others.length > 1;
  if (types.length === 0) return null;
  const parts = (
    <>
      <summary className="okf-graph-legend__summary">{t.graph.legend}</summary>
      <ul className="okf-graph-legend__list">
        {[...own, ...(shared ? [] : others)].map((x) => (
          <li key={x.type} className="okf-graph-legend__item">
            <Swatch slot={x.slot} />
            <span className="okf-graph-legend__name" title={x.type ?? ""}>
              {x.type}
            </span>
            <span className="okf-graph-legend__count">{x.count}</span>
          </li>
        ))}
        {shared && (
          <li className="okf-graph-legend__item">
            <Swatch slot={`${TYPE_COLOURS}`} />
            <span className="okf-graph-legend__name">
              {t.graph.otherTypes}
              <span className="okf-graph-legend__others">
                {others.map((x) => x.type).join(", ")}
              </span>
            </span>
            <span className="okf-graph-legend__count">
              {others.reduce((sum, x) => sum + x.count, 0)}
            </span>
          </li>
        )}
        {none && (
          <li className="okf-graph-legend__item">
            <Swatch slot="none" />
            <span className="okf-graph-legend__name">{t.graph.noType}</span>
            <span className="okf-graph-legend__count">{none.count}</span>
          </li>
        )}
      </ul>
    </>
  );
  return fold ? (
    <KeptDetails fold={fold} className="okf-graph-legend">
      {parts}
    </KeptDetails>
  ) : (
    <details className="okf-graph-legend">{parts}</details>
  );
}

/** Every page of the graph with its type and its links out and in, sorted by title. */
export function GraphList({
  data,
  open = false,
  query = "",
  onOpenChange,
  fold,
  t,
}: {
  data: GraphData;
  /** Open from the start, such as where no drawing is possible. */
  open?: boolean;
  query?: string;
  onOpenChange?: (open: boolean) => void;
  fold?: string;
  t: Pick<OkfLabels, "graph">;
}) {
  const G = t.graph;
  const { out, into } = degreesOf(data);
  const term = query.trim().toLowerCase();
  const rows = data.nodes
    .filter((n) => n.title.toLowerCase().includes(term))
    .sort((a, b) => a.title.localeCompare(b.title, "en"));
  const parts = (
    <>
      <summary className="okf-graph-list__summary">
        {open && onOpenChange ? G.drawing : G.list}{" "}
        <span className="okf-graph-list__count">
          {term ? (
            <span aria-live="polite">({rows.length})</span>
          ) : (
            <>({format(G.count, { pages: data.nodes.length, links: data.edges.length })})</>
          )}
        </span>
      </summary>
      <div className="okf-graph-list__frame">
        <table className="okf-graph-list__table">
          <thead>
            <tr>
              <th scope="col">{G.page}</th>
              <th scope="col">{G.type}</th>
              <th scope="col" data-number>
                {G.linksOut}
              </th>
              <th scope="col" data-number>
                {G.linksIn}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} role="status">
                  {G.noMatch}
                </td>
              </tr>
            )}
            {rows.map((n) => (
              <tr key={n.id} data-node={n.id}>
                <td>
                  <span className="okf-graph-list__page">
                    <Swatch slot={n.slot} />
                    <Link href={n.href}>{n.title}</Link>
                  </span>
                </td>
                <td>{n.type ?? G.noType}</td>
                <td data-number>{out.get(n.id) ?? 0}</td>
                <td data-number>{into.get(n.id) ?? 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
  return fold ? (
    <KeptDetails fold={fold} className="okf-graph-list">
      {parts}
    </KeptDetails>
  ) : (
    <details
      className="okf-graph-list"
      open={open}
      onToggle={onOpenChange ? (e) => onOpenChange(e.currentTarget.open) : undefined}
    >
      {parts}
    </details>
  );
}
