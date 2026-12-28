"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GraphData } from "@okfmono/okf-index/graph-model";
import { GraphList } from "./graph-parts";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The drawing of a graph: Sigma.js with Graphology, the layout ForceAtlas2
 * computed once before the first drawing from a fixed start, so that the
 * same graph always gives the same picture. The libraries are loaded only
 * here, only in the browser, when a graph is drawn. Colours and the font
 * come from the tokens of `styles.css` (`--color-okf-graph-*`); a click on a
 * node opens its page.
 */

export type GraphCanvasProps = {
  data: GraphData;
  /** The `pageId` of a node to stress, such as the page of a local graph. */
  focus?: string;
  /** The height of the drawing area in pixels; at most 70 % of the window. */
  height?: number;
  /**
   * The local graph: nothing is dimmed at rest, every node shows its title
   * up to `LABELS_ALL` nodes, the node of `focus` is drawn larger, and a
   * button lays the drawing over the whole window.
   */
  local?: boolean;
  /**
   * The drawing takes the height its parent leaves it, a flex column with a
   * height of its own, and follows every change of its size. The list takes its
   * place on demand, and there is no button for the whole window.
   */
  fill?: boolean;
  t: Pick<OkfLabels, "graph">;
};

/** The waits in milliseconds before each attempt to draw, then the list stands alone. */
const WEBGL_WAITS = [0, 200, 800];

/** Up to this many nodes a local graph shows every title at once. */
export const LABELS_ALL = 60;

/** The size of a node in pixels: grows with the square root of its degree. */
export function nodeSize(degree: number): number {
  return Math.min(18, 3 + Math.sqrt(degree) * 2.2);
}

/** Iterations of ForceAtlas2: more for small graphs, fewer for large ones. */
export function iterations(nodes: number): number {
  return nodes > 2000 ? 60 : nodes > 500 ? 120 : 250;
}

/**
 * A token of the style as `rgb(...)`: Sigma reads only hex and rgb colours,
 * the tokens may be written in `oklch()`. A canvas of one pixel converts.
 */
function token(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return fallback;
  ctx.fillStyle = fallback;
  ctx.fillStyle = value || fallback;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}

type Controls = {
  zoomIn(): void;
  zoomOut(): void;
  fit(): void;
  find(text: string): void;
  resize(): void;
};

export function GraphCanvas({
  data,
  focus,
  height = 640,
  local = false,
  fill = false,
  t,
}: GraphCanvasProps) {
  const router = useRouter();
  const container = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls | null>(null);
  const [failed, setFailed] = useState(false);
  const [list, setList] = useState(false);
  const nodeInfo = useRef<HTMLSpanElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [full, setFull] = useState(false);

  // Over the whole window: the page behind does not scroll, Escape closes.
  useEffect(() => {
    if (!full) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
    };
  }, [full]);
  // The drawing takes its new size.
  useEffect(() => {
    const frame = requestAnimationFrame(() => controls.current?.resize());
    return () => cancelAnimationFrame(frame);
  }, [full]);

  useEffect(() => {
    const element = container.current;
    if (!element || data.nodes.length === 0) return;
    let killed = false;
    let cleanup: (() => void) | null = null;

    void (async () => {
      const [{ default: Graph }, { default: Sigma }, { default: forceAtlas2 }] =
        await Promise.all([
          import("graphology"),
          import("sigma"),
          import("graphology-layout-forceatlas2"),
        ]);
      if (killed) return;

      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = calm ? 0 : 250;
      const colours: Record<string, string> = {
        none: token("--color-okf-graph-none", "#8a8f98"),
      };
      for (let i = 1; i <= 10; i++) {
        colours[`${i}`] = token(`--color-okf-graph-${i}`, "#475569");
      }
      // Edges and dimmed nodes in the colour of hairlines, so that the
      // highlighted part stands out.
      const line = token("--color-okf-line", "#d9dde3");
      const ink = token("--color-okf-ink", "#1f2430");
      const font =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-okf-body")
          .split(",")[0]
          .replace(/"/g, "")
          .trim() || "sans-serif";

      const graph = new Graph({ type: "directed", multi: true });
      // A fixed start: the pages on a spiral in the order of their files.
      data.nodes.forEach((n, i) => {
        const angle = i * 2.399963;
        const radius = Math.sqrt(i + 1) * 10;
        graph.addNode(n.id, {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          size: local && n.id === focus ? nodeSize(n.degree) * 1.5 : nodeSize(n.degree),
          color: colours[n.slot] ?? colours.none,
          label: n.title,
          pageType: n.type ?? t.graph.noType,
          href: n.href,
          // The styles below get the attributes only; they need the key.
          key: n.id,
        });
      });
      for (const e of data.edges) {
        if (!graph.hasNode(e.from) || !graph.hasNode(e.to)) continue;
        graph.addDirectedEdge(e.from, e.to, {
          source: e.from,
          target: e.to,
          kind: e.kind,
          color: line,
          size: 0.8,
        });
      }
      if (graph.order > 1) {
        forceAtlas2.assign(graph, {
          iterations: iterations(graph.order),
          settings: {
            ...forceAtlas2.inferSettings(graph),
            barnesHutOptimize: graph.order > 400,
          },
        });
      }

      // The highlighted nodes: the one under the pointer with its
      // neighbours, the matches of the search, or the page in focus.
      const around = (node: string) => new Set([node, ...graph.neighbors(node)]);
      // A local graph dims nothing at rest: all its pages belong to the page.
      const resting = !local && focus && graph.hasNode(focus) ? around(focus) : null;
      const allLabels = local && graph.order <= LABELS_ALL;
      let selected = resting;
      let active: Set<string> | null = resting;

      const draw = () =>
        new Sigma(graph, element, {
          settings: {
            // Sizes in pixels of the screen, whatever the spread of the layout.
            itemSizesReference: "screen",
            labelRenderedSizeThreshold: 7,
            labelDensity: 0.18,
            zoomDuration: duration,
            doubleClickZoomingDuration: duration,
            inertiaDuration: calm ? 0 : 200,
            // The label belongs to the node: a click on it opens the page too.
            nodeLabelEvents: "extend",
          },
          styles: {
            nodes: {
              x: { attribute: "x" },
              y: { attribute: "y" },
              size: { attribute: "size" },
              color: (a) =>
                active && !active.has(a.key as string) ? line : (a.color as string),
              label: { attribute: "label" },
              labelColor: ink,
              labelFont: font,
              labelVisibility: (a, s) =>
                s.isHovered ||
                (active !== null && active.has(a.key as string) && active.size <= 3)
                  ? "visible"
                  : active !== null && !active.has(a.key as string)
                    ? "hidden"
                    : allLabels
                      ? "visible"
                      : "auto",
              visibility: "visible",
              cursor: "pointer",
              labelCursor: "pointer",
            },
            edges: {
              size: { attribute: "size" },
              color: (a) =>
                active && !(active.has(a.source as string) && active.has(a.target as string))
                  ? line
                  : (a.color as string),
              visibility: "visible",
            },
          },
        });

      // A browser may refuse a new WebGL context for a moment after the one of
      // the graph before was given back, so the drawing tries again.
      let drawn: ReturnType<typeof draw> | null = null;
      for (const wait of WEBGL_WAITS) {
        if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
        if (killed) return;
        try {
          drawn = draw();
          break;
        } catch {
          // What the failed attempt left behind.
          element.replaceChildren();
        }
      }
      if (!drawn) {
        setFailed(true);
        return;
      }
      const renderer = drawn;

      const camera = renderer.getCamera();
      const refresh = () => renderer.refresh();
      renderer.on("enterNode", ({ node }) => {
        if (nodeInfo.current)
          nodeInfo.current.textContent =
            graph.getNodeAttribute(node, "label") +
            " · " +
            graph.getNodeAttribute(node, "pageType");
        active = around(node);
        refresh();
      });
      renderer.on("leaveNode", () => {
        if (nodeInfo.current) nodeInfo.current.textContent = "";
        active = selected;
        refresh();
      });
      renderer.on("clickNode", ({ node }) => {
        router.push(graph.getNodeAttribute(node, "href") as string);
      });

      controls.current = {
        resize: () => {
          renderer.resize();
          renderer.refresh();
          void camera.reset({ duration: 0 });
        },
        zoomIn: () => void camera.zoomIn({ duration }),
        zoomOut: () => void camera.zoomOut({ duration }),
        fit: () => void camera.reset({ duration }),
        find: (text: string) => {
          const wanted = text.trim().toLowerCase();
          if (!wanted) {
            selected = resting;
            active = selected;
            refresh();
            return;
          }
          const matches = graph.filterNodes((_k, a) =>
            String(a.label).toLowerCase().includes(wanted),
          );
          selected = new Set(matches);
          active = selected;
          refresh();
          const first = matches[0] ? renderer.getNodeDisplayData(matches[0]) : undefined;
          if (first) void camera.animate({ x: first.x, y: first.y, ratio: 0.5 }, { duration });
        },
      };
      if (search.current?.value) controls.current.find(search.current.value);
      // The contents beside it fold, the legend opens: the drawing follows.
      const sizes = fill
        ? new ResizeObserver(() => {
            // Without a size there is nothing to draw on, and Sigma throws.
            if (!element.offsetWidth || !element.offsetHeight) return;
            renderer.resize();
            renderer.refresh();
          })
        : null;
      sizes?.observe(element);
      cleanup = () => {
        sizes?.disconnect();
        controls.current = null;
        renderer.kill();
      };
      if (killed) cleanup();
    })();

    return () => {
      killed = true;
      cleanup?.();
    };
  }, [data, focus, local, fill, router, list, t.graph.noType]);

  const pages = data.nodes.length;
  const links = data.edges.length;
  if (pages === 0) return null;
  const G = t.graph;
  return (
    <div
      className={`okf-graph${full ? " okf-graph--full" : ""}${fill ? " okf-graph--fill" : ""}`}
    >
      <div className="okf-graph__tools">
        <label className="okf-graph__search">
          <span className="sr-only">{G.search}</span>
          <input
            type="search"
            ref={search}
            value={query}
            placeholder={G.search}
            onChange={(e) => {
              setQuery(e.target.value);
              controls.current?.find(e.target.value);
            }}
          />
        </label>
        <div className="okf-graph__zoom" role="group" aria-label={G.view}>
          {!list && (
            <>
              <button type="button" onClick={() => controls.current?.zoomIn()}>
                {G.zoomIn}
              </button>
              <button type="button" onClick={() => controls.current?.zoomOut()}>
                {G.zoomOut}
              </button>
              <button type="button" onClick={() => controls.current?.fit()}>
                {G.fit}
              </button>
            </>
          )}
          {local && !fill && (
            <button type="button" aria-pressed={full} onClick={() => setFull(!full)}>
              {full ? G.smaller : G.larger}
            </button>
          )}
        </div>
      </div>
      {(!local || fill) && (
        <GraphList data={data} t={t} open={list} query={query} onOpenChange={setList} />
      )}
      {!list && (
        <span
          ref={nodeInfo}
          className="pointer-events-none absolute z-10 rounded-okf bg-okf-canvas px-2 text-sm empty:hidden"
        />
      )}
      {list ? null : failed ? (
        <p className="okf-graph__failed" role="status">
          {G.noWebgl}
        </p>
      ) : (
        <div
          ref={container}
          className="okf-graph__canvas"
          style={full || fill ? undefined : { height: `min(${height}px, 70vh)` }}
          role="img"
          aria-label={format(G.canvas, { pages, links })}
          data-graph-nodes={pages}
        />
      )}
    </div>
  );
}
