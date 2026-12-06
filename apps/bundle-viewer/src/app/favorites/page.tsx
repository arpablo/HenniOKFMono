import type { Metadata } from "next";
import { pageByRoute } from "@okfmono/okf-index/read";
import { FavoritesPage, accountsMetadata } from "@okfmono/okf-next/pages";
import { getTexts } from "../../i18n/server";
import { pageAddress } from "../../lib/addresses";
import { ensureInstance } from "../../lib/instance";
import { loadBundle } from "../../lib/load";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return accountsMetadata((await getTexts()).t.ratings.favorites);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The own favorites; for a user and the admin. */
export default async function Page({ searchParams }: Props) {
  await ensureInstance();
  const { locale, t } = await getTexts();
  const loaded = await loadBundle();
  const slug = loaded.state === "ready" ? loaded.bundle.slug : null;
  return (
    <FavoritesPage
      searchParams={searchParams}
      place={(r) => {
        const page = r.bundle === slug ? pageByRoute(r.bundle, r.route) : null;
        return { href: page ? pageAddress(page.route) : null };
      }}
      locale={locale}
      t={t}
    />
  );
}
