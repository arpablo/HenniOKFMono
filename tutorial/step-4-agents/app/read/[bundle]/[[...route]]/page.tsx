import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { decodeSegments } from "@okfmono/okf/addresses";
import { bodyWithoutTitle } from "@okfmono/okf/markdown";
import { pageTrust } from "@okfmono/okf/trust";
import { okfEn as t } from "@okfmono/okf-react/labels-en";
import { OkfMarkdown } from "@okfmono/okf-react/markdown";
import { Breadcrumbs, PageNeighbours } from "@okfmono/okf-react/navigation";
import { ReadingLayout } from "@okfmono/okf-react/reading-layout";
import { Badges, ProvenancePanel, StaleNotice } from "@okfmono/okf-react/trust";
import {
  bundleView,
  conceptFields,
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

  return (
    <ReadingLayout
      sections={tableOfContents(view, treeOf(view.outline), page.pageId)}
      bundleTitle={bundle.title}
      bundleHref={navigation.bundle.href}
      current={navigation.position}
      storageKey="team-wiki:contents"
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
        <Breadcrumbs navigation={navigation} place={[{ title: "Wiki", href: "/" }]} t={t} />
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
          </div>
        )}
        <div className="okf-content prose mt-8 max-w-none">
          <OkfMarkdown
            text={source ? bodyWithoutTitle(source.body, page.title) : ""}
            context={{
              file: page.file,
              files: view.files,
              page: (file, fragment) => pageHref(view, file, fragment),
              media: (file) => mediaView(view, file),
              citations: page.citations,
              sourceLabels: {},
              sanctionedLine: null,
              labels: r,
            }}
          />
        </div>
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
