import type { ReactNode } from "react";
import { BookOpenIcon } from "@heroicons/react/24/outline";
import { GraphIcon, TagIcon, TypeIcon } from "@okfmono/okf-react/icons";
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
          <span className="okf-tool-icon">
            <GraphIcon />
          </span>
          {t.app.graph}
        </a>
        <a href="/tags">
          <span className="okf-tool-icon">
            <TagIcon />
          </span>
          {t.app.tags}
        </a>
        <a href="/types">
          <span className="okf-tool-icon">
            <TypeIcon />
          </span>
          {t.app.types}
        </a>
      </div>
      {hero}
      <div className="library-shelf">{children}</div>
    </main>
  );
}
