import type { Metadata } from "next";
import { pageByRoute } from "@okfmono/okf-index/read";
import { FavoritesPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { pageAddress } from "../../lib/addresses";
import { ensureInstance } from "../../lib/instance";
import { bundleOf, loadLibrary } from "../../lib/load";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.ratings.favorites);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The own favorites across the bundles of the library; for a user and the admin. */
export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  return (
    <FavoritesPage
      searchParams={searchParams}
      place={(r) => {
        const bundle = bundleOf(loaded, r.bundle);
        const page = bundle ? pageByRoute(bundle.slug, r.route) : null;
        return {
          href: page ? pageAddress(r.bundle, page.route) : null,
          context: bundle?.title ?? r.bundle,
        };
      }}
      locale={locale}
      t={t}
    />
  );
}
