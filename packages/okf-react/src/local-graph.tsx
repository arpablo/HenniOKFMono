"use client";

import { useEffect, useState } from "react";
import type { GraphData } from "@okfmono/okf-index/graph-model";
import { GraphCanvas } from "./graph-canvas";
import { GraphLegend, GraphList } from "./graph-parts";
import type { OkfLabels } from "./labels-en";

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
 */
export function LocalGraph({
  src,
  pageId,
  t,
}: {
  src: string;
  /** The page itself, drawn larger. */
  pageId: string;
  t: Pick<OkfLabels, "graph">;
}) {
  const G = t.graph;
  const [open, setOpen] = useState(false);
  const [two, setTwo] = useState(false);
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

  return (
    <details
      className="okf-panel okf-local-graph"
      onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}
    >
      <summary>
        <h2 className="okf-panel__title">{G.local}</h2>
      </summary>
      {open && (
        <div className="okf-local-graph__body">
          <p className="okf-local-graph__text">{G.localText}</p>
          <label className="okf-local-graph__depth">
            <input
              type="checkbox"
              checked={two}
              onChange={(e) => {
                setFailed(false);
                setData(null);
                setTwo(e.target.checked);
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
                <GraphCanvas data={data} focus={pageId} height={380} local t={t} />
                <GraphLegend types={data.types} t={t} />
                <GraphList data={data} t={t} />
              </>
            )}
          </div>
        </div>
      )}
    </details>
  );
}
