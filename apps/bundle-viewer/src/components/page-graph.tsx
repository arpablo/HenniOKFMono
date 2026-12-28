import Link from "next/link";
import { bundleGraph } from "@okfmono/okf-index/graph";
import type { PageRow } from "@okfmono/okf-index/read";
import { GraphView } from "@okfmono/okf-react/graph-view";
import { LocalGraph } from "@okfmono/okf-react/local-graph";
import type { Texts } from "../i18n/en";
import {
  type PageGraph,
  localGraphAddress,
  mapQuery,
  pageAddress,
  pageGraphAddress,
} from "../lib/addresses";
import { graphChoice } from "../lib/graph-choice";
import { GraphOptions } from "./graph-options";

/**
 * A graph in place of the text of a page, beside the contents: the one of the
 * page or the one of its bundle, with the way to the other and back to the
 * text. It fills the window below the header.
 */
export function PageGraphStage({
  slug,
  page,
  graph,
  map,
  query,
  t,
}: {
  slug: string;
  page: Pick<PageRow, "pageId" | "route" | "title">;
  graph: PageGraph;
  /** The route of the map the contents follow, or null. */
  map: string | null;
  /** The query of the address, with what the graph of the bundle shows. */
  query: Record<string, string | string[] | undefined>;
  t: Texts;
}) {
  const words = t.reading.panel;
  const G = t.graphPage;
  const options = graphChoice(query);
  const data = graph === "bundle" ? bundleGraph(slug, options) : null;
  return (
    <section className="okf-graph-stage" data-page-graph={graph}>
      <div className="okf-graph-stage__head">
        <h1 className="okf-graph-stage__title" title={page.title}>
          {page.title}
        </h1>
        <Link
          href={`${pageAddress(slug, page.route)}${map ? mapQuery(map) : ""}`}
          className="okf-page-panel-button"
        >
          <span aria-hidden>←</span> {words.toPage}
        </Link>
      </div>
      <nav aria-label={words.graphs} className="okf-graph-stage__views">
        {(["page", "bundle"] as const).map((g) => (
          <Link
            key={g}
            href={pageGraphAddress(slug, page.route, g, map)}
            aria-current={g === graph ? "page" : undefined}
          >
            {g === "page" ? words.pageGraph : words.wholeGraph}
          </Link>
        ))}
      </nav>
      {graph === "page" ? (
        <LocalGraph
          key={page.pageId}
          src={localGraphAddress(slug, page.pageId)}
          pageId={page.pageId}
          fill
          t={{ graph: t.graph }}
        />
      ) : (
        <>
          <div className="mb-3">
            <GraphOptions
              action={pageAddress(slug, page.route)}
              fields={{ ...(map ? { map } : {}), graph }}
              options={options}
              labels={{
                options: G.options,
                apply: G.apply,
                index: G.index,
                log: G.log,
                orphans: G.orphans,
              }}
            />
          </div>
          {data && <GraphView data={data} fill t={{ graph: t.graph }} />}
        </>
      )}
    </section>
  );
}
