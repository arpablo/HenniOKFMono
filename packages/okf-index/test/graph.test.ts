import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "@okfmono/okf-index/build";
import {
  TYPE_COLOURS,
  bundleGraph,
  degreesOf,
  graphFor,
  localGraph,
  readGraphRequest,
  typeSlots,
} from "@okfmono/okf-index/graph";
import { pageByRoute } from "@okfmono/okf-index/read";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/** The graph of a bundle and the local graph of a page, from the index of the fixtures. */

const params = (q: string) => new URLSearchParams(q);

describe("the colour slots of the types", () => {
  it("go by count, then name; the tenth is shared; no type is none", () => {
    const types = [
      ...Array.from({ length: 12 }, (_, i) => `T${String(i).padStart(2, "0")}`),
      "T05",
      null,
    ];
    const slots = typeSlots(types);
    expect(slots[0]).toEqual({ type: "T05", count: 2, slot: "1" });
    expect(slots[1]).toEqual({ type: "T00", count: 1, slot: "2" });
    expect(slots.filter((s) => s.slot === `${TYPE_COLOURS}`)).toHaveLength(3);
    expect(slots.at(-1)).toEqual({ type: null, count: 1, slot: "none" });
  });
});

describe("the request of a graph", () => {
  it("reads the graph of a bundle and the local graph of a page", () => {
    expect(readGraphRequest(params(""))).toEqual({
      page: null,
      index: true,
      log: true,
      orphans: true,
    });
    expect(readGraphRequest(params("index=hide&log=show"))).toEqual({
      page: null,
      index: false,
      log: true,
      orphans: true,
    });
    expect(readGraphRequest(params("files=hide&log=show"))).toEqual({
      page: null,
      index: false,
      log: true,
      orphans: true,
    });
    expect(readGraphRequest(params("files=hide&orphans=show"))).toEqual({
      page: null,
      index: false,
      log: false,
      orphans: true,
    });
    const id = "0".repeat(32);
    expect(readGraphRequest(params(`page=${id}&depth=2`))).toEqual({ page: id, depth: 2 });
    expect(readGraphRequest(params(`page=${id}`))).toEqual({ page: id, depth: 1 });
  });

  it("refuses a malformed value", () => {
    expect(readGraphRequest(params("files=maybe"))).toBeNull();
    expect(readGraphRequest(params("log=maybe"))).toBeNull();
    expect(readGraphRequest(params("page=../x"))).toBeNull();
    expect(readGraphRequest(params(`page=${"0".repeat(32)}&depth=3`))).toBeNull();
  });
});

describe("without an index", () => {
  it("there is no graph", () => {
    const restore = setIndex(tempDir("graph-none"));
    expect(bundleGraph("okf-acme-retail")).toBeNull();
    expect(localGraph("okf-acme-retail", "0".repeat(32))).toBeNull();
    restore();
  });
});

describe("from the index of the fixtures", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("graph");
    restore = setIndex(dir);
    const locations = ["okf-acme-retail", "okf-appendix-a"].map((name) => ({
      name,
      directory: name,
      root: path.join(FIXTURES, name),
      source: "",
      location: name,
      commit: null,
      rank: 0,
    }));
    buildIndex(locations, path.join(dir, "index.sqlite"));
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  it("the graph of a bundle holds every page and stays in its bundle", () => {
    const g = bundleGraph("okf-acme-retail")!;
    expect(g.bundle).toBe("okf-acme-retail");
    expect(g.truncated).toBe(false);
    expect(g.nodes.length).toBeGreaterThan(5);
    expect(g.nodes.some((n) => n.kind === "index")).toBe(true);
    const ids = new Set(g.nodes.map((n) => n.id));
    for (const e of g.edges) {
      expect(ids.has(e.from) && ids.has(e.to)).toBe(true);
      expect(e.from).not.toBe(e.to);
    }
    expect(g.edges.some((e) => e.kind === "link")).toBe(true);
    for (const n of g.nodes) expect(n.href).toMatch(/^\/read\/okf-acme-retail/);
    // The degree counts every edge that touches a node.
    const { out, into } = degreesOf(g);
    for (const n of g.nodes)
      expect(n.degree).toBe((out.get(n.id) ?? 0) + (into.get(n.id) ?? 0));
    // The legend counts every node.
    expect(g.types.reduce((s, t) => s + t.count, 0)).toBe(g.nodes.length);
  });

  it("leaves out index files, the log, and pages without edges, on request", () => {
    const all = bundleGraph("okf-acme-retail")!;
    const count = (g: typeof all, kind: string) =>
      g.nodes.filter((n) => n.kind === kind).length;
    expect(count(all, "index")).toBeGreaterThan(0);
    expect(count(all, "log")).toBeGreaterThan(0);
    const noIndex = bundleGraph("okf-acme-retail", { index: false })!;
    expect(count(noIndex, "index")).toBe(0);
    expect(count(noIndex, "log")).toBe(count(all, "log"));
    const noLog = bundleGraph("okf-acme-retail", { log: false })!;
    expect(count(noLog, "log")).toBe(0);
    expect(count(noLog, "index")).toBe(count(all, "index"));
    const files = bundleGraph("okf-acme-retail", { index: false, log: false })!;
    expect(files.nodes.some((n) => n.kind === "index" || n.kind === "log")).toBe(false);
    expect(files.nodes.length).toBeLessThan(all.nodes.length);
    const linked = bundleGraph("okf-acme-retail", { orphans: false })!;
    expect(linked.nodes.every((n) => n.degree > 0)).toBe(true);
  });

  it("an unknown bundle gives an empty graph", () => {
    expect(bundleGraph("no-such-bundle")).toMatchObject({ nodes: [], edges: [] });
  });

  it("the local graph: the page and its neighbours; two steps reach further", () => {
    const page = pageByRoute("okf-acme-retail", "metrics/revenue")!;
    const one = localGraph("okf-acme-retail", page.pageId, 1)!;
    expect(one.nodes.some((n) => n.id === page.pageId)).toBe(true);
    expect(one.nodes.length).toBeGreaterThan(1);
    for (const e of one.edges) {
      expect(e.from === page.pageId || e.to === page.pageId).toBe(true);
    }
    const two = localGraph("okf-acme-retail", page.pageId, 2)!;
    expect(two.nodes.length).toBeGreaterThanOrEqual(one.nodes.length);
    const whole = new Set(bundleGraph("okf-acme-retail")!.nodes.map((n) => n.id));
    for (const n of two.nodes) expect(whole.has(n.id)).toBe(true);
    expect(graphFor("okf-acme-retail", { page: page.pageId, depth: 1 })).toEqual(one);
  });

  it("an unknown page gives an empty local graph", () => {
    expect(localGraph("okf-acme-retail", "f".repeat(32))).toMatchObject({ nodes: [] });
  });
});
