import { getPage, pageByRoute } from "@okfmono/okf-index/read";
import { NotConfiguredNotice, UnreadableNotice } from "../components/notices";
import { ReadingPage } from "../components/reading-page";
import { getTexts } from "../i18n/server";
import { loadBundle } from "../lib/load";

export const dynamic = "force-dynamic";

/** The start page: the root `index.md`, or the start page of the outline without one. */
export default async function StartPage() {
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const { bundle } = loaded;
  const page =
    pageByRoute(bundle.slug, "") ??
    (bundle.startPage ? getPage(bundle.slug, bundle.startPage) : null);
  return <ReadingPage bundle={bundle} page={page} locale={locale} t={t} />;
}
