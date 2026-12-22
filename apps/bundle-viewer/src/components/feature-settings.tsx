import type { Texts } from "../i18n/en";
import { loadLibrary } from "../lib/load";
import { featuredBundle, featureKey } from "../lib/featured";
import { chooseFeatured } from "../app/settings/featured-action";

export async function FeatureSettings({
  t,
  locale,
  query,
}: {
  t: Texts;
  locale: string;
  query: { feature?: string; featureError?: string };
}) {
  const loaded = await loadLibrary(locale);
  if (loaded.state !== "ready") return null;
  const choices = loaded.library.bundles
    .filter((b) => b.state === "ok")
    .sort((a, b) => a.title.localeCompare(b.title, locale));
  if (!choices.length) return null;
  const current = featuredBundle(loaded.library);
  const previous = current ? featureKey(current) : "";
  const candidate = choices.find((b) => b.slug === query.feature);
  const selected = candidate ? featureKey(candidate) : previous;
  const l = t.feature;
  return (
    <section
      id="featured"
      className="flex h-full scroll-mt-32 flex-col rounded-okf border border-okf-line bg-okf-surface p-5"
    >
      <h3 className="text-lg font-medium leading-snug text-okf-ink">{l.settings}</h3>
      <p className="mt-2">{l.hint}</p>
      <p className="mt-2 break-words">
        {l.current} <strong className="block">{current?.title ?? l.none}</strong>
      </p>
      {query.featureError === "1" && (
        <p role="alert" className="mt-2 text-okf-error">
          {l.error}
        </p>
      )}
      <form
        action={chooseFeatured}
        className="mt-4 flex flex-col gap-3 sm:max-lg:flex-row sm:max-lg:items-end lg:mt-auto lg:pt-4"
      >
        <input type="hidden" name="previous" value={previous} />
        <label className="grid min-w-0 gap-1 font-medium sm:max-lg:flex-1">
          {l.selection}
          <select
            name="bundle"
            key={selected}
            defaultValue={selected}
            className="w-full min-w-0 rounded-okf border border-okf-faint bg-okf-canvas p-3"
          >
            <option value="">{l.none}</option>
            {choices.map((b) => (
              <option key={b.slug} value={featureKey(b)}>
                {b.title} · {b.slug}
              </option>
            ))}
          </select>
        </label>
        <button className="okf-button okf-button--primary self-start sm:max-lg:self-auto">
          {l.apply}
        </button>
      </form>
    </section>
  );
}
