import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { PageRelation } from "@okfmono/okf-index/profile";
import { ConceptPanel, conceptPlaceId } from "@okfmono/okf-react/concept-panel";
import { okfEn } from "@okfmono/okf-react/labels-en";
import { ELEMENT } from "@okfmono/okf-comments/model";

/** The panel "Concept" as an area of places for the comment mode. */

const relation = (name: string, title: string, pageId: string): PageRelation => ({
  type: name as PageRelation["type"],
  name,
  inverse: false,
  target: { kind: "page", bundle: "fina-s2", route: pageId, pageId, title },
});

function render(relations: PageRelation[]) {
  return renderToStaticMarkup(
    <ConceptPanel
      scp={{ id: "urn:fina:boiler", revision: 2, lang: "en" }}
      relations={relations}
      bundle="fina-s2"
      conceptHref={(id) => `/concept/${id}`}
      href={(p) => `/bundles/${p.bundle}/read/${p.route}`}
      bundleTitle={() => null}
      t={okfEn}
    />,
  );
}

describe("the places of the panel Concept", () => {
  it("marks the panel and its fields with element IDs and excerpts", () => {
    const html = render([relation("variant-of", "Thermoblock", "thermoblock")]);
    expect(html).toContain("data-comment-concept");
    // The concept as a whole is the page as a whole, not a field of the panel.
    expect(html).not.toContain('data-comment-excerpt="urn:fina:boiler"');
    expect(html).toContain('data-comment-excerpt="variant-of: Thermoblock"');
    expect(html).toContain(
      'data-comment-excerpt="id: urn:fina:boiler · revision: 2 · lang: en"',
    );
    const id = conceptPlaceId("relation", "variant-of", "fina-s2/thermoblock");
    expect(html).toContain(`id="${id}"`);
  });

  it("keeps the ID of a relation when another one comes before it", () => {
    const one = relation("variant-of", "Thermoblock", "thermoblock");
    const before = render([one]);
    const after = render([relation("requires", "Pump", "pump"), one]);
    const id = conceptPlaceId("relation", "variant-of", "fina-s2/thermoblock");
    expect(before).toContain(`id="${id}"`);
    expect(after).toContain(`id="${id}"`);
  });

  it("gives element IDs the comments accept, apart for targets that read alike", () => {
    const a = conceptPlaceId("relation", "see-also", "urn:x:a/b");
    const b = conceptPlaceId("relation", "see-also", "urn:x:a b");
    expect(a).toMatch(ELEMENT);
    expect(a).not.toBe(b);
    expect(conceptPlaceId("relation", "x".repeat(500)).length).toBeLessThan(200);
  });
});
