"use client";

import { useEffect, useState } from "react";
import type { GraphData } from "@okfmono/okf-index/graph-model";
import { GraphCanvas } from "./graph-canvas";
import { GraphLegend, GraphList } from "./graph-parts";
import type { OkfLabels } from "./labels-en";
import { setPagePanelFold, usePagePanelFold } from "./page-panel-state";

/**
 * The local graph of a page: a panel closed at first; opening it loads the
 * graph of the page from `src` and draws it, every node with its title. A
 * switch widens it from one step to two. Below the drawing the legend and
 * the list, both closed at first.
 *
 * `src` is the address of the application's route that answers the local
 * graph of this page as JSON (`localGraph()` of `@okfmono/okf-index/graph`,
 * for instance through `readGraphRequest()`); the panel adds the parameter
 * `depth` with `1` or `2`.
 *
 * `embedded` shows it without the panel around it, loaded at once and
 * smaller, as the view "Graph" of the panel of a page shows it. There the
 * two steps, the legend and the list stay as the reader left them from page
 * to page.
 */
export function LocalGraph({
  src,
  pageId,
  embedded = false,
  t,
}: {
  src: string;
  embedded?: boolean;
  /** The page itself, drawn larger. */
  pageId: string;
  t: Pick<OkfLabels, "graph">;
}) {
  const G = t.graph;
  const [open, setOpen] = useState(embedded);
  const [twoHere, setTwoHere] = useState(false);
  const twoKept = usePagePanelFold("graph-two-steps");
  const two = embedded ? twoKept : twoHere;
  const [data, setData] = useState<GraphData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    let gone = false;
    const url = new URL(src, window.location.href);
    url.searchParams.set("depth", two ? "2" : "1");
    fetch(url)
      .then((r) => (r.ok ? (r.json() as Promise<GraphData>) : Promise.reject(r.status)))
      .then((d) => {
        if (!gone) setData(d);
      })
      .catch(() => {
        if (!gone) setFailed(true);
      });
    return () => {
      gone = true;
    };
  }, [open, two, src]);

  const body = (
    <div className="okf-local-graph__body">
      <p className="okf-local-graph__text">{G.localText}</p>
      <label className="okf-local-graph__depth">
        <input
          type="checkbox"
          checked={two}
          onChange={(e) => {
            setFailed(false);
            setData(null);
            if (embedded) setPagePanelFold("graph-two-steps", e.target.checked);
            else setTwoHere(e.target.checked);
          }}
        />
        {G.twoSteps}
      </label>
      <div className="okf-local-graph__drawing">
        {failed ? (
          <p role="status" className="okf-local-graph__state">
            {G.failed}
          </p>
        ) : data === null ? (
          <p role="status" className="okf-local-graph__state">
            {G.loading}
          </p>
        ) : (
          <>
            <GraphCanvas data={data} focus={pageId} height={embedded ? 300 : 380} local t={t} />
            <GraphLegend
              types={data.types}
              fold={embedded ? "graph-legend" : undefined}
              t={t}
            />
            <GraphList data={data} fold={embedded ? "graph-list" : undefined} t={t} />
          </>
        )}
      </div>
    </div>
  );

  if (embedded) return <div className="okf-local-graph okf-local-graph--embedded">{body}</div>;
  return (
    <details
      className="okf-panel okf-local-graph"
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary>
        <h2 className="okf-panel__title">{G.local}</h2>
      </summary>
      {open && body}
    </details>
  );
}
