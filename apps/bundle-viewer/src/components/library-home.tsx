import type { ReactNode } from "react";
import { ArrowUpRightIcon, BookOpenIcon } from "@heroicons/react/24/outline";
import { Magnifier } from "@okfmono/okf-react/search-field";
import type { CollectionLayout } from "../lib/layout";
import type { LibraryState } from "../lib/library";
import type { Texts } from "../i18n/en";

export function LibraryHome({
  layout,
  library,
  t,
  hero,
  children,
}: {
  layout: CollectionLayout;
  library: LibraryState;
  t: Texts;
  hero: ReactNode;
  children: ReactNode;
}) {
  const pages = library.bundles.reduce((sum, b) => sum + b.concepts + b.otherPages, 0);
  return (
    <main className={"collection library-" + layout}>
      <div className="library-head">
        <div className="library-art">
          <img
            className="library-artwork"
            src={"/layouts/" + layout + ".svg"}
            alt=""
            fetchPriority="high"
          />
        </div>
        <div className="library-intro">
          <p className="library-label">
            <BookOpenIcon aria-hidden="true" />
            {t.libraryHome.library}
          </p>
          <h1>{library.title ?? t.app.title}</h1>
          <form action="/search" role="search">
            <label htmlFor="home-q" className="sr-only">
              {t.searchPage.field}
            </label>
            <Magnifier />
            <input id="home-q" type="search" name="q" placeholder={t.searchPage.placeholder} />
            <button type="submit">{t.searchPage.submit}</button>
          </form>
        </div>
      </div>
      <div className="library-index">
        <p>
          <strong>{library.bundles.length}</strong> {t.home.bundles}
        </p>
        <p>
          <strong>{pages}</strong> {t.libraryHome.pages}
        </p>
        <a href="/graph">
          {t.app.graph}
          <ArrowUpRightIcon aria-hidden="true" />
        </a>
        <a href="/tags">
          {t.app.tags}
          <ArrowUpRightIcon aria-hidden="true" />
        </a>
        <a href="/types">
          {t.app.types}
          <ArrowUpRightIcon aria-hidden="true" />
        </a>
      </div>
      {hero}
      <div className="library-shelf">{children}</div>
    </main>
  );
}
