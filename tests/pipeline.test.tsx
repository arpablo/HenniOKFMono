import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findBundles, readBundle } from "@okfmono/okf/bundle";
import { conformance } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { clearIndexConfig, configureIndex } from "@okfmono/okf-index/config";
import { closeIndex, getBundle, pageByRoute, readPageSource } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleLinkHref, bundleView, mediaView, pageHref } from "@okfmono/okf-index/view";
import { OkfMarkdown } from "@okfmono/okf-react/markdown";
import { okfEn } from "@okfmono/okf-react/labels-en";
import { FIXTURES } from "../test-support/helpers";

/**
 * The whole way of an application, as the knowledge bundle shows it in
 * "Using the packages": find bundles, read one, build the index, search it,
 * render a page. If this test changes, the page changes along.
 */

describe("from a directory of bundles to a rendered page", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "okfmono-pipeline-"));
  const indexFile = path.join(dir, "index.sqlite");

  beforeAll(() => {
    // 1. Tell the index where its file and the bundles lie.
    configureIndex({
      indexFile: () => indexFile,
      bundleRoot: (b) => path.join(FIXTURES, ...b.location.split("/")),
    });
    // 2. Find the bundles of a directory and build the index from them.
    const locations = findBundles(FIXTURES).map((b) => ({
      name: b.name,
      directory: b.name,
      root: b.root,
      source: "",
      location: b.name,
      commit: null,
      rank: 0,
    }));
    buildIndex(locations, indexFile);
  });
  afterAll(() => {
    closeIndex();
    clearIndexConfig();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("reads a bundle on its own, without an index", () => {
    const bundle = readBundle(path.join(FIXTURES, "okf-acme-retail"), "okf-acme-retail");
    expect(bundle.meta.okfVersion).toBe("0.3");
    expect(conformance(bundle.findings).conformant).toBe(true);
  });

  it("searches the index", () => {
    const result = search("revenue", { bundle: "okf-acme-retail" })!;
    expect(result.hits[0].href).toMatch(/^\/read\/okf-acme-retail\//);
  });

  it("renders a page from the index", () => {
    const bundle = getBundle("okf-acme-retail")!;
    const page = pageByRoute(bundle.slug, "metrics/revenue")!;
    const source = readPageSource(bundle, page)!;
    const view = bundleView(bundle);
    const html = renderToStaticMarkup(
      <OkfMarkdown
        text={source.body}
        context={{
          file: page.file,
          files: view.files,
          page: (file, fragment) => pageHref(view, file, fragment),
          media: (file) => mediaView(view, file),
          bundleLink: (b, p, fragment) => bundleLinkHref(b, p, fragment),
          citations: page.citations,
          sourceLabels: {},
          sanctionedLine: null,
          labels: okfEn.reading,
        }}
      />,
    );
    expect(html).toContain("<h2");
    expect(html).toContain('href="/read/okf-acme-retail/');
  });
});
