import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { decodeSegments } from "@okfmono/okf/addresses";
import { bodyWithoutTitle } from "@okfmono/okf/markdown";
import { pageTrust } from "@okfmono/okf/trust";
import { HazardBox } from "@okfmono/okf-react/hazard-box";
import { okfEn as t } from "@okfmono/okf-react/labels-en";
import { OkfMarkdown } from "@okfmono/okf-react/markdown";
import { Breadcrumbs, PageNeighbours } from "@okfmono/okf-react/navigation";
import type { Lookup } from "@okfmono/okf-react/path-field";
import { ReadingLayout } from "@okfmono/okf-react/reading-layout";
import {
  Badges,
  DeprecatedBanner,
  ProvenancePanel,
  SourcesPanel,
  StaleNotice,
} from "@okfmono/okf-react/trust";
import {
  bundleView,
  conceptFields,
  extensionOn,
  getBundle,
  mediaView,
  pageByRoute,
  pageHref,
  pageNavigation,
  readPageSource,
  tableOfContents,
  treeOf,
} from "../../../library.ts";

type Props = { params: Promise<{ bundle: string; route?: string[] }> };

/** Looks the address up in the index. It never becomes the path of a file. */
async function find(params: Props["params"]) {
  const { bundle: slug, route = [] } = await params;
  const bundle = getBundle(slug);
  const page = bundle && pageByRoute(slug, decodeSegments(route));
  return page ? { bundle, page } : notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await find(params);
  return { title: page.title, description: page.description };
}

export default async function Page({ params }: Props) {
  const { bundle, page } = await find(params);
  const view = bundleView(bundle);
  const navigation = pageNavigation(view, page.pageId);
  const source = readPageSource(bundle, page);
  const trust = page.kind === "concept" ? pageTrust(conceptFields(page), new Date()) : null;
  const r = t.reading;
  const lookup: Lookup = {
    page: (file) => {
      const href = pageHref(view, file);
      return href ? { href, title: view.byFile.get(file)?.title ?? file } : null;
    },
    media: (file) => mediaView(view, file),
  };
  const text = (
    <OkfMarkdown
      text={source ? bodyWithoutTitle(source.body, page.title) : ""}
      context={{
        file: page.file,
        files: view.files,
        page: (file, fragment) => pageHref(view, file, fragment),
        media: lookup.media,
        citations: page.citations,
        sourceLabels: Object.fromEntries(
          page.sources.filter((s) => s.joinable).map((s) => [s.anchor, s.label]),
        ),
        sanctionedLine: null,
        warningBlocks: extensionOn("hazards"),
        labels: r,
      }}
    />
  );

  return (
    <ReadingLayout
      sections={tableOfContents(view, treeOf(view.outline), page.pageId)}
      bundleTitle={bundle.title}
      bundleHref={navigation.bundle.href}
      current={navigation.position}
      storageKey="review-list:contents"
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
      <article className="mx-auto max-w-okf-prose">
        <Breadcrumbs
          navigation={navigation}
          place={[{ title: "Review List", href: "/" }]}
          t={t}
        />
        <h1 className="mt-5 text-4xl font-medium">{page.title}</h1>
        {page.description && <p className="mt-4 text-xl">{page.description}</p>}
        {trust && (
          <div className="mt-4">
            <Badges
              trust={trust.trust}
              lifecycle={trust.lifecycle}
              showTier={bundle.usesTrust}
              t={t}
            />
            <StaleNotice staleness={trust.staleness} locale="en" t={t} />
            {trust.lifecycle.display === "deprecated" && (
              <DeprecatedBanner superseded={page.superseded} lookup={lookup} t={t} />
            )}
          </div>
        )}
        <div className="okf-content prose mt-8 max-w-none">
          {!source && <p role="alert">{r.unreadableText}</p>}
          {page.extension === "hazard" ? (
            <HazardBox
              level={page.hazard?.level ?? null}
              title={null}
              sign={page.hazard?.sign ? mediaView(view, page.hazard.sign) : null}
              symbol={page.hazard?.symbol ? mediaView(view, page.hazard.symbol) : null}
              labels={r.hazards}
            >
              {text}
            </HazardBox>
          ) : (
            text
          )}
        </div>
        <SourcesPanel
          sources={page.sources}
          usageWindow={page.usageWindow}
          lookup={lookup}
          locale="en"
          t={t}
        />
        {trust && (
          <ProvenancePanel
            trust={trust.trust}
            tier={trust.trust.tier}
            generated={page.generated}
            staleness={trust.staleness}
            usesTrust={bundle.usesTrust}
            locale="en"
            t={t}
          />
        )}
        <PageNeighbours navigation={navigation} t={t} />
      </article>
    </ReadingLayout>
  );
}
