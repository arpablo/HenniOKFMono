import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { pageTrust } from "@okfmono/okf/trust";
import {
  type BundleRow,
  type PageRow,
  conceptFields,
  edgesTo,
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
import { ContractCard } from "@okfmono/okf-react/contract-card";
import { AllFrontMatter } from "@okfmono/okf-react/front-matter";
import { HeadLine } from "@okfmono/okf-react/head-line";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import { LinkedFrom } from "@okfmono/okf-react/linked-from";
import { LocalGraph } from "@okfmono/okf-react/local-graph";
import { type RenderContext, OkfMarkdown } from "@okfmono/okf-react/markdown";
import { outlineSuffix } from "@okfmono/okf-react/markers";
import { Breadcrumbs, PageNeighbours } from "@okfmono/okf-react/navigation";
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
import {
  folderAddress,
  graphAddress,
  localGraphAddress,
  tagAddress,
  tagsAddress,
  typeAddress,
  typesAddress,
} from "../lib/addresses";
import type { Folder } from "../lib/folders";

/**
 * A page of the bundle in the reading view: on wide screens the table of
 * contents in a column on the left that folds to a strip, on narrow ones in a
 * drawer opened from the reading bar; then the breadcrumb, the title with its
 * accent rule, the
 * head line, the badges and notices of trust and lifecycle, the body, the
 * panels, "Linked from", the local graph, the front matter and previous and
 * next. Above the table of contents the bundle with its graph and the
 * folders it stands in. Trust and staleness are computed now, never stored.
 */
export function ReadingPage({
  bundle,
  page,
  folders,
  comments,
  locale,
  t,
}: {
  bundle: BundleRow;
  page: PageRow | null;
  /** The folders the bundle stands in, each as its way from the top. */
  folders: Folder[][];
  /** The stars and the comment mode of the page, below it; the caller renders them. */
  comments?: ReactNode;
  locale: Locale;
  t: Texts;
}) {
  if (!page) notFound();
  const slug = bundle.slug;
  const view = bundleView(bundle);
  const now = new Date();
  const nav = pageNavigation(view, page.pageId);
  const toc = tableOfContents(view, outlineTree(slug), page.pageId, (p) =>
    outlineSuffix(markersOf(p, bundle.usesTrust, now), t),
  );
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
    labels: t.reading,
  };
  const label = concept ? page.type : t.reading.kind[page.kind as "index" | "log" | "other"];
  const deprecated = trust?.lifecycle.display === "deprecated";
  const root = page.file === "index.md";

  const r = t.reading;

  return (
    <ReadingLayout
      sections={toc}
      bundleTitle={bundle.title}
      bundleHref={nav.bundle.href}
      current={nav.position}
      storageKey="okf-bundle-viewer:toc-collapsed"
      foldable
      aside={<BundleBar bundle={bundle} folders={folders} t={t} />}
      labels={{
        toc: r.toc,
        showToc: r.showToc,
        show: r.tocShow,
        collapse: r.tocCollapse,
        closeToc: r.closeToc,
        close: r.tocClose,
        pageOf: r.pageOf,
      }}
    >
      <article
        className={`okf-page okf-page--${page.kind} mx-auto max-w-okf-prose`}
        data-page={page.pageId}
      >
        {!root && <Breadcrumbs navigation={nav} t={t} />}
        {label && (
          <p className="okf-page__label mt-6 text-xs font-semibold tracking-wider text-okf-muted uppercase">
            {concept && page.type ? (
              <Link
                href={typeAddress(page.type, slug)}
                aria-label={format(t.tags.typeLink, { type: page.type })}
                className="hover:text-okf-accent"
              >
                {label}
              </Link>
            ) : (
              label
            )}
          </p>
        )}
        <h1 className="mt-2 text-3xl font-medium leading-tight break-words hyphens-auto sm:text-4xl">
          {page.title}
        </h1>
        <div className="accent-rule mt-3" aria-hidden />
        {page.description && (
          <p className="mt-6 text-xl leading-relaxed text-okf-text">{page.description}</p>
        )}
        <HeadLine
          page={page}
          lookup={lookup}
          locale={locale}
          tagHref={(tag) => tagAddress(tag, slug)}
          typeHref={(type) => typeAddress(type, slug)}
          t={t}
        />
        {trust && (
          <>
            <Badges
              trust={trust.trust}
              lifecycle={trust.lifecycle}
              showTier={bundle.usesTrust}
              t={t}
            />
            <StaleNotice staleness={trust.staleness} locale={locale} t={t} />
          </>
        )}
        <div className="okf-body mt-10">
          {deprecated && (
            <DeprecatedBanner superseded={page.superseded} lookup={lookup} t={t} />
          )}
          {source ? (
            <div className="okf-content prose max-w-none" data-comment-body>
              <OkfMarkdown text={source.body} context={context} />
            </div>
          ) : (
            <div role="alert" className="okf-unreadable">
              <p className="font-semibold text-okf-ink">{t.reading.unreadable}</p>
              <p className="mt-1">{t.reading.unreadableText}</p>
            </div>
          )}
        </div>
        {trust && (
          <div className="okf-panels">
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
          </div>
        )}
        {concept && (
          <LinkedFrom
            edges={edgesTo(slug, page.pageId)}
            page={(id) => pageLink(view, id)}
            deprecated={deprecated}
            t={t}
          />
        )}
        <LocalGraph
          src={localGraphAddress(slug, page.pageId)}
          pageId={page.pageId}
          t={{ graph: t.graph }}
        />
        <AllFrontMatter block={source ? source.block : null} t={t} />
        <PageNeighbours navigation={nav} t={t} />
        {comments}
      </article>
    </ReadingLayout>
  );
}

/** The bundle with a link to its graph, and the folders it stands in. */
function BundleBar({
  bundle,
  folders,
  t,
}: {
  bundle: BundleRow;
  folders: Folder[][];
  t: Texts;
}) {
  return (
    <nav aria-label={t.bundleNav.label} className="mb-6 text-sm">
      <p className="font-medium text-okf-ink">{bundle.title}</p>
      <p className="mt-1">
        <Link href={graphAddress(bundle.slug)} className="text-okf-accent hover:underline">
          {t.bundleNav.graph}
        </Link>
      </p>
      <p className="mt-1">
        <Link href={tagsAddress(bundle.slug)} className="text-okf-accent hover:underline">
          {t.bundleNav.tags}
        </Link>
      </p>
      <p className="mt-1">
        <Link href={typesAddress(bundle.slug)} className="text-okf-accent hover:underline">
          {t.bundleNav.types}
        </Link>
      </p>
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
