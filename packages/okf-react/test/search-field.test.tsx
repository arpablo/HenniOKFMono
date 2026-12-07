import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { SearchField } from "@okfmono/okf-react/search-field";

/** The search before any click: the magnifier, closed; the panel opens in the browser. */

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

const html = (t: typeof en) =>
  renderToStaticMarkup(
    <SearchField
      action="/search"
      suggest="/api/search?suggest=1"
      title="Search"
      label="Search the bundle"
      placeholder="Search"
      t={t}
    />,
  );

describe("the search field", () => {
  it("is a magnifier named by its title, closed at first", () => {
    const out = html(en);
    expect(out).toContain('aria-label="Search"');
    expect(out).toContain('aria-expanded="false"');
    expect(out).toContain("<svg");
    expect(out).not.toContain('role="combobox"');
  });
});
