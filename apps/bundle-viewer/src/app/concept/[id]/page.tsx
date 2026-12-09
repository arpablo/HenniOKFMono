import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { conceptPlaces } from "@okfmono/okf-index/profile";
import { format } from "@okfmono/okf-react/i18n";
import { NotConfiguredNotice } from "../../../components/notices";
import { getTexts } from "../../../i18n/server";
import { pageAddress } from "../../../lib/addresses";
import { conceptChoice } from "../../../lib/concept";
import { loadLibrary } from "../../../lib/load";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.conceptPage.title };
}

/**
 * A concept by its id under the OKF Structured Concept Profile: leads to the
 * page that carries it at the highest revision, in the language of the
 * reader if one does, in `?bundle=<slug>` if it is among them. With several
 * such pages, or with `?all=1`, it lists every page with the id. An id no
 * page of the library carries is 404.
 */
export default async function ConceptPage({ params, searchParams }: Props) {
  const { locale, t } = await getTexts();
  const loaded = await loadLibrary(locale);
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  const id = decodeURIComponent((await params).id);
  const query = await searchParams;
  const shown = new Set(
    loaded.state === "ready" ? loaded.library.bundles.map((b) => b.slug) : [],
  );
  const places = conceptPlaces(id).filter((p) => shown.has(p.bundle));
  if (places.length === 0) notFound();
  const choice = conceptChoice(places, {
    locale,
    bundle: one(query.bundle),
    all: one(query.all) === "1",
  });
  if ("go" in choice) redirect(pageAddress(choice.go.bundle, choice.go.route));
  const c = t.conceptPage;
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-medium">{c.title}</h1>
      <p className="mt-2 break-all text-sm text-okf-muted">{format(c.intro, { id })}</p>
      {choice.tied && <p className="mt-2 text-sm">{c.choose}</p>}
      <ul className="mt-6 space-y-3">
        {choice.list.map((p) => (
          <li key={`${p.bundle}/${p.pageId}`}>
            <Link
              href={pageAddress(p.bundle, p.route)}
              className="text-okf-accent hover:underline"
            >
              {p.title}
            </Link>
            <span className="text-sm text-okf-muted">
              {" "}
              · {p.bundleTitle} · {format(c.revision, { n: p.revision })} · {p.lang ?? c.noLang}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
