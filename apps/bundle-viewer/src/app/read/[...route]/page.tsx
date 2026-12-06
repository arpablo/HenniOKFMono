import type { Metadata } from "next";
import { decodeSegments } from "@okfmono/okf/addresses";
import { pageByRoute } from "@okfmono/okf-index/read";
import { Comments } from "../../../components/comments";
import { NotConfiguredNotice, UnreadableNotice } from "../../../components/notices";
import { ReadingPage } from "../../../components/reading-page";
import { getTexts } from "../../../i18n/server";
import { loadBundle } from "../../../lib/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ route: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** The address is looked up in the index; it never becomes a file path. */
async function find(params: Props["params"]) {
  const loaded = await loadBundle();
  if (loaded.state !== "ready") return { loaded, page: null };
  const route = decodeSegments((await params).route);
  return { loaded, page: pageByRoute(loaded.bundle.slug, route) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await find(params);
  return page ? { title: page.title, description: page.description ?? undefined } : {};
}

export default async function Page({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const { loaded, page } = await find(params);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const comments = page && (
    <Comments
      bundle={loaded.bundle.slug}
      route={page.route}
      searchParams={searchParams}
      locale={locale}
      t={t}
    />
  );
  return (
    <ReadingPage bundle={loaded.bundle} page={page} comments={comments} locale={locale} t={t} />
  );
}
