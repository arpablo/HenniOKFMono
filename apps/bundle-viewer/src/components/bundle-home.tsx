import Link from "next/link";
import type { ReactNode } from "react";
import { can } from "@okfmono/okf-accounts/roles";
import { mayRead, pageOfComments } from "@okfmono/okf-comments/comments";
import { conformance, countBySeverity } from "@okfmono/okf/findings";
import { mediaHrefOf } from "@okfmono/okf-index/config";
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
import {
  VISIBILITY_LEVELS,
  readVisibility,
  visibilityKey,
} from "@okfmono/okf-next/bundle-visibility";
import { STATUS_PATH } from "@okfmono/okf-next/paths";
import { currentVisitor } from "@okfmono/okf-next/session";
import { FindingCounts } from "@okfmono/okf-react/findings";
import {
  BookmarkIcon,
  ConfirmedIcon,
  FindingIcon,
  GraphIcon,
  HazardIcon,
  PluginIcon,
  SpeechIcon,
  TagIcon,
  TypeIcon,
} from "@okfmono/okf-react/icons";
import { format } from "@okfmono/okf-react/i18n";
import { setVisibilityAction } from "../app/settings/visibility/actions";
import type { Texts } from "../i18n/en";
import {
  BUNDLE_PHOTO,
  FOLDERS_PATH,
  SOURCES_PATH,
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
import type { Loaded } from "../lib/load";
import { publishedList } from "../lib/published-plugins";
import { readingLists } from "../lib/reading-list";
import { releaseOrigin } from "../lib/release-admin";
import { FeatureToggle } from "./feature-toggle";

/** How many top sections of the outline the card of the contents names. */
const SECTIONS = 10;

/** One for one, else the plural with its number. */
const count = (n: number, one: string, many: string) => (n === 1 ? one : format(many, { n }));

/**
 * The start page of a bundle, `/bundles/<slug>`. A head with the cover,
 * the title, the description, a few facts, the folders and the way to
 * start or go on reading, with the search in the bundle. Below it, the
 * tools of the bundle as a row of cards (graph, tags, types, findings,
 * hazards, plugins), then the ways into the pages: the contents by its
 * chapters and each map. A column beside them, below them on narrow
 * screens, holds the plugins, what a signed-in account has in the bundle,
 * and for the admin what concerns the bundle as a whole.
 */
export async function BundleHome({
  bundle,
  loaded,
  folders,
  visibility,
  t,
}: {
  bundle: BundleRow;
  loaded: Extract<Loaded, { state: "ready" }>;
  /** The folders the bundle stands in, each as its way from the top. */
  folders: Folder[][];
  /** The outcome of saving the visibility here (`?visibility=`), or null. */
  visibility: "saved" | "error" | null;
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
  const bookmarks = lists?.saved.filter((r) => r.bundle === slug && r.href) ?? [];
  const comments = mayRead(visitor)
    ? await pageOfComments(
        visitor,
        { states: ["open"], bundles: [slug] },
        { limit: 3, offset: 0 },
      ).catch(() => null)
    : null;

  const pages = bundle.concepts + bundle.otherPages;
  const facts = [
    count(pages, t.tiles.onePage, t.tiles.pages),
    bundle.concepts > 0 ? count(bundle.concepts, H.oneConcept, H.concepts) : null,
    maps.length > 0 ? count(maps.length, H.oneMap, H.maps) : null,
    bundle.okfVersion ? `OKF ${bundle.okfVersion}` : null,
  ].filter((f) => f !== null);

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
  const aside = plugins.length > 0 || !!lists || !!comments || admin;

  const card = "rounded-okf-lg border border-okf-line bg-okf-canvas";
  const heading = "font-okf-display text-xl font-medium text-okf-ink";
  const label =
    "flex items-center gap-2 text-xs font-semibold tracking-wider text-okf-muted uppercase";

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:pt-10" data-bundle-home={slug}>
      {/* The head: what the bundle is, and the way into it. */}
      <header
        className={`${card} grid overflow-hidden lg:grid-cols-[minmax(0,1fr)_24rem]`}
        data-bundle-head
      >
        <div className="min-w-0 p-6 wrap-anywhere sm:p-10">
          <p className="font-okf-mono text-xs tracking-wider text-okf-accent uppercase">
            {t.tiles.bundle}
          </p>
          <h1 className="mt-3 font-okf-display text-3xl leading-tight font-medium text-okf-ink sm:text-4xl lg:text-5xl">
            {bundle.title}
          </h1>
          {bundle.description && (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-okf-text">
              {bundle.description}
            </p>
          )}
          <ul
            className="mt-5 flex flex-wrap gap-x-4 gap-y-1 font-okf-mono text-xs text-okf-muted"
            aria-label={H.facts}
          >
            {facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {/* The quality of the bundle as OKF, with a link to its findings. */}
          <p
            className="mt-3 flex flex-wrap items-center gap-2 text-sm"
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
          <form
            action="/search"
            method="get"
            role="search"
            className="mt-6 flex max-w-xl gap-2"
          >
            <input type="hidden" name="bundle" value={slug} />
            <input
              type="search"
              name="q"
              required
              aria-label={H.search}
              placeholder={H.search}
              className="okf-input min-w-0 flex-1"
            />
            <button type="submit" className="okf-button">
              {H.searchButton}
            </button>
          </form>
          {folders.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={t.bundleNav.inFolders}>
              {folders.map((way) => {
                const last = way[way.length - 1];
                return (
                  <li key={last.id}>
                    <Link href={folderAddress(last.id)} className="okf-chip">
                      {way.map((f) => f.name).join(" › ")}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <img
          src={bundle.cover ? mediaHrefOf(slug, bundle.cover) : BUNDLE_PHOTO}
          alt=""
          className="order-first h-48 w-full bg-okf-surface object-cover sm:h-64 lg:order-none lg:h-full"
        />
      </header>

      {/* The tools of the bundle, each a card with what it holds. */}
      <section aria-labelledby="bundle-explore" className="mt-10">
        <h2 id="bundle-explore" className={heading}>
          {H.explore}
        </h2>
        <ul
          className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))]"
          data-bundle-tools
        >
          {tools.map((tool) => (
            <li key={tool.href}>
              <Link
                href={tool.href}
                title={`${tool.name}: ${tool.text}`}
                className={`${card} group flex h-full items-center gap-3 p-3 sm:flex-col sm:items-start sm:p-4 transition-colors hover:border-okf-accent hover:bg-okf-accent-soft`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-okf bg-okf-accent-soft text-okf-accent group-hover:bg-okf-canvas [&_.okf-icon]:size-5">
                  {tool.icon}
                </span>
                <span className="min-w-0 flex-1 sm:w-full">
                  {/* The short word shows, the full name is read. */}
                  <span aria-hidden className="block font-medium text-okf-ink">
                    {tool.label}
                  </span>
                  <span className="sr-only">{tool.name}</span>
                  {/* What the tool holds; the name of the link stays its own. */}
                  <span aria-hidden className="block truncate text-sm text-okf-muted">
                    {tool.text}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className={`mt-10 grid gap-10 ${aside ? "lg:grid-cols-[minmax(0,1fr)_20rem]" : ""}`}>
        <div className="min-w-0 space-y-10">
          {/* The ways into the pages: the contents by its chapters and each map. */}
          <section aria-labelledby="bundle-ways">
            <h2 id="bundle-ways" className={heading}>
              {H.ways}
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
                        {H.contents}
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

        {/* Beside the ways in: plugins, what is one's own, and managing. */}
        {aside && (
          <aside className="space-y-4 lg:pt-12" aria-label={H.aside}>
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

            {lists && (
              <section className={`${card} p-5`} data-bundle-bookmarks>
                <h2 className={label}>
                  <BookmarkIcon />
                  {H.bookmarks}
                </h2>
                {bookmarks.length === 0 ? (
                  <p className="mt-2 text-sm text-okf-muted">{H.noBookmarks}</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {bookmarks.map((b) => (
                      <li key={b.id}>
                        <Link href={b.href!} className="okf-link">
                          {b.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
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

            {/* For the admin: everything that concerns this bundle as a whole. */}
            {admin && visitor && (
              <section
                id="manage"
                className="rounded-okf-lg border border-dashed border-okf-faint bg-okf-surface p-5"
                data-bundle-manage
              >
                <h2 className={label}>{H.manage}</h2>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <FeatureToggle
                    bundle={slug}
                    featured={featuredBundle(loaded.library)?.slug === slug}
                    labels={t.personal}
                  />
                </div>
                <form action={setVisibilityAction} className="mt-4">
                  <input type="hidden" name="from" value={slug} />
                  <label
                    htmlFor="bundle-visibility"
                    className="text-sm font-medium text-okf-ink"
                  >
                    {H.visibility}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <select
                      id="bundle-visibility"
                      name={`level:${visibilityKey(bundle.directory)}`}
                      defaultValue={
                        readVisibility().get(visibilityKey(bundle.directory)) ?? "everyone"
                      }
                      className="min-w-0 flex-1 rounded-okf border border-okf-faint bg-okf-canvas p-2.5 text-sm"
                    >
                      {VISIBILITY_LEVELS.map((l) => (
                        <option key={l} value={l}>
                          {t.visibilitySettings.levels[l]}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="okf-button">
                      {H.visibilitySave}
                    </button>
                  </div>
                  {visibility === "saved" && (
                    <p role="status" className="mt-2 text-sm" data-visibility-saved>
                      {H.visibilitySaved}
                    </p>
                  )}
                  {visibility === "error" && (
                    <p role="alert" className="mt-2 text-sm text-okf-error">
                      {H.visibilityError}
                    </p>
                  )}
                </form>
                <ul className="mt-4 divide-y divide-okf-line border-t border-okf-line text-sm">
                  {(
                    [
                      [can(visitor.role, "folders"), FOLDERS_PATH, H.folders],
                      [can(visitor.role, "sources"), SOURCES_PATH, H.sources],
                      [can(visitor.role, "status"), STATUS_PATH, H.status],
                      [
                        can(visitor.role, "extensions") && !!releaseOrigin(),
                        "/settings/plugins",
                        H.approve,
                      ],
                    ] as const
                  )
                    .filter(([allowed]) => allowed)
                    .map(([, href, text]) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className="flex items-center justify-between py-2 text-okf-ink hover:text-okf-accent"
                        >
                          {text}
                          <span aria-hidden className="text-okf-muted">
                            ›
                          </span>
                        </Link>
                      </li>
                    ))}
                </ul>
              </section>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
