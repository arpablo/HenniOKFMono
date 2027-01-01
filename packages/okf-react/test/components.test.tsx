import type { Coverage } from "@okfmono/okf/coverage";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Finding } from "@okfmono/okf/findings";
import { buildIndex } from "@okfmono/okf-index/build";
import { edgesTo, getBundle, outlineTree, pageByRoute } from "@okfmono/okf-index/read";
import { search } from "@okfmono/okf-index/search";
import { bundleView, pageLink, pageNavigation, tableOfContents } from "@okfmono/okf-index/view";
import type { SourceResult } from "@okfmono/okf-sources/load";
import {
  FindingCounts,
  FindingFilter,
  FindingGroups,
  FindingSummary,
  FindingsByBundle,
  FindingsByFile,
  CoverageBars,
  OlderVersions,
  filterFindings,
} from "@okfmono/okf-react/findings";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { LinkedFrom } from "@okfmono/okf-react/linked-from";
import {
  Breadcrumbs,
  PageNeighbours,
  RelatedPages,
  TableOfContents,
} from "@okfmono/okf-react/navigation";
import {
  BundleFilter,
  ActiveFilters,
  Excerpt,
  FILTER_FIELDS,
  Paging,
  ResultCount,
  SearchFacets,
  SearchHits,
  WiderSearch,
  activeFilters,
  scopeWords,
} from "@okfmono/okf-react/search-results";
import { SourceList } from "@okfmono/okf-react/sources";
import { PageTags } from "@okfmono/okf-react/tags";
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

describe("the findings of one bundle", () => {
  const list = [
    finding({ file: "b.md", line: 4 }),
    finding({ code: "front-matter", severity: "error", file: "a.md" }),
    finding({ code: "index-missing", file: null }),
    finding({ code: "stale", severity: "info", file: "a.md" }),
  ];

  it("stand by file, the whole bundle first, each file with a link and an id", () => {
    const out = html(
      <FindingsByFile
        findings={list}
        fileHref={(file) => (file === "a.md" ? "/read/a" : null)}
        t={en}
      />,
    );
    expect(out.indexOf('id="whole-bundle"')).toBeLessThan(out.indexOf('id="a.md"'));
    expect(out.indexOf('id="a.md"')).toBeLessThan(out.indexOf('id="b.md"'));
    expect(out).toContain('<a href="/read/a">a.md</a>');
    expect(out).not.toContain('">b.md</a>');
    // Under a file only the line is named, and errors stand first.
    expect(out).toContain('<span class="okf-finding__place">line 4</span>');
    expect(out.indexOf('data-code="front-matter"')).toBeLessThan(
      out.indexOf('data-code="stale"'),
    );
    expect(html(<FindingsByFile findings={[]} t={de} />)).toContain("Keine Befunde.");
  });

  it("of a rule of the bundle have its title and lead to its page", () => {
    const own = {
      code: "own:b/rules/source" as const,
      severity: "warning" as const,
      bundle: "b",
      scope: "b",
      file: "a.md",
      line: null,
      text: "Jedes Rezept nennt eine Quelle.",
      own: { title: "Rezept ohne Quelle", bundle: "b", route: "rules/source" },
    };
    const out = html(
      <FindingsByFile
        findings={[own]}
        ruleHref={(rule) => `/${rule.bundle}/${rule.route}`}
        t={de}
      />,
    );
    expect(out).toContain('<span class="okf-finding__label">Rezept ohne Quelle</span>');
    expect(out).toContain("Regel dieses Bundles · ");
    expect(out).toContain(
      '<a href="/b/rules/source" class="okf-finding__rule">Regel lesen</a>',
    );
    // The text is in the language of the bundle, not in English.
    expect(out).toContain('<span class="okf-finding__text">');
    expect(html(<FindingsByFile findings={[own]} t={de} />)).not.toContain("Regel lesen");
  });

  it("have notes about earlier versions of OKF beside them", () => {
    const out = html(
      <OlderVersions
        declared="0.2"
        notes={[
          {
            version: "0.2",
            code: "root-keys",
            breaks: true,
            rule: "§8",
            keys: ["title"],
            files: ["index.md"],
          },
          {
            version: "0.2",
            code: "later-keys",
            breaks: false,
            rule: "§4.1",
            keys: ["superseded_by"],
            files: ["a.md", "b.md"],
          },
        ]}
        fileHref={(file) => (file === "a.md" ? "/read/a" : null)}
        t={en}
      />,
    );
    expect(out).toContain("OKF 0.2, which this bundle declares");
    expect(out).toContain("breaks a rule · §8");
    expect(out).toContain("<code>title</code>");
    expect(out).toContain("2 files");
    expect(out).toContain('<a href="/read/a">a.md</a>');
    // 0.1 has no note and says so.
    expect(out).toContain("Nothing stands out");
    expect(
      html(<OlderVersions declared="0.1" notes={[]} fileHref={() => null} t={de} />),
    ).not.toContain("OKF 0.2,");
  });

  it("stand apart from the coverage, one bar per part with its gaps", () => {
    const coverage: Coverage = {
      concepts: 3,
      deprecated: 1,
      parts: [
        { part: "described", complete: 3, gaps: [] },
        { part: "reviewed", complete: 2, gaps: [{ gap: "review-due", files: ["a.md"] }] },
        { part: "sourced", complete: 0, gaps: [{ gap: "no-source", files: ["a.md", "b.md"] }] },
      ],
    };
    const out = html(
      <CoverageBars
        coverage={coverage}
        fileHref={(f) => (f === "a.md" ? "/read/a" : null)}
        t={en}
      />,
    );
    expect(out).toContain("3 of 3 · <strong>100 %</strong>");
    expect(out).toContain('style="width:66%"');
    expect(out).toContain("Deprecated concepts are left out (1).");
    // Only a part with gaps opens.
    expect(out.match(/<details/g)).toHaveLength(2);
    expect(out).toContain("stale_after · §5.5");
    expect(out).toContain('<a href="/read/a">a.md</a>');
    expect(out).toContain("<li>b.md</li>");
    expect(
      html(
        <CoverageBars coverage={{ ...coverage, concepts: 0 }} fileHref={() => null} t={en} />,
      ),
    ).toBe("");
  });

  it("are counted per severity in a line", () => {
    const out = html(<FindingCounts counts={{ error: 1, warning: 0, info: 2 }} t={en} />);
    expect(out).toContain('data-severity="error">Errors 1<');
    expect(out).toContain('data-severity="info">Info 2<');
    expect(out).not.toContain("Warnings");
    expect(html(<FindingCounts counts={{ error: 0, warning: 0, info: 0 }} t={en} />)).toContain(
      "No findings.",
    );
  });

  it("are filtered by severity and code through links", () => {
    expect(filterFindings(list, { severity: "warning", code: null })).toHaveLength(2);
    expect(filterFindings(list, { severity: "warning", code: "index-missing" })).toHaveLength(
      1,
    );
    const href = (v: { severity: string | null; code: string | null }) =>
      `?s=${v.severity ?? ""}&c=${v.code ?? ""}`;
    const out = html(
      <FindingFilter
        findings={list}
        value={{ severity: "warning", code: null }}
        href={href}
        t={en}
      />,
    );
    expect(out).toContain('aria-label="Filter the findings"');
    // The active choice leads back to all; the codes are those of the severity.
    expect(out).toContain('<a href="?s=&amp;c=" class="okf-finding-filter__link" aria-current');
    expect(out).toContain('href="?s=warning&amp;c=index-missing"');
    expect(out).not.toContain("c=front-matter");
    expect(
      html(
        <FindingFilter
          findings={[]}
          value={{ severity: null, code: null }}
          href={href}
          t={en}
        />,
      ),
    ).toBe("");
  });

  it("are named per bundle in a table that leaves out a bundle without any", () => {
    const out = html(
      <FindingSummary
        rows={[
          {
            key: "a",
            title: "A",
            href: "/a/findings",
            counts: { error: 1, warning: 0, info: 3 },
          },
          {
            key: "b",
            title: "B",
            href: "/b/findings",
            counts: { error: 0, warning: 0, info: 0 },
          },
        ]}
        t={en}
      />,
    );
    expect(out).toContain('<a href="/a/findings">A</a>');
    expect(out).not.toContain("/b/findings");
    expect(html(<FindingSummary rows={[]} t={en} />)).toContain("okf-findings__none");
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
      states: [],
      producer: null,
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
      states: [],
      producer: null,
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

  it("shows a web service with its producer and the version of each bundle", () => {
    const service: SourceResult = {
      ...results[1],
      source: { id: "notes", kind: "service", url: "https://okf.example.invalid/bundles" },
      bundles: [
        {
          ...results[1].bundles[0],
          name: "lamp",
          version: "0123456789abcdef",
          changedAt: "2026-12-25T14:30:00Z",
        },
      ],
      producer: "converter/1.0",
    };
    const out = html(<SourceList results={[service]} locale="en" t={en} />);
    expect(out).toContain("Web service notes");
    expect(out).toContain("converter/1.0");
    expect(out).toMatch(/lamp \(0123456789ab, changed [^)]*2026[^)]*\)/);
    expect(out).toContain(en.sources.noToken);
    expect(out).not.toContain('data-row="version"');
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

  it("say where the search looked", () => {
    expect(scopeWords([], "en", en)).toBe("all bundles");
    expect(scopeWords(["Machines", "Lamp Manual"], "en", en)).toBe("Machines and Lamp Manual");
    expect(scopeWords(["Maschinen", "Lampe"], "de", de)).toBe("Maschinen und Lampe");
    const where = "Machines";
    expect(
      html(<ResultCount q="x" total={1} from={1} to={1} where={where} t={en} />),
    ).toContain("1 result in Machines");
    expect(
      html(<ResultCount q="x" total={0} from={0} to={0} where={where} t={en} />),
    ).toContain("No results for “x” in Machines.");
    expect(
      html(<ResultCount q="x" total={30} from={21} to={30} where={where} t={de} />),
    ).toContain("30 Treffer in Machines, 21 bis 30 gezeigt");
  });

  it("show the filters set as chips that remove them", () => {
    expect(html(<ActiveFilters filter={{}} href={() => "?"} t={en} />)).toBe("");
    const filter = { type: "Task", tier: "human-reviewed" as const, current: true };
    expect(activeFilters(filter, en).map((a) => a.field)).toEqual(["type", "tier", "current"]);
    const out = html(
      <ActiveFilters
        filter={filter}
        href={(remove) => `?without=${remove.join(",")}`}
        t={en}
      />,
    );
    expect(out).toContain('href="?without=type"');
    expect(out).toContain('aria-label="Remove the filter Type: Task"');
    expect(out).toContain("Trust: Human-reviewed");
    expect(out).toContain(`href="?without=${FILTER_FIELDS.join(",")}"`);
    expect(out).toContain("Remove all filters");
    const facets = html(<SearchFacets result={null} filter={filter} t={en} />);
    expect(facets).toContain("Filter (3)");
    expect(facets).not.toMatch(/<details[^>]*open/);
  });

  it("offer only the wider searches that find something", () => {
    expect(html(<WiderSearch ways={[{ kind: "scope", href: "?a", total: 0 }]} t={en} />)).toBe(
      "",
    );
    const out = html(
      <WiderSearch
        ways={[
          { kind: "scope", href: "?a", total: 1 },
          { kind: "filters", href: "?b", total: 4 },
        ]}
        t={en}
      />,
    );
    expect(out).toContain("Search all bundles: 1 result");
    expect(out).toContain("Search without filters: 4 results");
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

  it("the type of a page is the first chip of the row of its tags", () => {
    const href = (tag: string) => `/tags/${tag}`;
    const row = html(
      <PageTags
        tags={["lamp"]}
        href={href}
        type={{ name: "Task", href: "/types/Task" }}
        t={en}
      />,
    );
    expect(row).toContain('aria-label="Type and keywords"');
    expect(row).toMatch(/aria-label="Concepts of type Task" href="\/types\/Task"/);
    expect(row.indexOf("okf-page-tags__type")).toBeLessThan(row.indexOf("okf-page-tags__tag"));
    // A page that is no concept names its kind without a link, and has no tags.
    const kind = html(<PageTags tags={[]} href={href} type={{ name: "Index" }} t={de} />);
    expect(kind).toContain('<span class="okf-page-tags__type">Index</span>');
    expect(kind).not.toContain("<a ");
    // Without a type the row is the tags alone, and nothing without either.
    expect(html(<PageTags tags={["lamp"]} href={href} t={en} />)).toContain(
      'aria-label="Keywords"',
    );
    expect(html(<PageTags tags={[]} href={href} t={en} />)).toBe("");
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

  it("related pages show title, description and an ambiguous path, and nothing when empty", () => {
    const page = { title: "Care", href: "/care", description: "Wipe it.", path: null };
    const out = html(
      <RelatedPages pages={[page, { ...page, href: "/two", path: "two/care.md" }]} t={de} />,
    );
    expect(out).toContain(de.reading.related);
    expect(out).toContain('href="/care"');
    expect(out.match(/okf-related__description/g)).toHaveLength(2);
    expect(out.match(/okf-related__path/g)).toHaveLength(1);
    expect(html(<RelatedPages pages={[]} t={en} />)).toBe("");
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
    // The title leads, the source follows in one line, place and type wait behind a summary.
    expect(hits.indexOf("okf-hit__title")).toBeLessThan(hits.indexOf("okf-hit__source"));
    expect(hits).toContain(en.search.hitDetails);
    expect(hits).not.toContain('<details class="okf-hit__more" open');
    // Two hits that only the path tells apart show it.
    const twin = { ...result.hits[0], pageId: "x", href: "/bundles/b/read/copy/of-it?x=1" };
    const twins = html(<SearchHits hits={[result.hits[0], twin]} t={en} />);
    expect(twins).toContain('<details class="okf-hit__more" open');
    // The address a reader can read, never the id of the page in the index.
    expect(twins).toContain(">/bundles/b/read/copy/of-it</span>");
    expect(twins).not.toContain(">x</span>");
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
