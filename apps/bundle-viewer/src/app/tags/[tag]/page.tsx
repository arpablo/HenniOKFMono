import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { normalizeTag, pagesWithTag } from "@okfmono/okf-index/tags";
import { format } from "@okfmono/okf-react/i18n";
import { TaggedPages } from "@okfmono/okf-react/tags";
import { NotConfiguredNotice, UnreadableNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { loadBundle } from "../../../lib/load";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ tag: string }> };

const tagOf = async (params: Props["params"]) =>
  normalizeTag(decodeURIComponent((await params).tag));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: format(t.tags.withTag, { tag: await tagOf(params) }) };
}

/** The pages of the bundle with a tag, by title; an unknown tag is 404. */
export default async function TagPage({ params }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const tag = await tagOf(params);
  const pages = pagesWithTag(tag, { bundle: loaded.bundle.slug }, locale) ?? [];
  if (pages.length === 0) notFound();
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm">
        <Link href="/tags" className="text-okf-accent hover:underline">
          {t.tags.all}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-medium">{format(t.tags.withTag, { tag })}</h1>
      <TaggedPages pages={pages} tag={tag} t={t} />
    </section>
  );
}
