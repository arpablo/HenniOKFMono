import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { SearchField } from "@okfmono/okf-react/search-field";

/** The search field before any input: a form that works without JavaScript, and a combobox. */

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

const html = (t: typeof en) =>
  renderToStaticMarkup(
    <SearchField
      action="/search"
      suggest="/api/search?suggest=1"
      label="Search the bundle"
      placeholder="Search"
      t={t}
    />,
  );

describe("the search field", () => {
  it("is a form to the search page with a combobox named q", () => {
    const out = html(en);
    expect(out).toContain('action="/search"');
    expect(out).toContain('role="search"');
    expect(out).toContain('role="combobox"');
    expect(out).toContain('name="q"');
    expect(out).toContain('aria-label="Search the bundle"');
    expect(out).toContain('aria-expanded="false"');
    expect(out).toContain('aria-autocomplete="list"');
  });

  it("keeps the empty list hidden and names it, in both languages", () => {
    expect(html(en)).toMatch(/role="listbox" aria-label="Suggestions" hidden=""/);
    expect(html(de)).toContain('aria-label="Vorschläge"');
    expect(html(de)).toContain("Pfeiltasten wählen");
  });
});
