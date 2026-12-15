import { ReadingTools } from "./reading-tools";
import { publishedList } from "../lib/published-plugins";
import { shortTitle } from "../lib/short-title";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { type Severity, countBySeverity } from "@okfmono/okf/findings";
import { pageTrust } from "@okfmono/okf/trust";
import {
  type BundleRow,
  type PageRow,
  bundleFindings,
  conceptFields,
  edgesTo,
  extensionOn,
  getBundle,
  outlineTree,
  readPageSource,
} from "@okfmono/okf-index/read";
import { markersOf } from "@okfmono/okf-index/search";
import {
  bundleView,
  mediaView,
  pageHref,
  pageLink,
  pageNavigation,
  tableOfContents,
} from "@okfmono/okf-index/view";
import { bundleHazards, hazardConcepts, pageHazards } from "@okfmono/okf-index/hazards";
import { bundleMaps, mapTree } from "@okfmono/okf-index/maps";
import { conceptCopies, pageRelations } from "@okfmono/okf-index/profile";
import { treeSequence } from "@okfmono/okf-index/view";
import {
  ConceptPanel,
  type CopyCommentCount,
  NewerRevisionNotice,
} from "@okfmono/okf-react/concept-panel";
import { ContractCard } from "@okfmono/okf-react/contract-card";
import { type EmbedView, EmbedViewSwitch } from "@okfmono/okf-react/embed-frame";
import { AllFrontMatter } from "@okfmono/okf-react/front-matter";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { HeadLine } from "@okfmono/okf-react/head-line";
import { FindingCounts, findingSectionId } from "@okfmono/okf-react/findings";
import {
  FindingIcon,
  GraphIcon,
  HazardIcon,
  PluginIcon,
  TagIcon,
  TypeIcon,
} from "@okfmono/okf-react/icons";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import { LinkedFrom } from "@okfmono/okf-react/linked-from";
import { LocalGraph } from "@okfmono/okf-react/local-graph";
import { type RenderContext, OkfMarkdown } from "@okfmono/okf-react/markdown";
import { outlineSuffix } from "@okfmono/okf-react/markers";
import { Breadcrumbs, PageNeighbours } from "@okfmono/okf-react/navigation";
import { PagePanelButton } from "@okfmono/okf-react/page-panel";
import { PageCommentButton } from "@okfmono/okf-react/comment-mode";
import { PageTags } from "@okfmono/okf-react/tags";
import { ReadingLayout } from "@okfmono/okf-react/reading-layout";
import type { Lookup } from "@okfmono/okf-react/path-field";
import {
  Badges,
  DeprecatedBanner,
  ProvenancePanel,
  type SourceCredibility,
  SourcesPanel,
  StaleNotice,
} from "@okfmono/okf-react/trust";
import type { Texts } from "../i18n/en";
import { embeddedPages, embedder } from "./embeds";
import { PageHazards } from "./hazards";
import {
  conceptAddress,
  findingsAddress,
  hazardsAddress,
  pluginsAddress,
  folderAddress,
  graphAddress,
  localGraphAddress,
  tagAddress,
  tagsAddress,
  typeAddress,
  typesAddress,
  pageAddress,
} from "../lib/addresses";
import type { Folder } from "../lib/folders";

/**
 * A page of the bundle in the reading view: on wide screens the table of
 * contents in a column on the left that folds to a strip, on narrow ones in a
 * drawer opened from the reading bar; then the breadcrumb, the title with its
 * tags, the accent rule and description, the badges of trust with the button of the
 * panel, the notices of staleness and lifecycle, the number of its findings with a link to them, the body, and previous and
 * next. The panel of the page on the right holds the details (head line,
 * the concept of the Structured Concept Profile, sources, provenance, contract, "Linked from", front matter) and the local
 * graph. Above the table of contents the bundle with its graph and the
 * folders it stands in. Trust and staleness are computed now, never stored.
 */
export function ReadingPage({
  bundle,
  page,
  folders,
  comments,
  copyComments = [],
  map = null,
  embeds = null,
  locale,
  t,
}: {
  bundle: BundleRow;
  page: PageRow | null;
  /** The folders the bundle stands in, each as its way from the top. */
  folders: Folder[][];
  /** The stars and the comment mode of the page, below it; the caller renders them. */
  comments?: ReactNode;
  /** The open comments on the copies of its concept in other bundles. */
  copyComments?: CopyCommentCount[];
  /** The route of the map chosen as the contents (`?map=…`), or null for the folders. */
  map?: string | null;
  /**
   * How the reader sees the embeds of the page, what keeps their choice, and
   * the open comments on the concepts it takes in, by file. Without it the
   * embeds are set in and there is no choice.
   */
  embeds?: {
    view: EmbedView;
    action?: (form: FormData) => void | Promise<void>;
    comments?: ReadonlyMap<string, number>;
  } | null;
  locale: Locale;
  t: Texts;
}) {
  if (!page) notFound();
  const slug = bundle.slug;
  const view = bundleView(bundle);
  const now = new Date();
  // Only the numbers: the findings themselves stand on the page of the bundle.
  const findings = bundleFindings(slug, now);
  const onPage = findings.filter((f) => f.file === page.file).length;
  // A skill or a plugin that the approved plugins of the bundle carry.
  const approvedPlugins = (publishedList()?.plugins ?? []).filter((p) => p.bundle === slug);
  const asPlugin =
    (page.extension === "skill" || page.extension === "plugin") &&
    approvedPlugins.some(
      (p) =>
        p.page?.pageId === page.pageId ||
        p.skills.some((s) => s.bundle === slug && s.pageId === page.pageId),
    );
  // The contents: the folders, or a map (a concept of the type OKF-Map).
  const maps = bundleMaps(slug);
  const chosen = map ? (maps.find((m) => m.route === map) ?? null) : null;
  const tree = chosen ? mapTree(slug, chosen.pageId) : outlineTree(slug);
  const query = chosen ? mapQuery(chosen.route) : "";
  const nav = pageNavigation(view, page.pageId, chosen ? tree : null, query);
  const toc = tableOfContents(
    view,
    tree,
    page.pageId,
    (p) => outlineSuffix(markersOf(p, bundle.usesTrust, now), t),
    query,
  );
  // Each map leads to this page where it shows it, else to its own page.
  const structures =
    maps.length === 0
      ? []
      : [
          {
            key: "",
            title: t.bundleNav.folders,
            href: pageAddress(slug, page.route),
            active: !chosen,
          },
          ...maps.map((m) => ({
            key: m.pageId,
            title: m.title,
            href:
              pageAddress(
                slug,
                treeSequence(mapTree(slug, m.pageId)).includes(page.pageId)
                  ? page.route
                  : m.route,
              ) + mapQuery(m.route),
            active: chosen?.pageId === m.pageId,
          })),
        ];
  const source = readPageSource(bundle, page);
  const lookup: Lookup = {
    page: (file) => {
      const p = view.byFile.get(file);
      return p ? { href: pageHref(view, file) ?? "", title: p.title } : null;
    },
    media: (file) => mediaView(view, file),
  };
  const concept = page.kind === "concept";
  const trust = concept ? pageTrust(conceptFields(page), now) : null;
  // A source that is a concept of this bundle shows its tier and staleness, one level deep.
  const credibility = new Map<number, SourceCredibility>();
  for (const s of page.sources) {
    if (s.resource.state !== "page" || !s.resource.pageId) continue;
    const target = view.byId.get(s.resource.pageId);
    if (!target || target.kind !== "concept" || target.pageId === page.pageId) continue;
    const other = pageTrust(conceptFields(target), now);
    credibility.set(s.n, {
      tier: bundle.usesTrust ? other.trust.tier : null,
      stale: other.staleness.state === "stale",
    });
  }
  const contract = page.contract;
  const sanctioned =
    source && contract?.computation.source === "inline" && contract.computation.block.line
      ? contract.computation.block.line - source.bodyLine + 1
      : null;
  // The concepts the page takes in, while the extension is on.
  const embedded = extensionOn("embeds") ? embeddedPages(bundle, view, page) : [];
  const resolved = embedded.length > 0 && embeds?.view !== "source";
  const context: RenderContext = {
    file: page.file,
    files: view.files,
    page: (file, fragment) => pageHref(view, file, fragment),
    media: (file) => mediaView(view, file),
    citations: page.citations,
    sourceLabels: Object.fromEntries(
      page.sources.filter((s) => s.joinable).map((s) => [s.anchor, s.label]),
    ),
    sanctionedLine: sanctioned,
    // A block `warning` is a safety message while the extension is on.
    warningBlocks: extensionOn("hazards"),
    embed:
      resolved && source
        ? embedder(
            { bundle, view, now, comments: embeds?.comments ?? new Map(), t },
            source.body,
            [page.file],
          )
        : undefined,
    labels: t.reading,
  };
  // The hazards the page has, and for a hazard the pages it belongs to. One
  // that the text takes in stands there as its box and not again above it.
  const inText = new Set(resolved ? embedded.map((p) => p.pageId) : []);
  const hazards = pageHazards(slug, page.pageId).filter(
    (h) => h.bundle !== slug || !inText.has(h.pageId),
  );
  const isHazard = page.extension === "hazard";
  const hazardOf = isHazard ? hazardConcepts(slug, page.pageId) : [];
  const label = concept ? page.type : t.reading.kind[page.kind as "index" | "log" | "other"];
  const deprecated = trust?.lifecycle.display === "deprecated";
  const root = page.file === "index.md";

  const r = t.reading;
  const copies = page.scp ? conceptCopies(slug, page.pageId) : null;
  const placeHref = (p: { bundle: string; route: string }) => pageAddress(p.bundle, p.route);

  const details = (
    <>
      <HeadLine
        page={page}
        lookup={lookup}
        locale={locale}
        tagHref={(tag) => tagAddress(tag, slug)}
        typeHref={(type) => typeAddress(type, slug)}
        t={t}
      />
      {page.scp && (
        <ConceptPanel
          locale={locale}
          scp={page.scp}
          relations={pageRelations(slug, page.pageId)}
          copies={copies ?? undefined}
          comments={copyComments}
          bundle={slug}
          conceptHref={(id) => conceptAddress(id, true)}
          href={placeHref}
          bundleTitle={(other) => getBundle(other)?.title ?? null}
          t={t}
        />
      )}
      {trust && (
        <>
          <SourcesPanel
            sources={page.sources}
            usageWindow={page.usageWindow}
            lookup={lookup}
            locale={locale}
            t={t}
            credibility={credibility}
          />
          <ProvenancePanel
            trust={trust.trust}
            tier={trust.trust.tier}
            generated={page.generated}
            staleness={trust.staleness}
            usesTrust={bundle.usesTrust}
            locale={locale}
            t={t}
          />
          {contract && trust.attestability && (
            <ContractCard
              contract={contract}
              attestability={trust.attestability}
              lookup={lookup}
              t={t}
            />
          )}
        </>
      )}
      {concept && (
        <LinkedFrom
          edges={edgesTo(slug, page.pageId)}
          page={(id) => pageLink(view, id)}
          deprecated={deprecated}
          t={t}
        />
      )}
      <AllFrontMatter block={source ? source.block : null} t={t} />
    </>
  );
  const graph = (
    <>
      <LocalGraph
        src={localGraphAddress(slug, page.pageId)}
        pageId={page.pageId}
        embedded
        t={{ graph: t.graph }}
      />
      <p className="okf-page-panel__full">
        <Link href={graphAddress(slug)}>{r.panel.fullGraph}</Link>
      </p>
    </>
  );

  return (
    <ReadingLayout
      sections={toc}
      bundleTitle={bundle.title}
      shortTitle={shortTitle(bundle.frontMatter)}
      bundleHref={nav.bundle.href}
      current={nav.position}
      chapter={nav.trail.at(-1) ?? null}
      storageKey="okf-bundle-viewer:toc-collapsed"
      foldable
      aside={
        <BundleBar
          bundle={bundle}
          folders={folders}
          structures={structures}
          findings={countBySeverity(findings)}
          t={t}
        />
      }
      panel={{ details, graph, labels: r.panel }}
      labels={{
        toc: r.toc,
        tocButton: r.tocButton,
        showToc: r.showToc,
        show: r.tocShow,
        collapse: r.tocCollapse,
        closeToc: r.closeToc,
        close: r.tocClose,
        pageOf: r.pageOf,
        location: r.breadcrumbs,
      }}
    >
      <article
        className={`okf-page okf-page--${page.kind} mx-auto max-w-okf-prose`}
        data-page={page.pageId}
      >
        {!root && <Breadcrumbs navigation={nav} t={t} />}
        <h1 className="mt-5 text-3xl font-medium leading-tight break-words hyphens-auto sm:text-4xl">
          {page.title}
        </h1>
        {/* What the page is and its tags, in one row under the title. */}
        <PageTags
          tags={concept ? page.tags : []}
          href={(tag) => tagAddress(tag, slug)}
          type={
            label
              ? {
                  name: label,
                  href: concept && page.type ? typeAddress(page.type, slug) : undefined,
                }
              : null
          }
          t={t}
        />
        <div className="accent-rule mt-3" aria-hidden />
        {/* The box of a hazard begins with the same sentence. */}
        {page.description && !isHazard && (
          <p className="mt-4 text-xl leading-relaxed text-okf-text">{page.description}</p>
        )}
        {/* Every action of the page in one row: trust, the bookmark, the
          comment on the whole page, the details, for an admin the featured
          bundle, and the view of the embeds. */}
        <div className="okf-page-head__actions">
          {trust && (
            <Badges
              trust={trust.trust}
              lifecycle={trust.lifecycle}
              showTier={bundle.usesTrust}
              t={t}
            />
          )}
          <ReadingTools
            key={pageAddress(slug, page.route)}
            bundle={slug}
            route={page.route}
            labels={t.personal}
          >
            <PageCommentButton
              concept={concept}
              className="okf-page-panel-button okf-page-comments"
              t={{ comments: t.comments }}
            />
            <PagePanelButton
              label={r.panel.open}
              counts={r.panel}
              className="okf-page-panel-button max-lg:hidden"
            />
          </ReadingTools>
          {embedded.length > 0 && embeds?.action && (
            <EmbedViewSwitch view={embeds.view} action={embeds.action} labels={r.embeds} />
          )}
        </div>
        {trust && <StaleNotice staleness={trust.staleness} locale={locale} t={t} />}
        {page.scp && copies && (
          <NewerRevisionNotice scp={page.scp} newer={copies.newer} href={placeHref} t={t} />
        )}
        {onPage > 0 && (
          <p className="mt-3 text-sm" data-page-findings={onPage}>
            <Link
              href={findingsAddress(slug, {}, findingSectionId(page.file))}
              className="text-okf-muted hover:text-okf-accent hover:underline"
            >
              {format(t.bundleFindings.onPage, { n: onPage })}
            </Link>
          </p>
        )}
        {asPlugin && (
          <p className="mt-3 text-sm" data-page-plugin>
            <Link
              href={pluginsAddress(slug)}
              className="text-okf-muted hover:text-okf-accent hover:underline"
            >
              {page.extension === "plugin" ? t.plugins.onPlugin : t.plugins.onSkill}
            </Link>
          </p>
        )}
        {deprecated && <DeprecatedBanner superseded={page.superseded} lookup={lookup} t={t} />}
        <PageHazards hazards={hazards} t={t} />
        <div className="okf-body mt-8">
          {source ? (
            <div className="okf-content prose max-w-none" data-comment-body>
              {isHazard ? (
                <HazardBox
                  level={page.hazard?.level ?? null}
                  title={null}
                  sign={page.hazard?.sign ? mediaView(view, page.hazard.sign) : null}
                  symbol={page.hazard?.symbol ? mediaView(view, page.hazard.symbol) : null}
                  labels={t.reading.hazards}
                >
                  <OkfMarkdown text={source.body} context={context} />
                </HazardBox>
              ) : (
                <OkfMarkdown text={source.body} context={context} />
              )}
            </div>
          ) : (
            <div role="alert" className="okf-unreadable">
              <p className="font-semibold text-okf-ink">{t.reading.unreadable}</p>
              <p className="mt-1">{t.reading.unreadableText}</p>
            </div>
          )}
        </div>
        {hazardOf.length > 0 && (
          <section className="mt-10" data-hazard-of>
            <h2 className="text-lg font-medium text-okf-ink">{t.hazards.appliesTo}</h2>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {hazardOf.map((c) => (
                <li key={`${c.bundle}/${c.pageId}`}>
                  <Link href={pageAddress(c.bundle, c.route)} className="okf-link">
                    {c.title}
                  </Link>
                  {c.bundle !== slug && (
                    <span className="text-okf-muted">
                      {" "}
                      {format(t.concept.inBundle, {
                        bundle: getBundle(c.bundle)?.title ?? c.bundle,
                      })}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
        <PageNeighbours navigation={nav} t={t} />
        {comments}
      </article>
    </ReadingLayout>
  );
}

/**
 * The bundle with a bar of its tools (graph, tags, types, findings), each an
 * icon with a short word, the counts of its findings, and the folders it stands in.
 */
/** The query of an address that chooses a map as the contents. */
function mapQuery(route: string): string {
  return `?map=${encodeURIComponent(route)}`;
}

type Structure = { key: string; title: string; href: string; active: boolean };

function BundleBar({
  bundle,
  folders,
  structures,
  findings,
  t,
}: {
  bundle: BundleRow;
  folders: Folder[][];
  /** The findings of the bundle per severity. */
  findings: Record<Severity, number>;
  /** The folders and the maps to choose the contents from; empty without maps. */
  structures: Structure[];
  t: Texts;
}) {
  return (
    <nav aria-label={t.bundleNav.label} className="mb-6 text-sm">
      <p className="font-medium text-okf-ink">{bundle.title}</p>
      <ul className="okf-bundle-tools mt-3">
        {(
          [
            [graphAddress(bundle.slug), t.bundleNav.graph, t.bundleNav.graphShort, GraphIcon],
            [tagsAddress(bundle.slug), t.bundleNav.tags, t.bundleNav.tagsShort, TagIcon],
            [typesAddress(bundle.slug), t.bundleNav.types, t.bundleNav.typesShort, TypeIcon],
            [
              findingsAddress(bundle.slug),
              t.bundleNav.findings,
              t.bundleNav.findingsShort,
              FindingIcon,
            ],
            ...(bundleHazards(bundle.slug).length > 0
              ? ([
                  [
                    hazardsAddress(bundle.slug),
                    t.bundleNav.hazards,
                    t.bundleNav.hazardsShort,
                    HazardIcon,
                  ],
                ] as const)
              : []),
            ...((publishedList()?.plugins ?? []).some((p) => p.bundle === bundle.slug)
              ? ([
                  [
                    pluginsAddress(bundle.slug),
                    t.bundleNav.plugins,
                    t.bundleNav.pluginsShort,
                    PluginIcon,
                  ],
                ] as const)
              : []),
          ] as const
        ).map(([href, name, short, Icon]) => (
          <li key={href}>
            <Link href={href} aria-label={name} title={name} className="okf-bundle-tools__link">
              <Icon />
              <span>{short}</span>
            </Link>
          </li>
        ))}
      </ul>
      {/* Only when there are findings: the button above leads to the empty list too. */}
      {Object.values(findings).some((n) => n > 0) && (
        <p className="mt-2 text-xs" data-bundle-findings>
          <Link href={findingsAddress(bundle.slug)} className="hover:underline">
            <FindingCounts counts={findings} t={t} />
          </Link>
        </p>
      )}
      {structures.length > 0 && (
        <div className="mt-3" data-structures>
          <p className="text-xs font-semibold uppercase tracking-wider text-okf-muted">
            {t.bundleNav.structure}
          </p>
          <ul className="mt-1 space-y-1">
            {structures.map((s) => (
              <li key={s.key}>
                <Link
                  href={s.href}
                  aria-current={s.active ? "true" : undefined}
                  className={
                    s.active
                      ? "font-medium text-okf-accent"
                      : "text-okf-ink hover:text-okf-accent"
                  }
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {folders.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-okf-muted">
            {t.bundleNav.inFolders}
          </p>
          <ul className="mt-1 space-y-1">
            {folders.map((way) => {
              const last = way[way.length - 1];
              return (
                <li key={last.id}>
                  <Link
                    href={folderAddress(last.id)}
                    className="text-okf-ink hover:text-okf-accent"
                  >
                    {way.map((f) => f.name).join(" › ")}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </nav>
  );
}
