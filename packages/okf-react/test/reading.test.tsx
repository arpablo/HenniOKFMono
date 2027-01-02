import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ContractCard } from "@okfmono/okf-react/contract-card";
import { type RenderContext, OkfMarkdown } from "@okfmono/okf-react/markdown";
import type { Lookup } from "@okfmono/okf-react/path-field";
import {
  Badges,
  DeprecatedBanner,
  ProvenancePanel,
  SourcesPanel,
  StaleNotice,
} from "@okfmono/okf-react/trust";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { buildIndex } from "@okfmono/okf-index/build";
import { conceptFields, getBundle, pageByRoute } from "@okfmono/okf-index/read";
import type { Contract } from "@okfmono/okf/metadata";
import { pageTrust } from "@okfmono/okf/trust";
import { bundleView, mediaView, startHref, tableOfContents } from "@okfmono/okf-index/view";
import { outlineTree } from "@okfmono/okf-index/read";
import { readHref } from "@okfmono/okf/addresses";
import { FIXTURES, cleanUp, setIndex, tempDir } from "../../../test-support/helpers";

/**
 * The OKF components: the renderer with links, footnotes and images,
 * the contract card, the badges, banners and panels of trust with a
 * fixed clock, from the index of the fixtures.
 */

const LABELS: RenderContext["labels"] = {
  table: en.reading.table,
  codeBlock: en.reading.codeBlock,
  footnotes: en.reading.footnotes,
  hazards: en.reading.hazards,
  backToReference: en.reading.backToReference,
  sourceLink: en.reading.sourceLink,
  notWritten: en.reading.notWritten,
  notWrittenTitle: en.reading.notWrittenTitle,
  notLinked: en.reading.notLinked,
  sanctioned: en.reading.sanctioned,
  alerts: en.reading.alerts,
};

/** A small bundle known to the resolver, without an index. */
function context(over: Partial<RenderContext> = {}): RenderContext {
  const pages = new Set(["index.md", "guide/setup.md", "guide/index.md", "other.md"]);
  const assets = new Set(["images/a.png", "files/data.bin", "files/notes.txt"]);
  return {
    file: "guide/setup.md",
    files: { pages, assets, dirs: new Set(["", "guide", "images", "files"]), legacy: false },
    page: (file, fragment) =>
      pages.has(file)
        ? readHref("demo", file.replace(/(^|\/)index\.md$/, "").replace(/\.md$/, ""), fragment)
        : null,
    media: (file) =>
      file === "images/a.png"
        ? {
            href: "/media/demo/images/a.png?v=1",
            type: "image/png",
            width: 40,
            height: 30,
            image: true,
          }
        : file === "files/notes.txt"
          ? {
              href: "/media/demo/files/notes.txt?v=1",
              type: "text/plain",
              width: null,
              height: null,
              image: false,
            }
          : null,
    citations: [],
    sourceLabels: {},
    sanctionedLine: null,
    labels: LABELS,
    ...over,
  };
}

const html = (text: string, over: Partial<RenderContext> = {}) =>
  renderToStaticMarkup(<OkfMarkdown text={text} context={context(over)} />);

describe("the renderer: images in a sentence", () => {
  const ICON = 'class="okf-image okf-image--icon"';
  const image = "![The button](../images/a.png)";

  it("keeps a small image beside words in its line", () => {
    for (const text of [
      `Click ${image}.`,
      `1. Click ${image}.`,
      `1. Click ${image}.\n\n   Then wait.`,
      `**Start ${image}** it.`,
      `# The ${image} button`,
      `| Button | Meaning |\n| --- | --- |\n| ${image} | Start |`,
    ]) {
      expect(html(text), text).toContain(ICON);
    }
  });

  it("leaves an image that stands alone a block, also in a list", () => {
    for (const text of [
      image,
      `Text.\n\n${image}`,
      `1. ${image}\n\n   Click.`,
      `- ${image}\n  - Click.`,
    ]) {
      const out = html(text);
      expect(out, text).toContain('class="okf-image"');
      expect(out, text).not.toContain(ICON);
    }
  });

  it("leaves a large image a block, and one of unknown size", () => {
    for (const height of [65, null]) {
      const out = html(`See ${image}.`, {
        media: () => ({ href: "/a.png", type: "image/png", width: 90, height, image: true }),
      });
      expect(out).toContain('class="okf-image"');
      expect(out).not.toContain(ICON);
    }
  });
});

describe("the height of an icon", () => {
  const text = "See ![The button](../images/a.png).";
  const media = (height: number) => () => ({
    href: "/a.png",
    type: "image/png",
    width: 90,
    height,
    image: true,
  });

  it("is what the application says, and 0 leaves none", () => {
    expect(html(text, { iconHeight: 0 })).toContain('class="okf-image"');
    expect(html(text, { iconHeight: 29 })).toContain('class="okf-image"');
    expect(html(text, { iconHeight: 30 })).toContain('class="okf-image okf-image--icon"');
  });

  it("marks an image it shrinks, so that a click still opens it", () => {
    expect(html(text, { iconHeight: 500, media: media(400) })).toContain(
      'class="okf-image okf-image--icon okf-image--shrunk"',
    );
  });
});

describe("the renderer: footnotes", () => {
  const text = [
    "Revenue is recognized on delivery.[^policy] See also the note.[^note]",
    "",
    "[^policy]: Revenue Recognition Policy",
    "[^note]: An ordinary remark.",
  ].join("\n");
  const ctx = {
    citations: [
      { label: "policy", source: "source-policy" },
      { label: "note", source: null },
    ],
    sourceLabels: { "source-policy": "Revenue Recognition Policy (FY2026)" },
  };

  it("keep the ids, the data attributes and the visually hidden heading of remark-gfm", () => {
    const out = html(text, ctx);
    expect(out).toContain('href="#user-content-fn-policy"');
    expect(out).toContain('id="user-content-fnref-policy"');
    expect(out).toContain('data-footnote-ref="true"');
    expect(out).toContain('id="user-content-fn-policy"');
    expect(out).toContain('href="#user-content-fnref-policy"');
    expect(out).toContain("data-footnote-backref");
    expect(out).toMatch(/<h2 id="footnote-label" class="sr-only">Footnotes<\/h2>/);
    expect(out).toContain('aria-label="Back to reference 1"');
  });

  it("join a source by the label: tooltip on the reference, a link to the row on the definition", () => {
    const out = html(text, ctx);
    expect(out).toMatch(
      /<a[^>]*href="#user-content-fn-policy"[^>]*title="Revenue Recognition Policy \(FY2026\)"/,
    );
    expect(out).toContain(
      '<a href="#source-policy">Source: Revenue Recognition Policy (FY2026)</a>',
    );
    // An ordinary footnote has no source link.
    expect(out.match(/Source: /g)).toHaveLength(1);
    expect(out).not.toMatch(/href="#user-content-fn-note"[^>]*title=/);
  });

  it("are labelled in the language of the UI", () => {
    const out = html(text, {
      ...ctx,
      labels: {
        ...LABELS,
        footnotes: de.reading.footnotes,
        backToReference: de.reading.backToReference,
        sourceLink: de.reading.sourceLink,
      },
    });
    expect(out).toContain(">Fußnoten</h2>");
    expect(out).toContain('aria-label="Zurück zur Stelle 1"');
    expect(out).toContain("Quelle: Revenue Recognition Policy (FY2026)");
  });

  it("join only by the label as the index has it, never by position", () => {
    const out = html("Text.[^a]\n\n[^a]: Note.", {
      citations: [{ label: "a", source: null }],
      sourceLabels: { "source-1": "First source" },
    });
    expect(out).not.toContain("Source:");
    expect(out).not.toContain("First source");
  });
});

describe("the renderer: links through the one resolver", () => {
  it("a page of the bundle, with its anchor; a folder by its index.md", () => {
    const out = html("[Other](../other.md#part) and [guide](./) and [same](#top)");
    expect(out).toContain('href="/read/demo/other#part"');
    expect(out).toContain('href="/read/demo/guide"');
    expect(out).toContain('href="#top"');
  });

  it("reference-style links resolve like inline ones", () => {
    expect(html("[Other][o]\n\n[o]: ../other.md")).toContain('href="/read/demo/other"');
  });

  it("http, https and mailto stay links; another scheme is text without a link", () => {
    const out = html(
      "[web](https://okf.md) [mail](mailto:a@example.invalid) [bad](javascript:alert(1)) [ftp](ftp://example.invalid/x)",
    );
    expect(out).toContain(
      'href="https://okf.md" class="okf-link okf-link--external" rel="noopener noreferrer"',
    );
    expect(out).toContain('href="mailto:a@example.invalid"');
    expect(out).not.toContain('href="javascript:');
    expect(out).not.toContain('href="ftp:');
    expect(out).toContain('title="Not a link: ftp://example.invalid/x"');
  });

  it("an in-bundle target that does not exist is marked as not written yet", () => {
    const out = html("[Later](later.md)");
    expect(out).toContain('class="okf-link okf-link--broken"');
    expect(out).toContain('title="Not written yet: later.md"');
    expect(out).toContain('<span class="sr-only"> (not written yet)</span>');
    expect(out).not.toContain("<a ");
  });

  it("outside the bundle root and into a dot path is text; never read", () => {
    const out = html("[out](../../etc/passwd) [hidden](../.git/config)");
    expect(out).not.toContain("<a ");
    expect(out.match(/okf-link--text/g)).toHaveLength(2);
  });

  it("a served file goes to the media route; a file of another type stays text", () => {
    const out = html("[notes](../files/notes.txt) [data](../files/data.bin)");
    expect(out).toContain('href="/media/demo/files/notes.txt?v=1"');
    expect(out).not.toMatch(/href="[^"]*data\.bin/);
    expect(out).toContain('title="Not a link: files/data.bin"');
  });

  it("a link to an image is marked for the image viewer, another file is not", () => {
    expect(html("[The button](../images/a.png)")).toContain(
      '<a href="/media/demo/images/a.png?v=1" class="okf-link okf-link--file" data-okf-image="true">',
    );
    expect(html("[notes](../files/notes.txt)")).not.toContain("data-okf-image");
  });

  it("[[wikilinks]] and raw HTML stay no links and no markup", () => {
    const out = html('[[Setup]] <script>alert(1)</script> <a href="x">x</a>');
    expect(out).toContain("[[Setup]]");
    expect(out).not.toContain("<script>");
    expect(out).not.toContain('<a href="x"');
  });
});

describe("the renderer: images and element ids", () => {
  it("an image of the bundle with its size; outside or missing ones are never loaded", () => {
    const out = html(
      "![Plan](../images/a.png) ![Far](https://example.invalid/x.png) ![Gone](../images/b.png)",
    );
    expect(out).toMatch(
      /<img id="okf-[0-9a-f]{8}" src="\/media\/demo\/images\/a.png\?v=1" alt="Plan" width="40" height="30"/,
    );
    expect(out).not.toContain("example.invalid");
    expect(out).toContain('<span class="okf-image-missing">Far</span>');
    expect(out).toContain('<span class="okf-image-missing">Gone</span>');
  });

  it("an image of another server is loaded only where the context asks for it", () => {
    const out = html(
      "![Far](https://example.invalid/x.png) ![Near](//example.invalid/y.png) " +
        "![Odd](javascript:alert) ![Data](data:image/png;base64,AA) ![Gone](../images/b.png)",
      { webImages: true },
    );
    expect(out).toContain('src="https://example.invalid/x.png" alt="Far"');
    expect(out).toContain('src="https://example.invalid/y.png" alt="Near"');
    expect(out.match(/referrerPolicy="no-referrer"/gi)).toHaveLength(2);
    for (const alt of ["Odd", "Data", "Gone"]) {
      expect(out).toContain(`<span class="okf-image-missing">${alt}</span>`);
    }
  });

  it("headings move one level down with the slug of their text, ties with a counter", () => {
    const out = html("# Setup\n\n## Setup\n\nSame text.\n\nSame text.");
    expect(out).toContain('<h2 id="setup">Setup</h2>');
    expect(out).toContain('<h3 id="setup-2">Setup</h3>');
    const ids = [...out.matchAll(/<p id="(okf-[0-9a-f]{8}(?:-2)?)">/g)].map((m) => m[1]);
    expect(ids).toHaveLength(2);
    expect(ids[1]).toBe(`${ids[0]}-2`);
  });

  it("the sanctioned computation block carries its label", () => {
    const out = html("# Computation\n\n```sql\nSELECT 1\n```\n", { sanctionedLine: 3 });
    expect(out).toContain('<figure id="okf-computation" class="okf-sanctioned">');
    expect(out).toContain("Sanctioned computation");
  });
});

const LOOKUP: Lookup = {
  page: (file) =>
    file === "skills/run.md" ? { href: "/read/demo/skills/run", title: "Run it" } : null,
  media: (file) =>
    file === "attesters/check.py"
      ? {
          href: "/media/demo/attesters/check.py?v=1",
          type: "text/plain",
          width: null,
          height: null,
          image: false,
        }
      : null,
};

const CONTRACT: Contract = {
  runtime: "bigquery",
  parameters: [{ name: "year", type: "integer", required: true }],
  computation: { source: "inline", block: { lang: "sql", code: "SELECT 1", line: 5 } },
  executor: {
    resource: { raw: "/skills/run.md", state: "page", file: "skills/run.md", pageId: "x" },
    receipt: ["job_id", "executed_sql"],
  },
  attester: {
    resource: {
      raw: "/attesters/check.py",
      state: "asset",
      file: "attesters/check.py",
      mediaType: "text/plain",
    },
  },
  attestable: true,
  reasons: [],
};

describe("the renderer: alerts", () => {
  it("make a blockquote with a marker an alert of its kind, under its title", () => {
    const out = html("> [!TIP]\n> Save often.\n\n> [!caution]\n> Hot.");
    expect(out).toContain('class="okf-alert okf-alert--tip" data-okf-alert="tip"');
    expect(out).toContain('<p class="okf-alert__title">Tip</p>');
    expect(out).toContain("Save often.");
    expect(out).toContain('data-okf-alert="caution"');
    expect(out).not.toContain("[!");
    expect(out).not.toContain("<blockquote");
  });
  it("leave a blockquote without a marker, or with text after it, as it is", () => {
    const out = html("> Plain.\n\n> [!TIP] Inline.\n\n> [!OTHER]\n> x");
    expect(out.match(/<blockquote>/g)).toHaveLength(3);
    expect(out).not.toContain("okf-alert");
  });
});

describe("the renderer: embeds", () => {
  const text = [
    "## Steps",
    "",
    "1. Begin.",
    "",
    '   [Other](../other.md#part "embed")',
    "",
    'In a sentence [other](../other.md "embed") is a link.',
    "",
    '[Gone](../gone.md "embed")',
  ].join("\n");

  it("hand a link that stands alone in its paragraph to the context, with its place", () => {
    const seen: unknown[] = [];
    const out = html(text, {
      embed: (place) => {
        seen.push(place);
        return <aside data-set-in={place.file}>Set in.</aside>;
      },
    });
    expect(seen).toEqual([
      { file: "other.md", fragment: "part", offset: text.indexOf("[Other]") },
    ]);
    expect(out).toContain('<li id="okf-');
    expect(out).toContain('<aside data-set-in="other.md">Set in.</aside>');
    expect(out).not.toContain(">Other</a>");
    // In running text and with a target that is no page it stays what it is.
    expect(out).toContain('href="/read/demo/other">other</a>');
    expect(out).toContain("okf-link--broken");
  });

  it("leave the link where the context sets nothing in, or does not set in at all", () => {
    expect(html(text, { embed: () => null })).toContain(">Other</a>");
    const out = html(text);
    expect(out).toContain('href="/read/demo/other#part">Other</a>');
    expect(out).not.toContain("<aside");
  });

  it("move the headings of a text that is set in below its place", () => {
    expect(html("## One\n\n### Two", { headingShift: 2, elementIds: false })).toBe(
      "<h5>One</h5>\n<h6>Two</h6>",
    );
    expect(html("## One", { headingShift: -4, elementIds: false })).toBe("<h2>One</h2>");
  });

  it("say the level of a heading below the sixth", () => {
    expect(html("## One\n\n### Two", { headingShift: 3, elementIds: false })).toBe(
      '<h6>One</h6>\n<h6 aria-level="7">Two</h6>',
    );
  });

  it("keep the IDs, anchors and footnotes of several texts on one page apart", () => {
    const out = html("## One\n\nSee [One](#one).[^a]\n\n[^a]: A note.", {
      idPrefix: "x--",
      footnotesLevel: 4,
    });
    expect(out).toContain('<h3 id="x--one">');
    expect(out).toContain('href="#x--one"');
    expect(out).toContain('href="#x--user-content-fn-a"');
    expect(out).toContain('<li id="x--user-content-fn-a"');
    expect(out).toContain('aria-describedby="x--footnote-label"');
    expect(out).toContain('<h4 id="x--footnote-label"');
  });
});

describe("the renderer: safety messages", () => {
  const block =
    "```warning\nlevel: caution\nsignal: ANYTHING\ntitle: Hot surface\nsymbol: ../images/a.png\n\nKeep away.\n\n- Wait.\n```";

  it("show a block warning as a box with the signal word of its level", () => {
    const out = html(block, { warningBlocks: true });
    expect(out).toContain('class="okf-hazard okf-hazard--caution" data-okf-hazard="caution"');
    expect(out).toContain('aria-label="Safety message: CAUTION"');
    expect(out).toContain('<span class="okf-hazard__signal">CAUTION</span>');
    expect(out).toContain('<p class="okf-hazard__title">Hot surface</p>');
    expect(out).toContain('src="/media/demo/images/a.png?v=1"');
    expect(out).toContain("<li>Wait.</li>");
    expect(out).not.toContain("<pre");
    expect(out).not.toContain("ANYTHING");
  });
  it("take the word of the author for a level they do not know", () => {
    const out = html("```warning\nlevel: environment\nsignal: ENVIRONMENT\n\nRecycle.\n```", {
      warningBlocks: true,
    });
    expect(out).toContain(
      'class="okf-hazard okf-hazard--environment" data-okf-hazard="unknown"',
    );
    expect(out).toContain('<span class="okf-hazard__signal">ENVIRONMENT</span>');
  });
  it("leave the block a code block where the context does not ask for boxes", () => {
    const out = html(block);
    expect(out).toContain("<pre");
    expect(out).not.toContain("okf-hazard");
  });
});

describe("the contract card", () => {
  it("shows runtime, parameters, computation, executor with receipt and attester", () => {
    const out = renderToStaticMarkup(
      <ContractCard
        contract={CONTRACT}
        attestability={{ attestable: true, reasons: [], dueForReview: false }}
        lookup={LOOKUP}
        t={en}
      />,
    );
    expect(out).toContain("<code>bigquery</code>");
    expect(out).toMatch(
      /<td><code>year<\/code><\/td><td><code>integer<\/code><\/td><td>yes<\/td>/,
    );
    expect(out).toContain('href="#okf-computation"');
    expect(out).toContain('href="/read/demo/skills/run"');
    expect(out.replace(/<\/?span>/g, "")).toContain(
      "A run returns: <code>job_id</code>, <code>executed_sql</code>",
    );
    expect(out).toContain('href="/media/demo/attesters/check.py?v=1"');
    expect(out).toContain("<strong>Attestable</strong>");
  });

  it("never offers to run anything and never says attested, verified value or passed", () => {
    const out = renderToStaticMarkup(
      <ContractCard
        contract={{ ...CONTRACT, attester: null, attestable: false, reasons: ["no-attester"] }}
        attestability={{ attestable: false, reasons: ["no-attester"], dueForReview: true }}
        lookup={LOOKUP}
        t={en}
      />,
    );
    expect(out).toContain("Not attestable: no attester");
    expect(out).toContain("due for review");
    expect(out).not.toMatch(/<button|<form|<input/);
    expect(out).not.toMatch(/\battested\b|verified value|passed/i);
  });
});

describe("with the fixtures in the index and a fixed clock", () => {
  let restore: () => void;
  let dir: string;
  beforeAll(() => {
    dir = tempDir("reading");
    restore = setIndex(dir);
    const locations = [
      "okf-acme-retail",
      "okf-appendix-a",
      "okf-01-legacy",
      "okf-02-legacy",
    ].map((name) => ({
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
  afterEach(() => {
    vi.useRealTimers();
  });
  afterAll(() => {
    restore();
    cleanUp();
  });

  const at = (iso: string) => new Date(iso);
  const trustOf = (bundle: string, route: string, now: string) => {
    const page = pageByRoute(bundle, route)!;
    return { page, ...pageTrust(conceptFields(page), at(now)) };
  };
  const lookupOf = (bundle: string): Lookup => {
    const view = bundleView(getBundle(bundle)!);
    return {
      page: (file) => {
        const p = view.byFile.get(file);
        return p ? { href: readHref(bundle, p.route), title: p.title } : null;
      },
      media: (file) => mediaView(view, file),
    };
  };

  it("badges per tier; no tier badge in a bundle without trust fields", () => {
    const now = "2026-11-30T00:00:00Z";
    const badge = (bundle: string, route: string) => {
      const v = trustOf(bundle, route, now);
      return renderToStaticMarkup(
        <Badges
          trust={v.trust}
          lifecycle={v.lifecycle}
          showTier={getBundle(bundle)!.usesTrust}
          t={en}
        />,
      );
    };
    expect(badge("okf-acme-retail", "metrics/revenue")).toContain("Human-reviewed");
    expect(badge("okf-acme-retail", "skills/run-on-bq")).toContain("Unverified");
    expect(badge("okf-appendix-a", "computations/profit")).toContain("Machine-confirmed");
    expect(badge("okf-acme-retail", "metrics/revenue")).toContain(
      'aria-label="Human-reviewed, show the provenance"',
    );
    expect(getBundle("okf-01-legacy")!.usesTrust).toBe(false);
    expect(badge("okf-01-legacy", "guides/onboarding")).toBe("");
  });

  it("the deprecated banner links the direct replacement", () => {
    const v = trustOf("okf-acme-retail", "metrics/gross-margin-legacy", "2026-11-30T00:00:00Z");
    expect(v.lifecycle.display).toBe("deprecated");
    const out = renderToStaticMarkup(
      <DeprecatedBanner
        superseded={v.page.superseded}
        lookup={lookupOf("okf-acme-retail")}
        t={en}
      />,
    );
    expect(out).toContain(
      "<strong>Deprecated.</strong> This page is kept for links and history.",
    );
    expect(out).toMatch(
      /Replaced by <a [^>]*href="\/read\/okf-acme-retail\/metrics\/gross-margin"[^>]*>Gross Margin<\/a>/,
    );
  });

  it("the banner of a legacy bundle follows the path from the root (§12.1)", () => {
    const v = trustOf("okf-02-legacy", "metrics/revenue-old", "2026-11-30T00:00:00Z");
    const out = renderToStaticMarkup(
      <DeprecatedBanner
        superseded={v.page.superseded}
        lookup={lookupOf("okf-02-legacy")}
        t={en}
      />,
    );
    expect(out).toContain('href="/read/okf-02-legacy/metrics/revenue"');
  });

  it("a replacement that does not resolve shows its raw path", () => {
    const out = renderToStaticMarkup(
      <DeprecatedBanner
        superseded={{ raw: "metrics/nowhere.md", state: "unresolved" }}
        lookup={lookupOf("okf-acme-retail")}
        t={en}
      />,
    );
    expect(out).toContain(
      '<code class="okf-raw">metrics/nowhere.md</code>, replacement not found',
    );
  });

  it("due for review from stale_after only: before, at and after the instant", () => {
    const notice = (now: string) => {
      const v = trustOf("okf-acme-retail", "metrics/revenue", now);
      return renderToStaticMarkup(<StaleNotice staleness={v.staleness} locale="en" t={en} />);
    };
    expect(notice("2026-12-30T23:59:59Z")).toBe("");
    expect(notice("2026-12-31T00:00:00Z")).toContain("Due for review since");
    expect(notice("2027-03-01T00:00:00Z")).toContain(
      "Stale means the content should be checked again, not that it is wrong.",
    );
    expect(notice("2027-03-01T00:00:00Z")).not.toMatch(/outdated|wrong\.<\/strong>/);
    const malformed = renderToStaticMarkup(
      <StaleNotice staleness={{ state: "malformed", raw: "next year" }} locale="en" t={en} />,
    );
    expect(malformed).toContain(
      'Review date malformed: <code class="okf-raw">next year</code>',
    );
  });

  it("the provenance panel: generation, history with states, the sentence of the tier", () => {
    const v = trustOf("okf-acme-retail", "metrics/revenue", "2026-11-30T00:00:00Z");
    const out = renderToStaticMarkup(
      <ProvenancePanel
        trust={v.trust}
        tier={v.trust.tier}
        generated={v.page.generated}
        staleness={v.staleness}
        usesTrust
        locale="en"
        t={en}
      />,
    );
    expect(out).toContain('<details id="okf-provenance"');
    expect(out).toContain("Human-reviewed: a person verified this after its last change.");
    expect(out).toMatch(/Generated by .*reference_agent.*on .*30 June 2026/);
    expect(out).toContain("(current)");
    expect(out).toContain("Due for review on");
    const none = renderToStaticMarkup(
      <ProvenancePanel
        trust={v.trust}
        tier="unverified"
        generated={null}
        staleness={{ state: "absent" }}
        usesTrust={false}
        locale="en"
        t={en}
      />,
    );
    expect(none).toContain("No trust information");
  });

  it("an older human event stays in the history as before the last change", () => {
    const v = trustOf("okf-acme-retail", "metrics/revenue", "2026-11-30T00:00:00Z");
    const older = pageTrust(
      {
        ...conceptFields(v.page),
        verified: v.page.verified.map((e) => ({
          ...e,
          at: {
            state: "instant",
            ms: Date.parse("2026-01-01T00:00:00Z"),
            iso: "2026-01-01T00:00:00.000Z",
            dateOnly: false,
            raw: "2026-01-01T00:00:00Z",
          },
        })),
      },
      at("2026-11-30T00:00:00Z"),
    );
    expect(older.trust.tier).toBe("unverified");
    const out = renderToStaticMarkup(
      <ProvenancePanel
        trust={older.trust}
        tier={older.trust.tier}
        generated={v.page.generated}
        staleness={older.staleness}
        usesTrust
        locale="en"
        t={en}
      />,
    );
    expect(out).toContain("(before the last change)");
  });

  it("the sources panel: one row per entry with its anchor, author and change", () => {
    const v = trustOf("okf-acme-retail", "computations/revenue-ytd", "2026-11-30T00:00:00Z");
    const out = renderToStaticMarkup(
      <SourcesPanel
        sources={v.page.sources}
        usageWindow={v.page.usageWindow}
        lookup={lookupOf("okf-acme-retail")}
        locale="en"
        t={en}
      />,
    );
    expect(out).toContain('<li id="source-revenue-policy"');
    expect(out).toContain('<li id="source-orders-table"');
    expect(out).toMatch(
      /href="\/read\/okf-acme-retail\/policies\/revenue-recognition"[^>]*>Revenue Recognition Policy \(FY2026\)</,
    );
    expect(out).toContain("jsmith@acme");
    expect(out).toContain("Source changed on");
  });

  it("the tile leads to the first page; the outline becomes the table of contents", () => {
    const b = getBundle("okf-acme-retail")!;
    expect(startHref(b)).toBe("/read/okf-acme-retail");
    const view = bundleView(b);
    const page = pageByRoute(b.slug, "metrics/revenue")!;
    const toc = tableOfContents(view, outlineTree(b.slug), page.pageId);
    expect(toc[0]).toMatchObject({
      title: null,
      entries: [{ text: "Acme Retail", href: "/read/okf-acme-retail" }],
    });
    const active = JSON.stringify(toc).match(/"text":"Revenue","href":"[^"]+","active":true/);
    expect(active).not.toBeNull();
  });
});
