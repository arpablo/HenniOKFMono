import Link from "next/link";
import type { ReactNode } from "react";
import { Magnifier } from "@okfmono/okf-react/search-field";
import { mayRead, pageOfComments } from "@okfmono/okf-comments/comments";
import { conformance, countBySeverity } from "@okfmono/okf/findings";
import { bundleHazards } from "@okfmono/okf-index/hazards";
import { indexTree } from "@okfmono/okf-index/index-map";
import { bundleMaps } from "@okfmono/okf-index/maps";
import {
  type BundleRow,
  getPage,
  treeOf,
  pageByRoute,
  readPageSource,
} from "@okfmono/okf-index/read";
import { bundleFindings } from "@okfmono/okf-index/findings";
import { tagCloud } from "@okfmono/okf-index/tags";
import { typeCounts } from "@okfmono/okf-index/type-pages";
import { bundleView } from "@okfmono/okf-index/view";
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
  readerAddress,
  pluginsAddress,
  tagsAddress,
  typesAddress,
} from "../lib/addresses";
import { featureActive } from "../lib/extensions";
import { readFeatured } from "../lib/featured";
import type { Folder } from "../lib/folders";
import type { Loaded } from "../lib/load";
import { mapEntry } from "../lib/map-entry";
import { readerEntries } from "../lib/map-reader";
import { publishedList } from "../lib/published-plugins";
import { FeatureToggle } from "./feature-toggle";
import { LayoutImage } from "./layout-image";
import { Cover, pieceOf } from "./tiles";

/** How many top sections of the outline the card of the contents names. */
const SECTIONS = 10;

/** One for one, else the plural with its number. */
const count = (n: number, one: string, many: string) => (n === 1 ? one : format(many, { n }));

/**
 * The start page of a bundle, `/bundles/<slug>`. A head on a tinted band:
 * the path from the library through the folders the bundle stands in, for
 * the admin the one switch that features it on the start page, then the
 * title, the description and the way to start or go on reading, beside
 * the cover of the bundle. Below it two columns. The wide one holds the
 * contents as numbered chapters, each map as a card, for the admin with a
 * switch of its own that features the map, and the comments and
 * plugins when there are any. The narrow one holds the bundle in numbers
 * with its quality, a search in the bundle and its views (graph, tags,
 * types, findings, hazards, plugins). Everything else about a bundle
 * stays in the settings.
 */
export async function BundleHome({
  bundle,
  loaded,
  folders,
  t,
}: {
  bundle: BundleRow;
  loaded: Extract<Loaded, { state: "ready" }>;
  /** The folders the bundle stands in, each as its way from the top. */
  folders: Folder[][];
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
  const tree = treeOf(view.outline);
  const top = tree.length === 1 && tree[0].children.length > 0 ? tree[0].children : tree;
  const sections = top
    .map((n) => {
      const p = n.pageId ? view.byId.get(n.pageId) : null;
      return p && p.pageId !== first?.pageId
        ? { title: n.title, description: p.description, href: pageAddress(slug, p.route) }
        : null;
    })
    .filter((s) => s !== null);

  // The contents as one text, when the root index lists any page.
  const wholeText =
    first?.kind === "index" &&
    featureActive("reader") &&
    readerEntries(
      view,
      indexTree(view, first, (p) => readPageSource(bundle, p)?.body ?? null),
    ).length > 0;

  // Each map opens at its first page, with the map as the contents.
  const maps = bundleMaps(slug).map((m) => ({ ...m, ...mapEntry(view, m) }));
  const featured = admin ? readFeatured(loaded.library) : null;
  const inFocus = featured?.bundle.slug === slug ? featured : null;

  const findings = bundleFindings(slug, new Date());
  const conforms = conformance(findings).conformant;
  const hazards = bundleHazards(slug).length;
  const plugins = (publishedList()?.plugins ?? []).filter((p) => p.bundle === slug);
  const tags = tagCloud({ bundle: slug })?.length ?? 0;
  const types = typeCounts({ bundle: slug })?.length ?? 0;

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

  const label =
    "flex items-center gap-2 text-xs font-semibold tracking-wider text-okf-muted uppercase";
  const part = "font-okf-display text-2xl font-semibold tracking-tight text-okf-ink";
  const wide = "mx-auto max-w-okf-page px-4 md:px-6";

  return (
    <div className="pb-16" data-bundle-home={slug}>
      {/* The head: where the bundle stands, what it is, the way into it, and its cover. */}
      <div className="okf-bundle-head">
        <div className={`${wide} pt-8 pb-12 md:pb-16`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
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
                featured={inFocus !== null && inFocus.map === null}
                labels={t.personal}
              />
            )}
          </div>
          <div className="mt-8 grid items-center gap-10 md:mt-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
            <header className="wrap-anywhere" data-bundle-head>
              <p className="okf-eyebrow">{t.tiles.bundle}</p>
              <h1>{bundle.title}</h1>
              {bundle.description && (
                <p className="mt-5 max-w-2xl text-lg leading-relaxed text-okf-text">
                  {bundle.description}
                </p>
              )}
              <span className="accent-rule mt-6 block" />
              {first && (
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href={pageAddress(slug, first.route)}
                    className="okf-button okf-button--primary gap-2 px-5 py-2.5 text-base"
                    data-bundle-read
                  >
                    {H.read} <span aria-hidden>→</span>
                  </Link>
                </div>
              )}
            </header>
            <span className="okf-cover max-lg:max-w-xl" data-bundle-cover>
              <Cover piece={pieceOf(bundle)} />
            </span>
          </div>
        </div>
      </div>

      <div
        className={`${wide} mt-12 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-12 [overflow-wrap:anywhere] lg:grid-cols-[minmax(0,1fr)_19rem]`}
      >
        <div className="min-w-0 space-y-14">
          {/* The ways into the pages: the contents by its chapters, then each map. */}
          <section aria-labelledby="bundle-ways" data-bundle-contents>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="bundle-ways" className={part}>
                  {H.contentsTitle}
                </h2>
                <p className="mt-1 text-sm text-okf-muted">{H.contentsText}</p>
              </div>
              {first && (
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {wholeText && (
                    <Link
                      href={readerAddress(slug, first.route)}
                      className="okf-link text-sm"
                      aria-label={`${t.reader.open}: ${H.contentsTitle}`}
                    >
                      {t.reader.open} <span aria-hidden>→</span>
                    </Link>
                  )}
                  <Link href={pageAddress(slug, first.route)} className="okf-link text-sm">
                    {H.chapters} <span aria-hidden>→</span>
                  </Link>
                </div>
              )}
            </div>
            {first ? (
              sections.length > 0 && (
                <ol className="okf-chapters mt-5 border-t border-okf-line">
                  {sections.slice(0, SECTIONS).map((s, i) => (
                    <li key={s.href}>
                      <Link href={s.href}>
                        <span className="okf-chapters__number">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="okf-chapters__title">{s.title}</span>
                        <span className="okf-chapters__arrow" aria-hidden>
                          →
                        </span>
                        {s.description && (
                          <span className="okf-chapters__text line-clamp-2">
                            {s.description}
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ol>
              )
            ) : (
              <div className="okf-play-empty mt-4">
                <LayoutImage place="bundle-empty" loading="lazy" />
                <p className="okf-muted">{H.empty}</p>
              </div>
            )}
            {sections.length > SECTIONS && (
              <p className="mt-3 text-sm text-okf-muted">
                {format(H.moreSections, { n: sections.length - SECTIONS })}
              </p>
            )}
          </section>

          {first && maps.length > 0 && (
            <section aria-labelledby="bundle-maps">
              <h2 id="bundle-maps" className={part}>
                {H.mapsTitle}
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {maps.map((m) => (
                  <div key={m.pageId} className="flex flex-col items-start gap-3">
                    <Link
                      href={m.href}
                      className="okf-map-card w-full flex-1"
                      data-bundle-map={m.title}
                    >
                      <span className="okf-eyebrow">{H.map}</span>
                      <span className="mt-2 font-okf-display text-xl font-medium text-okf-ink">
                        {m.title}
                      </span>
                      <span className="mt-2 flex-1 text-sm leading-relaxed text-okf-text">
                        {m.description ?? H.mapText}
                      </span>
                      <span className="mt-5 flex items-center justify-between text-sm">
                        <span className="font-okf-mono text-xs text-okf-muted">
                          {count(m.pages, t.tiles.onePage, t.tiles.pages)}
                        </span>
                        <span className="font-medium text-okf-accent">
                          {H.openMap} <span aria-hidden>→</span>
                        </span>
                      </span>
                    </Link>
                    {featureActive("reader") && (
                      <Link
                        href={readerAddress(slug, m.route)}
                        className="okf-link text-sm"
                        aria-label={`${t.reader.open}: ${m.title}`}
                      >
                        {t.reader.open} <span aria-hidden>→</span>
                      </Link>
                    )}
                    {admin && (
                      <FeatureToggle
                        bundle={slug}
                        map={{ route: m.route, title: m.title }}
                        featured={inFocus?.map?.pageId === m.pageId}
                        labels={t.personal}
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* What people and agents add to the bundle: comments and plugins. */}
          {(plugins.length > 0 || comments) && (
            <div className="grid items-start gap-10 md:grid-cols-2">
              {plugins.length > 0 && (
                <section className="border-t border-okf-line pt-5" data-bundle-plugins>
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
                <section
                  className="border-t border-okf-line pt-5"
                  data-bundle-comments={comments.total}
                >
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
            </div>
          )}
        </div>

        {/* Beside the contents: the bundle in numbers, a search in it, and its views. */}
        <aside aria-label={H.aside} className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <div className="okf-facts" data-bundle-summary>
            <dl>
              {numbers.map(([n, word]) => (
                <div key={word}>
                  <dt>{word}</dt>
                  <dd>{n}</dd>
                </div>
              ))}
            </dl>
            <p
              className="mt-5 flex flex-wrap items-center gap-2 border-t border-okf-line pt-4 text-sm"
              data-bundle-findings
              data-conformant={conforms}
            >
              {conforms && (
                <span className="inline-flex items-center gap-1.5 font-medium text-okf-human">
                  <ConfirmedIcon />
                  {format(H.conformant, { version: bundle.checkedVersion })}
                </span>
              )}
              {findings.length > 0 && (
                <Link href={findingsAddress(slug)} className="hover:underline">
                  <FindingCounts counts={countBySeverity(findings)} t={t} />
                </Link>
              )}
            </p>
          </div>
          <form action="/search" method="get" role="search">
            <input type="hidden" name="bundle" value={slug} />
            <label htmlFor="bundle-q" className="sr-only">
              {H.search}
            </label>
            <div className="okf-seek text-sm">
              <Magnifier />
              <input id="bundle-q" type="search" name="q" required placeholder={H.search} />
              <button type="submit" aria-label={H.searchButton}>
                <span aria-hidden>→</span>
              </button>
            </div>
          </form>
          <nav aria-label={H.explore} className="okf-views-list" data-bundle-tools>
            <p className="okf-side-label border-b border-okf-line pb-2">{H.explore}</p>
            {tools.map((tool) => (
              <Link key={tool.href} href={tool.href} title={`${tool.name}: ${tool.text}`}>
                <span className="okf-tool-icon">{tool.icon}</span>
                <span aria-hidden>{tool.label}</span>
                <span className="sr-only">{tool.name}</span>
                <small aria-hidden>{tool.text}</small>
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
