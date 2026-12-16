import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { Magnifier } from "@okfmono/okf-react/search-field";
import { mayRead, pageOfComments } from "@okfmono/okf-comments/comments";
import { conformance, countBySeverity } from "@okfmono/okf/findings";
import { bundleHazards } from "@okfmono/okf-index/hazards";
import { bundleMaps, mapTree } from "@okfmono/okf-index/maps";
import {
  type BundleRow,
  bundleFindings,
  getPage,
  outlineTree,
  pageByRoute,
} from "@okfmono/okf-index/read";
import { tagCloud } from "@okfmono/okf-index/tags";
import { typeCounts } from "@okfmono/okf-index/type-pages";
import { bundleView, treeSequence } from "@okfmono/okf-index/view";
import { currentVisitor } from "@okfmono/okf-next/session";
import { FindingCounts } from "@okfmono/okf-react/findings";
import {
  ConfirmedIcon,
  FindingIcon,
  FolderIcon,
  GraphIcon,
  HazardIcon,
  PluginIcon,
  SpeechIcon,
  TagIcon,
  TypeIcon,
} from "@okfmono/okf-react/icons";
import { format } from "@okfmono/okf-react/i18n";
import type { Texts } from "../i18n/en";
import {
  findingsAddress,
  folderAddress,
  graphAddress,
  hazardsAddress,
  pageAddress,
  pluginsAddress,
  tagsAddress,
  typesAddress,
} from "../lib/addresses";
import { featuredBundle } from "../lib/featured";
import type { Folder } from "../lib/folders";
import type { CollectionLayout } from "../lib/layout";
import type { Loaded } from "../lib/load";
import { publishedList } from "../lib/published-plugins";
import { readingLists } from "../lib/reading-list";
import { FeatureToggle } from "./feature-toggle";

/** How many top sections of the outline the card of the contents names. */
const SECTIONS = 10;

/** One for one, else the plural with its number. */
const count = (n: number, one: string, many: string) => (n === 1 ? one : format(many, { n }));

/**
 * The start page of a bundle, `/bundles/<slug>`. Above it the path from
 * the library through the folders the bundle stands in, and for the admin
 * the one switch that features it on the home page. A head without a
 * picture: the title, the description, the way to start or go on reading
 * and the search in the bundle. Below it a summary line like the one of
 * the library start page: the numbers, the quality and the views of the
 * bundle (graph, tags, types, findings, hazards, plugins). Then the
 * contents by its chapters and each map, and last the comments and the
 * plugins, when there are any. Everything else about a bundle stays in
 * the settings.
 */
export async function BundleHome({
  bundle,
  loaded,
  folders,
  layout = null,
  t,
}: {
  bundle: BundleRow;
  loaded: Extract<Loaded, { state: "ready" }>;
  /** The folders the bundle stands in, each as its way from the top. */
  folders: Folder[][];
  /** The layout with a start page of its own that applies, which dresses this page alike. */
  layout?: CollectionLayout | null;
  t: Texts;
}) {
  const H = t.bundleHome;
  const slug = bundle.slug;
  const view = bundleView(bundle);
  const visitor = await currentVisitor();
  const admin = visitor?.role === "admin";

  // The contents: the root page, or the start page of a bundle without one.
  const first =
    pageByRoute(slug, "") ?? (bundle.startPage ? getPage(slug, bundle.startPage) : null);
  const tree = outlineTree(slug);
  const top = tree.length === 1 && tree[0].children.length > 0 ? tree[0].children : tree;
  const sections = top
    .map((n) => {
      const p = n.pageId ? view.byId.get(n.pageId) : null;
      return p && p.pageId !== first?.pageId
        ? { title: n.title, href: pageAddress(slug, p.route) }
        : null;
    })
    .filter((s) => s !== null);

  // Each map opens at its first page, with the map as the contents.
  const maps = bundleMaps(slug).map((m) => {
    const order = treeSequence(mapTree(slug, m.pageId));
    const start = order.map((id) => view.byId.get(id)).find((p) => p !== undefined);
    return {
      key: m.pageId,
      title: m.title,
      description: view.byId.get(m.pageId)?.description ?? null,
      pages: order.length,
      href: `${pageAddress(slug, start?.route ?? m.route)}?map=${encodeURIComponent(m.route)}`,
    };
  });

  const findings = bundleFindings(slug, new Date());
  const conforms = conformance(findings).conformant;
  const hazards = bundleHazards(slug).length;
  const plugins = (publishedList()?.plugins ?? []).filter((p) => p.bundle === slug);
  const tags = tagCloud({ bundle: slug })?.length ?? 0;
  const types = typeCounts({ bundle: slug })?.length ?? 0;

  const lists = visitor ? await readingLists(loaded) : null;
  const resume = lists?.recent.find((r) => r.bundle === slug && r.href) ?? null;
  const comments = mayRead(visitor)
    ? await pageOfComments(
        visitor,
        { states: ["open"], bundles: [slug] },
        { limit: 3, offset: 0 },
      ).catch(() => null)
    : null;

  const pages = bundle.concepts + bundle.otherPages;
  const words = H.words;
  const numbers: [number, string][] = [[pages, pages === 1 ? words.page : words.pages]];
  if (bundle.concepts > 0)
    numbers.push([bundle.concepts, bundle.concepts === 1 ? words.concept : words.concepts]);
  if (maps.length > 0) numbers.push([maps.length, maps.length === 1 ? words.map : words.maps]);

  type Tool = { href: string; name: string; label: string; text: string; icon: ReactNode };
  const tools: Tool[] = [
    {
      href: graphAddress(slug),
      name: t.bundleNav.graph,
      label: t.bundleNav.graphShort,
      text: H.graphText,
      icon: <GraphIcon />,
    },
    {
      href: tagsAddress(slug),
      name: t.bundleNav.tags,
      label: t.bundleNav.tagsShort,
      text: count(tags, H.oneTag, H.tags),
      icon: <TagIcon />,
    },
    {
      href: typesAddress(slug),
      name: t.bundleNav.types,
      label: t.bundleNav.typesShort,
      text: count(types, H.oneType, H.types),
      icon: <TypeIcon />,
    },
    {
      href: findingsAddress(slug),
      name: t.bundleNav.findings,
      label: t.bundleNav.findingsShort,
      text:
        findings.length === 0 ? H.noFindings : count(findings.length, H.oneFinding, H.findings),
      icon: <FindingIcon />,
    },
  ];
  if (hazards > 0)
    tools.push({
      href: hazardsAddress(slug),
      name: t.bundleNav.hazards,
      label: t.bundleNav.hazardsShort,
      text: count(hazards, H.oneHazard, H.hazards),
      icon: <HazardIcon />,
    });
  if (plugins.length > 0)
    tools.push({
      href: pluginsAddress(slug),
      name: t.bundleNav.plugins,
      label: t.bundleNav.pluginsShort,
      text: count(plugins.length, H.onePlugin, H.plugins),
      icon: <PluginIcon />,
    });

  // The column beside the ways in, only when it has something to hold.
  const aside = plugins.length > 0 || !!comments;

  const card = "rounded-okf-lg border border-okf-line bg-okf-canvas";
  const heading = "font-okf-display text-xl font-medium text-okf-ink";
  const label =
    "flex items-center gap-2 text-xs font-semibold tracking-wider text-okf-muted uppercase";

  return (
    <div
      className={`collection bundle-home pb-16${layout ? ` library-${layout} bundle-${layout}` : ""}`}
      data-bundle-home={slug}
      data-layout={layout ?? undefined}
    >
      {/* Where the bundle stands, and for the admin the one switch of the bundle. */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={H.place} className="okf-breadcrumbs" data-bundle-place>
          <ol>
            <li>
              <Link href="/">{t.libraryHome.library}</Link>
            </li>
            {(folders[0] ?? []).map((f) => (
              <li key={f.id}>
                <Link href={folderAddress(f.id)}>
                  <FolderIcon className="okf-breadcrumbs__folder" />
                  {f.name}
                </Link>
              </li>
            ))}
            <li aria-current="page">{bundle.title}</li>
          </ol>
          {folders.length > 1 && (
            <p className="mt-1 text-sm text-okf-muted">
              {H.alsoIn}{" "}
              {folders.slice(1).map((way, i) => {
                const last = way[way.length - 1];
                return (
                  <span key={last.id}>
                    {i > 0 && ", "}
                    <Link href={folderAddress(last.id)} className="okf-link">
                      {way.map((f) => f.name).join(" › ")}
                    </Link>
                  </span>
                );
              })}
            </p>
          )}
        </nav>
        {admin && (
          <FeatureToggle
            bundle={slug}
            featured={featuredBundle(loaded.library)?.slug === slug}
            labels={t.personal}
          />
        )}
      </div>

      {/* The head: what the bundle is, the way into it and a search, without a picture. */}
      <header className={`${card} bundle-intro p-6 wrap-anywhere sm:p-10`} data-bundle-head>
        <p className="font-okf-mono text-xs tracking-wider text-okf-accent uppercase">
          {t.tiles.bundle}
        </p>
        <h1 className="bundle-title">{bundle.title}</h1>
        {bundle.description && (
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-okf-text">
            {bundle.description}
          </p>
        )}
        {first && (
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={pageAddress(slug, first.route)}
              className="okf-button okf-button--primary gap-2"
              data-bundle-read
            >
              {H.read} <span aria-hidden>→</span>
            </Link>
            {resume && (
              <Link
                href={resume.href!}
                className="okf-button max-w-full"
                data-bundle-resume
                title={resume.title}
              >
                <span className="truncate">
                  {H.continue}: {resume.title}
                </span>
              </Link>
            )}
          </div>
        )}
        <form action="/search" method="get" role="search" className="mt-7 max-w-2xl">
          <input type="hidden" name="bundle" value={slug} />
          <label htmlFor="bundle-q" className="sr-only">
            {H.search}
          </label>
          <Magnifier />
          <input id="bundle-q" type="search" name="q" required placeholder={H.search} />
          <button type="submit">{H.searchButton}</button>
        </form>
      </header>

      {/* The summary: what the bundle holds, its quality, and the views of it. */}
      <div className="library-index" data-bundle-summary>
        {numbers.map(([n, word]) => (
          <p key={word}>
            <strong>{n}</strong> {word}
          </p>
        ))}
        <p
          className="flex flex-wrap items-center gap-2"
          data-bundle-findings
          data-conformant={conforms}
        >
          {conforms && (
            <span className="inline-flex items-center gap-1.5 font-medium text-okf-human">
              <ConfirmedIcon />
              {H.conformant}
            </span>
          )}
          {findings.length > 0 && (
            <Link href={findingsAddress(slug)} className="hover:underline">
              <FindingCounts counts={countBySeverity(findings)} t={t} />
            </Link>
          )}
        </p>
        <nav aria-label={H.explore} className="contents" data-bundle-tools>
          {tools.map((tool) => (
            <Link key={tool.href} href={tool.href} title={`${tool.name}: ${tool.text}`}>
              <span aria-hidden>{tool.label}</span>
              <span className="sr-only">{tool.name}</span>
              <ArrowUpRightIcon aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>

      <div className="mt-10">
        <div className="min-w-0 space-y-10">
          {/* The ways into the pages: the contents by its chapters and each map. */}
          <section aria-labelledby="bundle-ways">
            <h2 id="bundle-ways" className={heading}>
              {H.contentsTitle}
            </h2>
            {first ? (
              <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
                <article
                  className={`${card} p-6 ${maps.length === 0 ? "md:col-span-2" : ""}`}
                  data-bundle-contents
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-okf-display text-lg font-medium text-okf-ink">
                        {H.chapters}
                      </h3>
                      <p className="mt-1 text-sm text-okf-muted">{H.contentsText}</p>
                    </div>
                    <Link
                      href={pageAddress(slug, first.route)}
                      className="okf-link shrink-0 text-sm"
                    >
                      {H.open} <span aria-hidden>→</span>
                    </Link>
                  </div>
                  {sections.length > 0 && (
                    <ol
                      className={`mt-4 grid gap-x-6 border-t border-okf-line pt-3 ${
                        maps.length === 0
                          ? aside
                            ? "sm:grid-cols-2"
                            : "sm:grid-cols-2 lg:grid-cols-3"
                          : ""
                      }`}
                    >
                      {sections.slice(0, SECTIONS).map((s, i) => (
                        <li key={s.href}>
                          <Link
                            href={s.href}
                            className="group flex items-baseline gap-3 py-1.5 text-okf-ink hover:text-okf-accent"
                          >
                            <span className="w-5 shrink-0 text-right font-okf-mono text-xs text-okf-muted group-hover:text-okf-accent">
                              {i + 1}
                            </span>
                            <span className="min-w-0 flex-1">{s.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  )}
                  {sections.length > SECTIONS && (
                    <p className="mt-2 pl-8 text-sm text-okf-muted">
                      {format(H.moreSections, { n: sections.length - SECTIONS })}
                    </p>
                  )}
                </article>
                {maps.map((m) => (
                  <Link
                    key={m.key}
                    href={m.href}
                    className={`${card} group flex flex-col p-6 transition-colors hover:border-okf-accent hover:bg-okf-accent-soft`}
                    data-bundle-map={m.title}
                  >
                    <span className="font-okf-mono text-xs tracking-wider text-okf-accent uppercase">
                      {H.map}
                    </span>
                    <span className="mt-2 font-okf-display text-lg font-medium text-okf-ink">
                      {m.title}
                    </span>
                    <span className="mt-1 flex-1 text-sm text-okf-muted">
                      {m.description ?? H.mapText}
                    </span>
                    <span className="mt-4 flex items-center justify-between text-sm">
                      <span className="font-okf-mono text-xs text-okf-muted">
                        {count(m.pages, t.tiles.onePage, t.tiles.pages)}
                      </span>
                      <span className="font-medium text-okf-accent">
                        {H.openMap} <span aria-hidden>→</span>
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-4 okf-muted">{H.empty}</p>
            )}
          </section>
        </div>
      </div>

      <div>
        {/* Beside the ways in: plugins, what is one's own, and managing. */}
        {aside && (
          <aside className="mt-10 grid items-start gap-4 md:grid-cols-2" aria-label={H.aside}>
            {plugins.length > 0 && (
              <section className={`${card} p-5`} data-bundle-plugins>
                <h2 className={label}>
                  <PluginIcon />
                  {H.pluginsTitle}
                </h2>
                <p className="mt-2 text-sm text-okf-muted">{H.pluginsText}</p>
                <ul className="mt-2 space-y-1 font-okf-mono text-sm text-okf-ink">
                  {plugins.map((p) => (
                    <li key={p.name}>{p.name}</li>
                  ))}
                </ul>
                <Link href={pluginsAddress(slug)} className="okf-button mt-4">
                  {H.allPlugins}
                </Link>
              </section>
            )}

            {comments && (
              <section className={`${card} p-5`} data-bundle-comments={comments.total}>
                <h2 className={label}>
                  <SpeechIcon />
                  {H.comments}
                </h2>
                {comments.total === 0 ? (
                  <p className="mt-2 text-sm text-okf-muted">{H.noComments}</p>
                ) : (
                  <>
                    <p className="mt-2 text-sm text-okf-muted">
                      {format(H.openComments, { n: comments.total })}
                    </p>
                    <ul className="mt-3 space-y-3 text-sm">
                      {comments.comments.map((c) => {
                        const p = pageByRoute(slug, c.route);
                        return (
                          <li key={c.id} className="wrap-anywhere">
                            <p className="text-okf-muted">
                              <span className="text-okf-ink">{c.name}</span>
                              {" · "}
                              {p ? (
                                <Link href={pageAddress(slug, p.route)} className="okf-link">
                                  {p.title}
                                </Link>
                              ) : (
                                c.pageTitle
                              )}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-okf-text">{c.text}</p>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
                <Link
                  href={`/comments?bundle=${encodeURIComponent(slug)}`}
                  className="okf-link mt-3 inline-block text-sm"
                >
                  {H.allComments}
                </Link>
              </section>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
