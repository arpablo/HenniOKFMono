import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NO_MARKERS } from "@okfmono/okf-index/search";
import type { TaggedPage } from "@okfmono/okf-index/tag-model";
import type { Definition } from "@okfmono/okf-index/vocabulary";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { TagCloud, TaggedPages, TypeCloud } from "@okfmono/okf-react/tags";

/** The tag cloud and the list of the pages of a tag. */

const html = (node: React.ReactElement) => renderToStaticMarkup(node);
const href = (tag: string) => `/tags/${encodeURIComponent(tag)}`;

describe("the tag cloud", () => {
  it("links every tag, sized by its count, with the count in words", () => {
    const out = html(
      <TagCloud
        tags={[
          { tag: "finance", count: 40 },
          { tag: "headline metric", count: 1 },
          { tag: "revenue", count: 6 },
        ]}
        href={href}
        t={en}
      />,
    );
    expect(out).toContain('aria-label="Tag cloud"');
    expect(out).toContain('href="/tags/finance"');
    expect(out).toContain('href="/tags/headline%20metric"');
    expect(out).toMatch(/data-step="5" class="[^"]*step-5" href="\/tags\/finance"/);
    expect(out).toContain("okf-tag-cloud__step-1");
    expect(out).toContain("40 pages");
    expect(out).toContain("1 page");
  });

  it("shows the other names of a tag and of a type beside it, outside the link", () => {
    const definition = (kind: "tag" | "type", name: string, aliases: string[]): Definition => ({
      kind,
      name,
      aliases,
      description: "What it means.",
      bundle: "words",
      bundleTitle: "Words",
      pageId: name,
      route: name,
      shared: true,
    });
    const tags = html(
      <TagCloud
        tags={[
          {
            tag: "descaling",
            count: 2,
            definition: definition("tag", "descaling", ["entkalken"]),
          },
          { tag: "map", count: 2, definition: definition("tag", "map", []) },
        ]}
        href={href}
        t={de}
      />,
    );
    expect(tags).toMatch(/<\/a><span class="okf-tag-cloud__aliases"> auch entkalken<\/span>/);
    expect(tags.match(/okf-tag-cloud__aliases/g)).toHaveLength(1);
    const types = html(
      <TypeCloud
        types={[
          {
            type: "Procedure",
            count: 3,
            definition: definition("type", "Procedure", ["Playbook", "Runbook"]),
          },
        ]}
        href={href}
        t={en}
      />,
    );
    expect(types).toContain("also Playbook, Runbook");
  });

  it("says so when there is no tag, in German too", () => {
    expect(html(<TagCloud tags={[]} href={href} t={en} />)).toContain("okf-tag-cloud__none");
    expect(html(<TagCloud tags={[{ tag: "a", count: 2 }]} href={href} t={de} />)).toContain(
      'aria-label="Tag-Wolke"',
    );
  });
});

describe("the pages of a tag", () => {
  it("lists title, bundle, type and description, linked", () => {
    const pages: TaggedPage[] = [
      {
        bundle: "shop",
        bundleTitle: "Shop",
        pageId: "0".repeat(32),
        title: "Revenue",
        description: "Money in.",
        type: "Metric",
        href: "/read/shop/metrics/revenue",
        markers: { ...NO_MARKERS, deprecated: true },
      },
    ];
    const out = html(<TaggedPages pages={pages} tag="finance" t={en} />);
    expect(out).toContain('aria-label="Pages with the tag finance"');
    expect(out).toContain('href="/read/shop/metrics/revenue"');
    expect(out).toContain("Shop");
    expect(out).toContain("Metric");
    expect(out).toContain("Money in.");
    expect(out).not.toContain('href="/b/');
    const linked = html(
      <TaggedPages
        pages={pages}
        tag="finance"
        bundleHref={(b) => `/b/${b}`}
        typeHref={(t) => `/types/${t}`}
        t={en}
      />,
    );
    expect(linked).toMatch(/href="\/b\/shop"[^>]*>Shop</);
    expect(linked).toMatch(/href="\/types\/Metric"[^>]*>Metric</);
  });
});
