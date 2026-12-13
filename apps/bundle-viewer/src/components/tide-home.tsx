import type { ReactNode } from "react";
import { tagCloud } from "@okfmono/okf-index/tags";
import { typeCounts } from "@okfmono/okf-index/type-pages";
import { currentVisitor } from "@okfmono/okf-next/session";
import { FAVORITES_PATH, ACCOUNT_PATHS, signInPath } from "@okfmono/okf-next/paths";
import {
  ArchiveIcon,
  GraphIcon,
  TagIcon,
  TypeIcon,
  PersonIcon,
  GearIcon,
  ClockIcon,
  ReviewedIcon,
} from "@okfmono/okf-react/icons";
import { Magnifier } from "@okfmono/okf-react/search-field";
import type { Texts } from "../i18n/en";
import { bundleAddress, tagAddress, SETTINGS_PATH } from "../lib/addresses";
import type { Loaded } from "../lib/load";
import type { readingLists } from "../lib/reading-list";

export async function TideHome({
  loaded,
  locale,
  t,
  children,
  hero,
  lists,
}: {
  loaded: Extract<Loaded, { state: "ready" }>;
  locale: string;
  t: Texts;
  children: ReactNode;
  hero: ReactNode;
  lists: Awaited<ReturnType<typeof readingLists>>;
}) {
  const { library } = loaded;
  const who = await currentVisitor();

  const last = lists?.enabled ? lists.recent.find((row) => row.href) : null;
  const tags = tagCloud({}, locale) ?? [];
  const types = typeCounts({}, locale) ?? [];
  const sizes = library.bundles.map((b) => ({
    title: b.title,
    count: b.concepts + b.otherPages,
    href: bundleAddress(b.slug),
  }));
  const pages = sizes.reduce((sum, b) => sum + b.count, 0);
  const l = t.tide;
  const stats = [
    { title: t.home.bundles, n: sizes.length, icon: ArchiveIcon, href: "/?view=all#library" },
    { title: l.pages, n: pages, icon: GraphIcon, href: "/graph" },
    { title: t.app.tags, n: tags.length, icon: TagIcon, href: "/tags" },
    { title: t.app.types, n: types.length, icon: TypeIcon, href: "/types" },
  ];
  const top = sizes.sort((a, b) => b.count - a.count).slice(0, 5);
  const popular = tags.sort((a, b) => b.count - a.count).slice(0, 5);
  return (
    <main className="tide">
      <nav className="tide-rail" aria-label={l.library}>
        <a className="tide-user" href={who ? ACCOUNT_PATHS.account : signInPath()}>
          <span aria-hidden="true" />
          {who?.name ?? t.accounts.signIn.submit}
        </a>
        <a href="#library" aria-current="page">
          <ArchiveIcon />
          {l.library}
        </a>
        {lists && (
          <>
            <a href={FAVORITES_PATH}>
              <ReviewedIcon />
              {t.ratings.favorites}
            </a>
            <a href={FAVORITES_PATH + "#history"}>
              <ClockIcon />
              {t.personal.history}
            </a>
          </>
        )}
        <a href="/graph">
          <GraphIcon />
          {t.app.graph}
        </a>
        <a href="/tags">
          <TagIcon />
          {t.app.tags}
        </a>
        <a href="/types">
          <TypeIcon />
          {t.app.types}
        </a>
        {who?.role === "admin" && (
          <a href={SETTINGS_PATH}>
            <GearIcon />
            {t.app.settings}
          </a>
        )}
      </nav>
      <div className="tide-main">
        <div className="tide-head">
          <h1>{l.overview}</h1>
          <form role="search" action="/search">
            <button aria-label={t.searchPage.submit}>
              <Magnifier />
            </button>
            <input
              aria-label={t.searchPage.field}
              type="search"
              name="q"
              placeholder={t.searchPage.placeholder}
            />
          </form>
          <a
            href={who ? ACCOUNT_PATHS.account : signInPath()}
            aria-label={who?.name ?? t.accounts.signIn.submit}
          >
            <PersonIcon />
          </a>
        </div>
        {hero ?? (
          <div className="tide-hero">
            <div>
              <h2>
                {l.hello}
                {who ? ", " + who.name : ""}!
              </h2>
              <p>{last?.title ?? l.next}</p>
              <a href={last?.href ?? (sizes.length === 1 ? sizes[0].href : "#library")}>
                {last ? l.resume : l.browse}
              </a>
            </div>
          </div>
        )}
        <div className="tide-stats">
          {stats.map(({ title, n, icon: Icon, href }) => (
            <a href={href} key={href}>
              <Icon />
              {title}
              <strong>{n.toLocaleString(locale)}</strong>
            </a>
          ))}
        </div>
        <div className="tide-insights">
          <section>
            <h2>{l.extent}</h2>
            {top.map((row) => (
              <a key={row.href} href={row.href} title={row.title}>
                <span>{row.title}</span>
                <b>{row.count}</b>
                <meter aria-hidden="true" min={0} max={top[0].count || 1} value={row.count} />
              </a>
            ))}
          </section>
          {popular.length > 0 && (
            <section>
              <h2>{l.popular}</h2>
              {popular.map((row) => (
                <a key={row.tag} href={tagAddress(row.tag)}>
                  <TagIcon />
                  <span>{row.tag}</span>
                  <b>{row.count}</b>
                </a>
              ))}
            </section>
          )}
        </div>
        {lists && lists.saved.length > 0 && (
          <section className="tide-saved">
            <h2>
              <a href={FAVORITES_PATH}>{t.personal.saved}</a>
            </h2>
            {lists.saved
              .filter((row) => row.href)
              .slice(0, 3)
              .map((row) => (
                <a href={row.href!} key={row.id}>
                  {row.title}
                </a>
              ))}
          </section>
        )}
        <section id="library">
          <h2>{l.library}</h2>
          {children}
        </section>
      </div>
    </main>
  );
}
