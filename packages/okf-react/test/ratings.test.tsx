import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AccountMenu } from "@okfmono/okf-react/accounts";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { FavoriteList, RatingLine, summaryText } from "@okfmono/okf-react/ratings";

/** The stars of a page and the favorites, rendered to HTML on the server. */

const initial = { stars: 4 as const, summary: { count: 2, average: 3.5 } };

describe("ratings", () => {
  it("writes the average in the notation of the language", () => {
    expect(summaryText({ count: 2, average: 3.5 }, "en", en)).toContain("3.5");
    expect(summaryText({ count: 2, average: 3.5 }, "de", de)).toContain("3,5");
    expect(summaryText({ count: 0, average: null }, "en", en)).toBe(en.ratings.noRatings);
  });

  it("offers the stars to whoever may rate, and a guest the way to sign in", () => {
    const rater = renderToStaticMarkup(
      <RatingLine initial={initial} action={async () => null} locale="en" t={en} />,
    );
    expect(rater).toContain('role="radiogroup"');
    expect(rater.match(/role="radio"/g)).toHaveLength(5);
    expect(rater).toContain('aria-checked="true"');
    const guest = renderToStaticMarkup(
      <RatingLine initial={initial} signInHref="/sign-in?next=%2F" locale="de" t={de} />,
    );
    expect(guest).not.toContain('role="radiogroup"');
    expect(guest).toContain(de.ratings.signInToRate);
    expect(guest).toContain("3,5");
  });

  it("lists the favorites from the chosen stars on and marks a page that is gone", () => {
    const html = renderToStaticMarkup(
      <FavoriteList
        favorites={[
          { key: "a", title: "Alpha", href: "/read/a", stars: 5, at: "2026-12-01T00:00:00Z" },
          { key: "b", title: "Beta", href: null, stars: 4, at: "2026-12-02T00:00:00Z" },
          { key: "c", title: "Gamma", href: "/read/c", stars: 2, at: "2026-12-03T00:00:00Z" },
        ]}
        min={4}
        locale="en"
        t={en}
      />,
    );
    expect(html).toContain('href="/read/a"');
    expect(html).toContain("Beta");
    expect(html).toContain(en.ratings.gone);
    expect(html).not.toContain("Gamma");
    expect(html).toContain(en.ratings.hiddenOne);
    expect(html).toContain(en.ratings.showAllRated);
  });

  it("the menu offers the favorites to a user and the admin", () => {
    const props = {
      signInHref: "/sign-in",
      accountHref: "/account",
      usersHref: "/users",
      favorites: { href: "/favorites", label: en.ratings.favorites },
    };
    const as = (role: "user" | "admin" | "agent") =>
      renderToStaticMarkup(<AccountMenu who={{ name: "Uli", role }} {...props} t={en} />);
    expect(as("user")).toContain('href="/favorites"');
    expect(as("admin")).toContain('href="/favorites"');
    expect(as("agent")).not.toContain('href="/favorites"');
    expect(renderToStaticMarkup(<AccountMenu who={null} {...props} t={en} />)).not.toContain(
      "/favorites",
    );
  });
});
