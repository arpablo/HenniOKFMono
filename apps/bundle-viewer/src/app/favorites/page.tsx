import { readingLists } from "../../lib/reading-list";
import { manageReading } from "../reading-actions";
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
    >
      <Personal loaded={loaded} t={t} />
    </FavoritesPage>
  );
}

async function Personal({
  loaded,
  t,
}: {
  loaded: Awaited<ReturnType<typeof loadLibrary>>;
  t: Awaited<ReturnType<typeof getTexts>>["t"];
}) {
  const lists = await readingLists(loaded);
  if (!lists) return null;
  const l = t.personal;
  function entries(rows: NonNullable<typeof lists>["saved"], saved: boolean) {
    if (!rows.length) return <p className="okf-muted">{saved ? l.empty : l.none}</p>;
    return (
      <ul className="okf-favorites__list">
        {rows.map((row) => (
          <li key={row.id} className="okf-favorites__item">
            <div className="min-w-0 break-words">
              {row.href ? (
                <a href={row.href} className="okf-link">
                  {row.title}
                </a>
              ) : (
                row.title
              )}
              <span className="okf-muted"> · {row.context}</span>
              {!row.href && <p className="okf-muted">{t.ratings.gone}</p>}
            </div>
            {saved && (
              <form action={manageReading.bind(null, "remove", row.id)}>
                <button className="okf-link" aria-label={l.remove + " · " + row.title}>
                  {l.remove}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <>
      <section aria-labelledby="bookmarks">
        <h2 className="my-2 text-xl font-medium" id="bookmarks">
          {l.saved}
        </h2>
        {entries(lists.saved, true)}
      </section>
      <section aria-labelledby="history">
        <h2 className="my-2 text-xl font-medium" id="history">
          {l.history}
        </h2>
        <p className="okf-muted">{l.hint}</p>
        <div className="my-3 flex flex-wrap items-center gap-3">
          <form action={manageReading.bind(null, lists.enabled ? "pause" : "enable", null)}>
            <button className="okf-button">{lists.enabled ? l.pause : l.enable}</button>
          </form>
          {lists.recent.length > 0 && (
            <details>
              <summary className="okf-link cursor-pointer">{l.clear}</summary>
              <form action={manageReading.bind(null, "clear", null)}>
                <button className="okf-button okf-button--danger">{l.confirm}</button>
              </form>
            </details>
          )}
        </div>
        {(lists.enabled || lists.recent.length > 0) && entries(lists.recent, false)}
      </section>
      <h2 className="text-xl font-medium">{l.rated}</h2>
    </>
  );
}
