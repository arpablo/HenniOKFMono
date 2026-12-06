import type { Metadata } from "next";
import { bundleGraph, readGraphRequest } from "@okfmono/okf-index/graph";
import { GraphView } from "@okfmono/okf-react/graph-view";
import { NotConfiguredNotice, UnreadableNotice } from "../../components/notices";
import { getTexts } from "../../i18n/server";
import { loadBundle } from "../../lib/load";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTexts();
  return { title: t.graphPage.title };
}

/** The graph of the bundle, with the choice of index and log files and of pages without links. */
export default async function GraphPage({ searchParams }: Props) {
  const { t } = await getTexts();
  const loaded = await loadBundle();
  if (loaded.state === "not-configured") return <NotConfiguredNotice t={t} />;
  if (loaded.state === "unreadable") return <UnreadableNotice t={t} />;
  const raw = await searchParams;
  // A checked box sends "show" before the hidden "hide"; the first value counts.
  const one = (name: string) => {
    const v = raw[name];
    return (Array.isArray(v) ? v[0] : v) ?? null;
  };
  const request = readGraphRequest({ get: (name) => (name === "page" ? null : one(name)) });
  const options = request && request.page === null ? request : { files: true, orphans: true };
  const data = bundleGraph(loaded.bundle.slug, options);
  const G = t.graphPage;
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-medium">{G.title}</h1>
      <p className="mt-2 text-okf-muted">{G.intro}</p>
      <form
        method="get"
        action="/graph"
        className="mt-6 flex flex-wrap items-end gap-6 text-sm"
      >
        <fieldset className="flex flex-wrap gap-4">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-okf-muted">
            {G.options}
          </legend>
          {(["files", "orphans"] as const).map((name) => (
            <label key={name} className="flex items-center gap-2 text-okf-ink">
              <input
                type="checkbox"
                name={name}
                value="show"
                defaultChecked={options[name]}
                className="accent-okf-accent"
              />
              <input type="hidden" name={name} value="hide" />
              {G[name]}
            </label>
          ))}
        </fieldset>
        <button
          type="submit"
          className="rounded-okf border border-okf-line px-3 py-1.5 text-okf-ink hover:border-okf-accent hover:text-okf-accent"
        >
          {G.apply}
        </button>
      </form>
      <div className="mt-6">{data && <GraphView data={data} t={{ graph: t.graph }} />}</div>
    </section>
  );
}
