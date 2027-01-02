import { iconHeightNow } from "../lib/display";
import { publishedList } from "../lib/published-plugins";
import { shortTitle } from "../lib/short-title";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { pageTrust, sourceChangedSince } from "@okfmono/okf/trust";
import {
  conceptFields,
  edgesTo,
  extensionOn,
  getBundle,
  treeOf,
} from "@okfmono/okf-index/read";
import { countPageFindings } from "@okfmono/okf-index/findings";
import { markersOf } from "@okfmono/okf-index/search";
import {
  mediaView,
  pageHref,
  pageLink,
  pageNavigation,
  readAlong,
  tableOfContents,
  treeSequence,
} from "@okfmono/okf-index/view";
import { hazardConcepts } from "@okfmono/okf-index/hazards";
import { indexTree } from "@okfmono/okf-index/index-map";
import { bundleMaps, mapTree } from "@okfmono/okf-index/maps";
import { conceptCopies, pageRelations } from "@okfmono/okf-index/profile";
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
import { findingSectionId } from "@okfmono/okf-react/findings";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import { LinkedFrom } from "@okfmono/okf-react/linked-from";
import { type RenderContext, OkfMarkdown } from "@okfmono/okf-react/markdown";
import { outlineSuffix } from "@okfmono/okf-react/markers";
import {
  Breadcrumbs,
  PageNeighbours,
  type RelatedPage,
  RelatedPages,
} from "@okfmono/okf-react/navigation";
import { GraphIcon } from "@okfmono/okf-react/icons";
import { PagePanelButton, PagePanelLink } from "@okfmono/okf-react/page-panel";
import { PageHead } from "@okfmono/okf-react/page-head";
import { PageTurn } from "@okfmono/okf-react/page-turn";
import { PageCommentButton } from "@okfmono/okf-react/comment-mode";
import { vocabulary } from "@okfmono/okf-index/vocabulary";
import { PageTags } from "@okfmono/okf-react/tags";
import { ReadingLayout } from "@okfmono/okf-react/reading-layout";
import type { Lookup } from "@okfmono/okf-react/path-field";
import {
  Badges,
  type ChangedSource,
  DeprecatedBanner,
  ProvenancePanel,
  SourceChangedNotice,
  type SourceCredibility,
  SourcesPanel,
  StaleNotice,
} from "@okfmono/okf-react/trust";
import type { Texts } from "../i18n/en";
import { embedder } from "./embeds";
import { PageHazards, hazardPlaces } from "./hazards";
import { PageGraphStage } from "./page-graph";
import {
  conceptAddress,
  findingsAddress,
  pluginsAddress,
  folderAddress,
  type PageGraph,
  pageGraphAddress,
  mapQuery,
  tagAddress,
  typeAddress,
  pageAddress,
  readerAddress,
} from "../lib/addresses";
import { featureActive } from "../lib/extensions";
import type { Folder } from "../lib/folders";
import { readerEntries } from "../lib/map-reader";
import { flatEntries } from "../lib/reader-entries";
import type { Reading } from "../lib/reading";

/**
 * A page of the bundle in the reading view: on wide screens the table of
 * contents in a column on the left that folds to a strip, on narrow ones in a
 * drawer opened from the reading bar; then the head that stays while the text scrolls (`PageHead`: the breadcrumb, the title with its
 * tags, the accent rule and description, the badges of trust with the button of the
 * panel), the notices of staleness and lifecycle, the number of its findings with a link to them, the body, the related pages, and previous and
 * next. The panel of the page on the right holds the details (head line,
 * the concept of the Structured Concept Profile, sources, provenance, contract, "Linked from", front matter) and the ways to
 * the graphs, which stand in place of the text (`page-graph.tsx`). Above the table of contents the bundle with a link to its start
 * page, the choice of maps, and the folders it stands in at the head of the breadcrumb. Trust and staleness are computed now, never stored.
 */
export function ReadingPage({
  reading: prepared,
  folders,
  comments,
  copyComments = [],
  related = [],
  map = null,
  graph: shownGraph = null,
  embeds = null,
  locale,
  t,
}: {
  /** The page with what the request has read for it; null when there is no such page. */
  reading: Reading | null;
  /** The folders the bundle stands in, each as its way from the top. */
  folders: Folder[][];
  /** The stars and the comment mode of the page, below it; the caller renders them. */
  comments?: ReactNode;
  /** The open comments on the copies of its concept in other bundles. */
  copyComments?: CopyCommentCount[];
  /** The pages close in meaning, from `relatedPages()`; they stand below the text. */
  related?: RelatedPage[];
  /** The route of the map chosen as the contents (`?map=…`), or null for the folders. */
  map?: string | null;
  /** A graph in place of the text (`?graph=…`), with the query of the address. */
  graph?: { show: PageGraph; query: Record<string, string | string[] | undefined> } | null;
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
  if (!prepared) notFound();
  const { bundle, page, now, embedded } = prepared;
  const slug = bundle.slug;
  // Only the numbers: the findings themselves stand on the page of the bundle.
  const onPage = countPageFindings(page, now);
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
  const named = map ? (maps.find((m) => m.route === map) ?? null) : null;
  const namedTree = named ? mapTree(slug, named.pageId) : [];
  // A page the map does not hold has no place in it, so the folders show where it stands.
  const chosen = named && treeSequence(namedTree).includes(page.pageId) ? named : null;
  const tree = chosen ? namedTree : treeOf(prepared.view.outline);
  const query = chosen ? mapQuery(chosen.route) : "";
  const nav = pageNavigation(prepared.view, page.pageId, tree, query);
  const toc = tableOfContents(
    prepared.view,
    tree,
    page.pageId,
    (p) => outlineSuffix(markersOf(p, bundle.usesTrust, now), t),
    query,
  );
  const frame = {
    sections: toc,
    bundleTitle: bundle.title,
    shortTitle: shortTitle(bundle.frontMatter),
    bundleHref: nav.bundle.href,
    current: nav.position,
    chapter: nav.trail.at(-1) ?? null,
    storageKey: "okf-bundle-viewer:toc-collapsed",
    foldable: true,
    labels: {
      toc: t.reading.toc,
      tocButton: t.reading.tocButton,
      showToc: t.reading.showToc,
      show: t.reading.tocShow,
      collapse: t.reading.tocCollapse,
      closeToc: t.reading.closeToc,
      close: t.reading.tocClose,
      pageOf: t.reading.pageOf,
      location: t.reading.breadcrumbs,
    },
  };
  if (shownGraph) {
    return (
      <ReadingLayout {...frame} wide>
        <PageGraphStage
          slug={slug}
          page={page}
          graph={shownGraph.show}
          map={chosen?.route ?? null}
          query={shownGraph.query}
          t={t}
        />
      </ReadingLayout>
    );
  }
  // Every link of the page stays in the map as long as the map holds its
  // target. The page of a map leads into that map.
  const own = maps.find((m) => m.pageId === page.pageId);
  // The same place in the reader of the map; the page of a map opens its whole
  // outline, and so does an index that is read along no map, if it lists any page.
  const readerMap = chosen ?? own;
  const inReader =
    readerMap && featureActive("reader")
      ? readerAddress(
          slug,
          readerMap.route,
          chosen
            ? flatEntries(readerEntries(prepared.view, namedTree)).find(
                (e) => e.leadsTo === page.pageId,
              )?.id
            : null,
        )
      : page.kind === "index" &&
          featureActive("reader") &&
          readerEntries(
            prepared.view,
            indexTree(prepared.view, page, (p) => prepared.sourceOf(p)?.body ?? null),
          ).length > 0
        ? readerAddress(slug, page.route)
        : null;
  const view = chosen
    ? readAlong(prepared.view, tree, query)
    : own
      ? readAlong(prepared.view, mapTree(slug, own.pageId), mapQuery(own.route))
      : prepared.view;
  const reading: Reading = {
    ...prepared,
    view,
    viewOf: (other) => (other === slug ? view : prepared.viewOf(other)),
  };
  const inMap = new Map(
    [...(view.along?.pages ?? [])].flatMap((id) => {
      const p = view.byId.get(id);
      return p ? [[pageAddress(slug, p.route), pageLink(view, id)!.href] as const] : [];
    }),
  );
  const source = reading.sourceOf(page);
  const lookup: Lookup = {
    page: (file) => {
      const p = view.byFile.get(file);
      return p ? { href: pageHref(view, file) ?? "", title: p.title } : null;
    },
    media: (file) => mediaView(view, file),
  };
  const concept = page.kind === "concept";
  const trust = concept ? pageTrust(conceptFields(page), now) : null;
  // A source that is a concept of this bundle shows its tier and staleness, one level deep,
  // and whether it changed after the check of this page, which the notice above the text names.
  const credibility = new Map<number, SourceCredibility>();
  const changedSources = new Map<string, ChangedSource>();
  for (const s of page.sources) {
    if (s.resource.state !== "page" || !s.resource.pageId) continue;
    const target = view.byId.get(s.resource.pageId);
    if (!target || target.kind !== "concept" || target.pageId === page.pageId) continue;
    const other = pageTrust(conceptFields(target), now);
    const changed = concept
      ? sourceChangedSince(conceptFields(page), conceptFields(target))
      : null;
    if (changed) {
      const href = pageHref(view, target.file);
      changedSources.set(target.pageId, { title: target.title, href, changed });
    }
    credibility.set(s.n, {
      tier: bundle.usesTrust ? other.trust.tier : null,
      stale: other.staleness.state === "stale",
      changed,
    });
  }
  const contract = page.contract;
  const sanctioned =
    source && contract?.computation.source === "inline" && contract.computation.block.line
      ? contract.computation.block.line - source.bodyLine + 1
      : null;
  // The concepts the page takes in stand in its text, unless the reader wants the links.
  const setIn = embeds?.view !== "source";
  const resolved = embedded.length > 0 && setIn;
  // The hazards the page has, each once: in its text where it embeds them, else above it.
  const hazards = hazardPlaces({ reading, text: source?.body ?? null, resolved: setIn, t });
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
    iconHeight: iconHeightNow(),
    webImages: featureActive("web-images"),
    // A block `warning` is a safety message while the extension is on.
    warningBlocks: extensionOn("hazards"),
    embed:
      resolved && source
        ? embedder({ reading, comments: embeds?.comments ?? new Map(), t }, source.body, [
            page.file,
          ])
        : undefined,
    brokenEmbed: hazards.brokenEmbed,
    labels: t.reading,
  };
  // For a hazard the pages it belongs to.
  const isHazard = page.extension === "hazard";
  const hazardOf = isHazard ? hazardConcepts(slug, page.pageId) : [];
  const terms = vocabulary();
  // The other names of what this page defines, if it is a definition.
  const aliases =
    terms.definitions.find((d) => d.bundle === slug && d.pageId === page.pageId)?.aliases ?? [];
  const label = concept ? page.type : t.reading.kind[page.kind as "index" | "log" | "other"];
  const deprecated = trust?.lifecycle.display === "deprecated";

  const r = t.reading;
  const copies = page.scp ? conceptCopies(slug, page.pageId) : null;
  const placeHref = (p: { bundle: string; route: string }) => {
    const href = pageAddress(p.bundle, p.route);
    return inMap.get(href) ?? href;
  };

  const relations = page.scp ? pageRelations(slug, page.pageId) : [];
  const conceptPart = (part: "overview" | "connections" | "technical") =>
    page.scp && (
      <ConceptPanel
        part={part}
        locale={locale}
        scp={page.scp}
        relations={relations}
        copies={copies ?? undefined}
        comments={copyComments}
        bundle={slug}
        conceptHref={(id) => conceptAddress(id, true)}
        href={placeHref}
        bundleTitle={(other) => getBundle(other)?.title ?? null}
        t={t}
      />
    );
  const details = (
    <>
      <div className="okf-inspector-identity">
        <h2>{page.title}</h2>
        <p>{shortTitle(bundle.frontMatter) || bundle.title}</p>
        {trust && (
          <Badges
            trust={trust.trust}
            lifecycle={trust.lifecycle}
            showTier={bundle.usesTrust}
            t={t}
          />
        )}
      </div>
      <HeadLine
        language={page.scp?.lang ?? bundle.scpLang}
        page={page}
        lookup={lookup}
        locale={locale}
        tagHref={(tag) => tagAddress(tag, slug)}
        typeHref={(type) => typeAddress(type, slug)}
        t={t}
      />
      {conceptPart("overview")}
      {trust && (
        <>
          <SourcesPanel
            collapsible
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
        </>
      )}

      <PageCommentButton
        concept={concept}
        panelLabel={r.panel.thread}
        className="okf-inspector-comments"
        t={{ comments: t.comments }}
      />
    </>
  );
  const relationships = (
    <>
      {conceptPart("connections")}
      {concept && (
        <LinkedFrom
          edges={edgesTo(slug, page.pageId)}
          page={(id) => pageLink(view, id)}
          deprecated={deprecated}
          t={t}
        />
      )}
    </>
  );
  const technical =
    page.scp || source?.block || (contract && trust?.attestability) ? (
      <>
        {conceptPart("technical")}
        {contract && trust?.attestability && (
          <ContractCard
            contract={contract}
            attestability={trust.attestability}
            lookup={lookup}
            t={t}
          />
        )}
        {source?.block && <AllFrontMatter block={source.block} t={t} />}
      </>
    ) : null;
  const graph = (
    <nav aria-label={r.panel.graphs} className="okf-page-panel__graphs">
      {(["page", "bundle"] as const).map((g) => (
        <PagePanelLink key={g} href={pageGraphAddress(slug, page.route, g, chosen?.route)}>
          <GraphIcon />
          {g === "page" ? r.panel.pageGraph : r.panel.wholeGraph}
        </PagePanelLink>
      ))}
    </nav>
  );

  return (
    <PageTurn still={!featureActive("page-turn")}>
      <ReadingLayout
        {...frame}
        panel={{ details, graph, relationships, technical, labels: r.panel }}
      >
        <article
          className={`okf-page okf-page--${page.kind} mx-auto max-w-okf-prose`}
          data-page={page.pageId}
        >
          <PageHead
            above={
              <Breadcrumbs
                navigation={nav}
                place={[
                  { title: t.libraryHome.library, href: "/" },
                  ...(folders[0] ?? []).map((f) => ({
                    title: f.name,
                    href: folderAddress(f.id),
                    folder: true,
                  })),
                ]}
                t={t}
              />
            }
            title={page.title}
            labels={r.head}
          >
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
              hint={(kind, name) => terms.definitionOf(kind, name, slug)?.description}
              t={t}
            />
            <div className="accent-rule mt-3" aria-hidden />
            {/* The box of a hazard begins with the same sentence. */}
            {page.description && !isHazard && (
              <p className="mt-4 text-xl leading-relaxed text-okf-text">{page.description}</p>
            )}
            {aliases.length > 0 && (
              <p className="mt-2 text-okf-text" data-aliases>
                {t.definitions.aliases} {aliases.join(", ")}
              </p>
            )}
            {/* Every action of the page in one row: trust, the
          comment on the whole page, the details, in a map its reader,
          and the view of the embeds. */}
            <div className="okf-page-head__actions">
              {trust && (
                <Badges
                  trust={trust.trust}
                  lifecycle={trust.lifecycle}
                  showTier={bundle.usesTrust}
                  t={t}
                />
              )}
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
              {inReader && (
                <Link href={inReader} className="okf-page-panel-button">
                  {t.reader.open}
                </Link>
              )}
              {(embedded.length > 0 || hazards.embeds) && embeds?.action && (
                <EmbedViewSwitch view={embeds.view} action={embeds.action} labels={r.embeds} />
              )}
            </div>
          </PageHead>
          {trust && <StaleNotice staleness={trust.staleness} locale={locale} t={t} />}
          <SourceChangedNotice sources={[...changedSources.values()]} locale={locale} t={t} />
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
          {deprecated && (
            <DeprecatedBanner superseded={page.superseded} lookup={lookup} t={t} />
          )}
          <PageHazards hazards={hazards.above} reading={reading} t={t} />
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
                    <Link href={placeHref(c)} className="okf-link">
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
          <RelatedPages
            pages={related.map((p) => ({ ...p, href: inMap.get(p.href) ?? p.href }))}
            t={t}
          />
          <PageNeighbours navigation={nav} t={t} />
          {comments}
        </article>
      </ReadingLayout>
    </PageTurn>
  );
}
