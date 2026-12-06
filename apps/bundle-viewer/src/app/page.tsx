import { getPage, pageByRoute } from "@okfmono/okf-index/read";
import { Comments } from "../components/comments";
import { NotConfiguredNotice, UnreadableNotice } from "../components/notices";
import { ReadingPage } from "../components/reading-page";
import { getTexts } from "../i18n/server";
import { loadBundle } from "../lib/load";

export const dynamic = "force-dynamic";

/** The start page: the root `index.md`, or the start page of the outline without one. */
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function StartPage({ searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const { bundle } = loaded;
  const page =
    pageByRoute(bundle.slug, "") ??
    (bundle.startPage ? getPage(bundle.slug, bundle.startPage) : null);
  const comments = page && (
    <Comments
      bundle={bundle.slug}
      route={page.route}
      searchParams={searchParams}
      locale={locale}
      t={t}
    />
  );
  return <ReadingPage bundle={bundle} page={page} comments={comments} locale={locale} t={t} />;
}
