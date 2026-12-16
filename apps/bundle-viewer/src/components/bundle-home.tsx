import Link from "next/link";
import type { ReactNode } from "react";
import { can } from "@okfmono/okf-accounts/roles";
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
import { mediaHrefOf } from "@okfmono/okf-index/config";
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
  FindingIcon,
  GraphIcon,
  HazardIcon,
  PluginIcon,
  TagIcon,
  TypeIcon,
} from "@okfmono/okf-react/icons";
import { format } from "@okfmono/okf-react/i18n";
import { setVisibilityAction } from "../app/settings/visibility/actions";
import type { Texts } from "../i18n/en";
import {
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
const SECTIONS = 8;

/**
 * The start page of a bundle, `/bundles/<slug>`: its title, description
 * and folders; the ways into its pages, the contents by folders and each
 * map; the tools of the bundle (graph, tags, types, hazards, the search in
 * it); its findings; its approved plugins. A signed-in account also sees
 * where it stopped reading, its bookmarks in the bundle and the open
 * comments on it; the admin manages the bundle here: featured on the home
 * page, who sees it, and links to its folders, sources and plugins.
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
    const start = treeSequence(mapTree(slug, m.pageId))
      .map((id) => view.byId.get(id))
      .find((p) => p !== undefined);
    return {
      key: m.pageId,
      title: m.title,
      href: `${pageAddress(slug, start?.route ?? m.route)}?map=${encodeURIComponent(m.route)}`,
    };
  });

  const findings = bundleFindings(slug, new Date());
  const conforms = conformance(findings).conformant;
  const hazards = bundleHazards(slug).length;
  const plugins = (publishedList()?.plugins ?? []).filter((p) => p.bundle === slug);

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

  const tools: ReadonlyArray<readonly [string, string, string, () => ReactNode]> = [
    [graphAddress(slug), t.bundleNav.graph, t.bundleNav.graphShort, () => <GraphIcon />],
    [tagsAddress(slug), t.bundleNav.tags, t.bundleNav.tagsShort, () => <TagIcon />],
    [typesAddress(slug), t.bundleNav.types, t.bundleNav.typesShort, () => <TypeIcon />],
    [
      findingsAddress(slug),
      t.bundleNav.findings,
      t.bundleNav.findingsShort,
      () => <FindingIcon />,
    ],
    ...(hazards > 0
      ? ([
          [
            hazardsAddress(slug),
            t.bundleNav.hazards,
            t.bundleNav.hazardsShort,
            () => <HazardIcon />,
          ],
        ] as const)
      : []),
    ...(plugins.length > 0
      ? ([
          [
            pluginsAddress(slug),
            t.bundleNav.plugins,
            t.bundleNav.pluginsShort,
            () => <PluginIcon />,
          ],
        ] as const)
      : []),
  ];

  const pages = bundle.concepts + bundle.otherPages;
  const extent = pages === 1 ? t.tiles.onePage : format(t.tiles.pages, { n: pages });

  return (
    <section className="mx-auto max-w-4xl px-4 py-10" data-bundle-home={slug}>
      {/* The head: what the bundle is and where it stands. */}
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 wrap-anywhere">
          <p className="text-sm text-okf-muted">
            {t.tiles.bundle} · {extent}
            {bundle.okfVersion ? ` · OKF ${bundle.okfVersion}` : ""}
          </p>
          <h1 className="okf-title mt-1">{bundle.title}</h1>
          {bundle.description && (
            <p className="mt-3 text-xl leading-relaxed text-okf-text">{bundle.description}</p>
          )}
          {folders.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label={t.bundleNav.inFolders}>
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
        {bundle.cover && (
          <img
            src={mediaHrefOf(slug, bundle.cover)}
            alt=""
            className="w-full rounded-okf border border-okf-line object-cover sm:w-56"
          />
        )}
      </header>

      {/* The ways into the pages: the contents by folders and each map. */}
      {first ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2" data-bundle-entries>
          <article className="rounded-okf border border-okf-line p-5" data-bundle-contents>
            <h2 className="text-lg font-medium text-okf-ink">{H.contents}</h2>
            <p className="mt-1 text-sm text-okf-muted">{H.contentsText}</p>
            <p className="mt-3">
              <Link
                href={pageAddress(slug, first.route)}
                className="okf-button okf-button--primary"
              >
                {H.read}
              </Link>
            </p>
            {sections.length > 0 && (
              <ul className="mt-4 space-y-1 text-sm">
                {sections.slice(0, SECTIONS).map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="okf-link">
                      {s.title}
                    </Link>
                  </li>
                ))}
                {sections.length > SECTIONS && <li className="text-okf-muted">…</li>}
              </ul>
            )}
          </article>
          {maps.map((m) => (
            <article
              key={m.key}
              className="rounded-okf border border-okf-line p-5"
              data-bundle-map={m.title}
            >
              <p className="text-xs font-semibold tracking-wider text-okf-muted uppercase">
                {H.maps}
              </p>
              <h2 className="mt-1 text-lg font-medium text-okf-ink">{m.title}</h2>
              <p className="mt-1 text-sm text-okf-muted">{H.mapText}</p>
              <p className="mt-3">
                <Link href={m.href} className="okf-button">
                  {H.read}
                </Link>
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-8 okf-muted">{H.empty}</p>
      )}
      {resume && (
        <p className="mt-4 text-sm" data-bundle-resume>
          <span className="text-okf-muted">{H.continue}: </span>
          <Link href={resume.href!} className="okf-link">
            {resume.title}
          </Link>
        </p>
      )}

      {/* The tools of the bundle and the search in it. */}
      <h2 className="mt-10 text-xl font-medium text-okf-ink">{H.explore}</h2>
      <ul className="okf-bundle-tools mt-3 max-w-xl" data-bundle-tools>
        {tools.map(([href, name, short, icon]) => (
          <li key={href}>
            <Link href={href} aria-label={name} title={name} className="okf-bundle-tools__link">
              {icon()}
              <span>{short}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form action="/search" method="get" role="search" className="mt-4 flex max-w-xl gap-2">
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

      {/* The findings: the quality of the bundle as OKF. */}
      <h2 className="mt-10 text-xl font-medium text-okf-ink">{H.quality}</h2>
      <p className="mt-2 text-sm" data-bundle-findings data-conformant={conforms}>
        {conforms && <span className="mr-2 text-okf-ink">{H.conformant}</span>}
        {findings.length > 0 ? (
          <Link href={findingsAddress(slug)} className="hover:underline">
            <FindingCounts counts={countBySeverity(findings)} t={t} />
          </Link>
        ) : (
          <span className="text-okf-muted">{H.noFindings}</span>
        )}
      </p>

      {plugins.length > 0 && (
        <>
          <h2 className="mt-10 text-xl font-medium text-okf-ink">{H.plugins}</h2>
          <p className="mt-2 text-sm text-okf-muted">{H.pluginsText}</p>
          <ul className="mt-2 space-y-1 text-sm" data-bundle-plugins>
            {plugins.map((p) => (
              <li key={p.name}>{p.name}</li>
            ))}
          </ul>
          <p className="mt-3">
            <Link href={pluginsAddress(slug)} className="okf-button">
              {H.allPlugins}
            </Link>
          </p>
        </>
      )}

      {/* What the signed-in account has in this bundle. */}
      {visitor && (lists || comments) && (
        <>
          <h2 className="mt-10 text-xl font-medium text-okf-ink">{H.mine}</h2>
          {lists && (
            <div className="mt-3" data-bundle-bookmarks>
              <h3 className="font-medium text-okf-ink">{H.bookmarks}</h3>
              {bookmarks.length === 0 ? (
                <p className="mt-1 text-sm text-okf-muted">{H.noBookmarks}</p>
              ) : (
                <ul className="mt-1 space-y-1 text-sm">
                  {bookmarks.map((b) => (
                    <li key={b.id}>
                      <Link href={b.href!} className="okf-link">
                        {b.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}
      {comments && (
        <div className="mt-6" data-bundle-comments={comments.total}>
          <h3 className="font-medium text-okf-ink">{H.comments}</h3>
          {comments.total === 0 ? (
            <p className="mt-1 text-sm text-okf-muted">{H.noComments}</p>
          ) : (
            <>
              <p className="mt-1 text-sm text-okf-muted">
                {format(H.openComments, { n: comments.total })}
              </p>
              <ul className="mt-1 space-y-1 text-sm">
                {comments.comments.map((c) => {
                  const p = pageByRoute(slug, c.route);
                  return (
                    <li key={c.id} className="wrap-anywhere">
                      <span className="text-okf-ink">{c.name}</span>
                      {" · "}
                      {p ? (
                        <Link href={pageAddress(slug, p.route)} className="okf-link">
                          {p.title}
                        </Link>
                      ) : (
                        c.pageTitle
                      )}
                      <span className="block text-okf-muted">{c.text.slice(0, 160)}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <p className="mt-2 text-sm">
            <Link href={`/comments?bundle=${encodeURIComponent(slug)}`} className="okf-link">
              {H.allComments}
            </Link>
          </p>
        </div>
      )}

      {/* For the admin: everything that concerns this bundle as a whole. */}
      {admin && visitor && (
        <section id="manage" className="mt-10 border-t border-okf-line pt-6" data-bundle-manage>
          <h2 className="text-xl font-medium text-okf-ink">{H.manage}</h2>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <FeatureToggle
              bundle={slug}
              featured={featuredBundle(loaded.library)?.slug === slug}
              labels={t.personal}
            />
          </div>
          <form action={setVisibilityAction} className="mt-5 flex flex-wrap items-end gap-3">
            <input type="hidden" name="from" value={slug} />
            <label className="flex flex-col gap-1 text-sm font-medium">
              <span>{H.visibility}</span>
              <select
                name={`level:${visibilityKey(bundle.directory)}`}
                defaultValue={
                  readVisibility().get(visibilityKey(bundle.directory)) ?? "everyone"
                }
                className="min-w-56 rounded-okf border border-okf-faint bg-okf-canvas p-3"
              >
                {VISIBILITY_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {t.visibilitySettings.levels[l]}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="okf-button">
              {H.visibilitySave}
            </button>
            {visibility === "saved" && (
              <span role="status" className="text-sm" data-visibility-saved>
                {H.visibilitySaved}
              </span>
            )}
            {visibility === "error" && (
              <span role="alert" className="text-sm text-okf-error">
                {H.visibilityError}
              </span>
            )}
          </form>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {can(visitor.role, "folders") && (
              <li>
                <Link href={FOLDERS_PATH} className="okf-link">
                  {H.folders}
                </Link>
              </li>
            )}
            {can(visitor.role, "sources") && (
              <li>
                <Link href={SOURCES_PATH} className="okf-link">
                  {H.sources}
                </Link>
              </li>
            )}
            {can(visitor.role, "status") && (
              <li>
                <Link href={STATUS_PATH} className="okf-link">
                  {H.status}
                </Link>
              </li>
            )}
            {can(visitor.role, "extensions") && releaseOrigin() && (
              <li>
                <Link href="/settings/plugins" className="okf-link">
                  {H.approve}
                </Link>
              </li>
            )}
          </ul>
        </section>
      )}
    </section>
  );
}
