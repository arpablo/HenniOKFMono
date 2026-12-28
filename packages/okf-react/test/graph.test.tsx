import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import { bundleGraph } from "@okfmono/okf-index/graph";
import type { GraphData } from "@okfmono/okf-index/graph-model";
import { iterations, nodeSize } from "@okfmono/okf-react/graph-canvas";
import { GraphLegend, GraphList } from "@okfmono/okf-react/graph-parts";
import { GraphView } from "@okfmono/okf-react/graph-view";
import { ImageViewer } from "@okfmono/okf-react/image-viewer";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { LocalGraph } from "@okfmono/okf-react/local-graph";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The graph and the image viewer as far as the server renders them: the
 * legend, the list, the notices of a graph, the closed panel of the local
 * graph and the empty dialog. The drawing itself needs a browser.
 */

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const empty = (over: Partial<GraphData> = {}): GraphData => ({
  bundle: "demo",
  nodes: [],
  edges: [],
  types: [],
  truncated: false,
  ...over,
});

describe("the drawing", () => {
  it("sizes a node by the square root of its degree, within bounds", () => {
    expect(nodeSize(0)).toBe(3);
    expect(nodeSize(4)).toBeCloseTo(7.4);
    expect(nodeSize(1000)).toBe(18);
  });

  it("iterates fewer times for larger graphs", () => {
    expect(iterations(10)).toBeGreaterThan(iterations(1000));
    expect(iterations(1000)).toBeGreaterThan(iterations(3000));
  });
});

describe("the notices of a graph", () => {
  it("say when a bundle has too many pages, or none", () => {
    expect(html(<GraphView data={empty({ truncated: true })} t={en} />)).toContain("5000");
    expect(html(<GraphView data={empty()} t={de} />)).toContain("Keine Seite zu zeigen.");
  });
});

describe("the local graph and the image viewer before they open", () => {
  it("the local graph is a closed panel that loads nothing yet", () => {
    const out = html(<LocalGraph src="/graph/demo?page=x" pageId="x" t={en} />);
    expect(out).toMatch(/^<details class="okf-panel okf-local-graph">/);
    expect(out).toContain('<h2 class="okf-panel__title">Graph</h2>');
    expect(out).not.toContain("okf-graph__canvas");
  });

  it("filling a page, the local graph stands without the panel around it", () => {
    const out = html(<LocalGraph src="/graph/demo?page=x" pageId="x" fill t={en} />);
    expect(out).toMatch(/^<div class="okf-local-graph okf-local-graph--fill">/);
    expect(out).toContain(en.graph.loading);
  });

  it("the image viewer is an empty dialog", () => {
    const out = html(<ImageViewer t={en} />);
    expect(out).toBe('<dialog class="okf-image-viewer" aria-label="Image"></dialog>');
  });
});

describe("legend and list from the graph of a bundle", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("graph-parts");
    restore = setIndex(dir);
    buildIndex(
      [
        {
          name: "okf-acme-retail",
          directory: "okf-acme-retail",
          root: path.join(FIXTURES, "okf-acme-retail"),
          source: "",
          location: "okf-acme-retail",
          commit: null,
          rank: 0,
        },
      ],
      path.join(dir, "index.sqlite"),
    );
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("the legend names every type with its colour slot and count", () => {
    const g = bundleGraph("okf-acme-retail")!;
    const out = html(<GraphLegend types={g.types} t={en} />);
    expect(out).toContain('<details class="okf-graph-legend">');
    for (const type of g.types) {
      expect(out).toContain(`data-slot="${type.slot}"`);
      if (type.type) expect(out).toContain(type.type);
    }
    if (g.types.some((x) => x.type === null)) expect(out).toContain("Without type");
  });

  it("the list holds every page with its links out and in", () => {
    const g = bundleGraph("okf-acme-retail")!;
    const out = html(<GraphList data={g} open t={de} />);
    expect(out).toContain('<details class="okf-graph-list" open="">');
    expect(out.match(/data-node="/g)).toHaveLength(g.nodes.length);
    expect(out).toContain(`${g.nodes.length} Seiten, ${g.edges.length} Verweise`);
    for (const n of g.nodes) expect(out).toContain(`href="${n.href}"`);
  });

  it("filters the graph list by title and shows an empty state", () => {
    const g = bundleGraph("okf-acme-retail")!;
    const out = html(<GraphList data={g} query="  ReVeNuE " open t={en} />);
    expect(out).toContain("Revenue");
    expect(out).not.toContain("Gross Margin");
    expect(html(<GraphList data={g} query="nonexistent title" open t={en} />)).toContain(
      en.graph.noMatch,
    );
  });

  it("other types share the last colour and are named", () => {
    const types = Array.from({ length: 12 }, (_, i) => ({
      type: `T${i}`,
      count: 1,
      slot: `${Math.min(i + 1, 10)}` as `${number}`,
    }));
    const out = html(<GraphLegend types={types} t={en} />);
    expect(out).toContain("Other types");
    expect(out).toContain("T9, T10, T11");
  });
});
