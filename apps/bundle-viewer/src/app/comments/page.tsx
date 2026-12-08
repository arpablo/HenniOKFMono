import type { Metadata } from "next";
import { pageByRoute } from "@okfmono/okf-index/read";
import { CommentsPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { pageAddress } from "../../lib/addresses";
import { ensureInstance } from "../../lib/instance";
import { bundleOf, loadLibrary } from "../../lib/load";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.commentList.title);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** Every comment an account may see, across the bundles of the library. */
export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  return (
    <CommentsPage
      searchParams={searchParams}
      place={(c) => {
        const bundle = bundleOf(loaded, c.bundle);
        const page = bundle ? pageByRoute(bundle.slug, c.route) : null;
        return {
          href: page ? pageAddress(c.bundle, page.route) : null,
          context: bundle?.title ?? c.bundle,
        };
      }}
      bundleTitle={(slug) => bundleOf(loaded, slug)?.title ?? slug}
      locale={locale}
      t={t}
    />
  );
}
