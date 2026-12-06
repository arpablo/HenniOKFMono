import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Finding } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { edgesTo, getBundle, outlineTree, pageByRoute } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleView, pageLink, pageNavigation, tableOfContents } from "@okfmono/okf-index/view";
import type { SourceResult } from "@okfmono/okf-sources/load";
import { FindingGroups, FindingsByBundle } from "@okfmono/okf-react/findings";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { LinkedFrom } from "@okfmono/okf-react/linked-from";
import { Breadcrumbs, PageNeighbours, TableOfContents } from "@okfmono/okf-react/navigation";
import {
  BundleFilter,
  Excerpt,
  Paging,
  ResultCount,
  SearchFacets,
  SearchHits,
} from "@okfmono/okf-react/search-results";
import { SourceList } from "@okfmono/okf-react/sources";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The shared components: findings, sources, the navigation of a page,
 * "Linked from" and the parts of a search page, from the index of the
 * fixtures and from results written here.
 */

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

const finding = (over: Partial<Finding>): Finding => ({
  code: "not-a-concept",
  severity: "warning",
  bundle: "demo",
  scope: "demo",
  file: "notes.md",
  line: null,
  text: "The file has no front matter.",
  ...over,
});

describe("findings", () => {
  it("are grouped by severity, errors first, info folded", () => {
    const out = html(
      <FindingGroups
        findings={[
          finding({ code: "index-missing", severity: "info", file: null }),
          finding({}),
          finding({ code: "front-matter", severity: "error", line: 3 }),
        ]}
        t={en}
      />,
    );
    expect(out.indexOf('data-severity="error"')).toBeLessThan(
      out.indexOf('data-severity="warning"'),
    );
    expect(out).toMatch(/<details class="okf-findings__group" data-severity="info">/);
    expect(out).toContain("1 info findings");
    expect(out).toContain("notes.md, line 3");
    expect(out).toContain("Bundle without root index");
    expect(out).toContain('<span lang="en" class="okf-finding__text">');
  });

  it("say so when there are none, in the language of the UI", () => {
    expect(html(<FindingGroups findings={[]} t={de} />)).toContain("okf-findings__none");
  });

  it("are grouped by bundle, those without a bundle first", () => {
    const out = html(
      <FindingsByBundle
        findings={[finding({}), finding({ bundle: null, scope: "sources", file: null })]}
        t={en}
      />,
    );
    expect(out.indexOf(">sources</h3>")).toBeLessThan(out.indexOf(">demo</h3>"));
  });
});

describe("the list of sources", () => {
  const results: SourceResult[] = [
    {
      source: {
        id: "docs",
        kind: "git",
        url: "https://git.example.invalid/docs.git",
        layout: "collection",
        tokenVariable: "OKF_TOKEN_DOCS",
      },
      bundles: [],
      version: "0123456789abcdef0123",
      fetchedAt: "2026-12-01T10:00:00Z",
      state: null,
      error: "fatal: repository not found",
      findings: [],
    },
    {
      source: { id: "local", kind: "directory", directory: "/srv/bundles", layout: "bundle" },
      bundles: [
        {
          name: "local",
          directory: "local",
          root: "/srv/bundles",
          source: "local",
          location: "",
          commit: null,
          rank: 0,
        },
      ],
      version: "abc",
      fetchedAt: null,
      state: null,
      error: null,
      findings: [],
    },
  ];

  it("shows each source with its rows, the token by name only", () => {
    const out = html(<SourceList results={results} locale="en" tokenSet={() => true} t={en} />);
    expect(out).toContain('data-kind="git"');
    expect(out).toContain('data-failed="true"');
    expect(out).toContain("https://git.example.invalid/docs.git");
    expect(out).toContain("OKF_TOKEN_DOCS");
    expect(out).toContain("0123456789ab<");
    expect(out).toContain('<dd lang="en">fatal: repository not found</dd>');
    // A directory has no commit and no time of fetching.
    const local = out.slice(out.indexOf('data-kind="directory"'));
    expect(local).not.toContain('data-row="version"');
    expect(local).toContain('data-row="bundles"');
  });

  it("shows nothing without sources", () => {
    expect(html(<SourceList results={[]} locale="de" t={de} />)).toBe("");
  });
});

describe("the parts of a search page", () => {
  it("mark the matches of an excerpt", () => {
    expect(html(<Excerpt segments={[{ text: "a " }, { text: "b", mark: true }]} />)).toBe(
      '<p class="okf-excerpt">a <mark>b</mark></p>',
    );
  });

  it("count the hits and the range shown", () => {
    expect(html(<ResultCount q="x" total={0} from={0} to={0} t={en} />)).toContain("x");
    expect(html(<ResultCount q="x" total={30} from={21} to={30} t={en} />)).toContain("21");
  });

  it("page with links, nothing for one page", () => {
    expect(html(<Paging page={1} pages={1} href={String} t={en} />)).toBe("");
    const out = html(<Paging page={2} pages={3} href={(p) => `?page=${p}`} t={en} />);
    expect(out).toContain('href="?page=1"');
    expect(out).toContain('href="?page=3"');
    expect(out).toContain("Page 2 of 3");
  });
});

describe("from the index of the fixtures", () => {
  let restore: () => void;
  beforeAll(() => {
    const dir = tempDir("components");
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

  it("the navigation of a page: bundle, trail, neighbours, position", () => {
    const view = bundleView(getBundle("okf-acme-retail")!);
    const page = pageByRoute("okf-acme-retail", "metrics/revenue")!;
    const nav = pageNavigation(view, page.pageId);
    expect(nav.bundle.href).toMatch(/okf-acme-retail/);
    expect(nav.position).not.toBeNull();
    expect(nav.previous ?? nav.next).not.toBeNull();
    const crumbs = html(<Breadcrumbs navigation={nav} t={en} />);
    expect(crumbs).toContain('class="okf-breadcrumbs"');
    expect(crumbs).toContain(`href="${nav.bundle.href}"`);
    const neighbours = html(<PageNeighbours navigation={nav} t={en} />);
    expect(neighbours).toContain("okf-neighbours__position");
    if (nav.next)
      expect(neighbours).toMatch(new RegExp(`rel="next"[^>]*href="${nav.next.href}"`));
    expect(pageLink(view, "no-such-page")).toBeNull();
  });

  it("the table of contents marks the current page", () => {
    const view = bundleView(getBundle("okf-acme-retail")!);
    const page = pageByRoute("okf-acme-retail", "metrics/revenue")!;
    const toc = tableOfContents(view, outlineTree("okf-acme-retail"), page.pageId);
    const out = html(<TableOfContents sections={toc} t={en} />);
    expect(out).toContain('class="okf-toc"');
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
  });

  it("“Linked from” groups the pages that point here", () => {
    const view = bundleView(getBundle("okf-acme-retail")!);
    const target = ["metrics/revenue", "metrics/gross-margin", "tables/orders"]
      .map((r) => pageByRoute("okf-acme-retail", r))
      .find((p) => p && edgesTo("okf-acme-retail", p.pageId).length > 0)!;
    const edges = edgesTo("okf-acme-retail", target.pageId);
    const out = html(
      <LinkedFrom edges={edges} page={(id) => pageLink(view, id)} deprecated t={en} />,
    );
    expect(out).toContain("okf-linked-from__group");
    expect(out).toContain(en.reading.stillLinkedFrom);
    expect(html(<LinkedFrom edges={[]} page={() => null} t={en} />)).toBe("");
  });

  it("hits, bundle filter and facets from a search", () => {
    const result = search("revenue", {})!;
    expect(result.hits.length).toBeGreaterThan(0);
    const hits = html(<SearchHits hits={result.hits} t={en} />);
    expect(hits).toContain('class="okf-hits"');
    expect(hits).toContain(`href="${result.hits[0].href}"`);
    const facets = html(<SearchFacets result={result} filter={{ current: true }} t={de} />);
    for (const name of ["type", "status", "tier", "stale"]) {
      expect(facets).toContain(`name="${name}"`);
    }
    expect(facets).toMatch(/name="current" checked=""/);
    const filter = html(
      <BundleFilter
        result={{ bundles: [...result.bundles, { value: "x", title: "X", count: 1 }] }}
        active="x"
        href={(b) => `?bundle=${b ?? ""}`}
        t={en}
      />,
    );
    expect(filter).toContain('aria-current="true"');
    expect(filter).toContain("okf-chip--active");
  });
});
