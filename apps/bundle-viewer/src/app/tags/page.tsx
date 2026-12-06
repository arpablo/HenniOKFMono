import type { Metadata } from "next";
import { tagCloud } from "@okfmono/okf-index/tags";
import { TagCloud } from "@okfmono/okf-react/tags";
import { NotConfiguredNotice, UnreadableNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { tagAddress } from "../../lib/addresses";
import { loadBundle } from "../../lib/load";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.tags.title };
}

/** The tag cloud of the bundle: every tag of its pages, the larger the more pages carry it. */
export default async function TagsPage() {
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const tags = tagCloud({ bundle: loaded.bundle.slug }, locale) ?? [];
  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-medium">{t.tags.title}</h1>
      <p className="mt-2 text-okf-muted">{t.tags.intro}</p>
      <div className="mt-8">
        <TagCloud tags={tags} href={tagAddress} t={t} />
      </div>
    </section>
  );
}
