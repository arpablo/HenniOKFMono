import { bundleMaps } from "@okfmono/okf-index/maps";
import type { Texts } from "../i18n/en";
import { loadLibrary } from "../lib/load";
import { featureKey, readFeatured } from "../lib/featured";
import { chooseFeatured } from "../app/settings/featured-action";

export async function FeatureSettings({
  t,
  locale,
  query,
  row = false,
}: {
  t: Texts;
  locale: string;
  query: { feature?: string; featureError?: string };
  /** Alone in its row from lg, with the choice beside its button. */
  row?: boolean;
}) {
  const loaded = await loadLibrary(locale);
  if (loaded.state !== "ready") return null;
  const choices = loaded.library.bundles
    .filter((b) => b.state === "ok")
    .sort((a, b) => a.title.localeCompare(b.title, locale));
  if (!choices.length) return null;
  const maps = choices
    .flatMap((bundle) => bundleMaps(bundle.slug).map((map) => ({ bundle, map })))
    .sort((a, b) => a.map.title.localeCompare(b.map.title, locale));
  const current = readFeatured(loaded.library);
  const previous = current ? featureKey(current.bundle, current.map) : "";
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
        {l.current}{" "}
        <strong className="block">{(current?.map ?? current?.bundle)?.title ?? l.none}</strong>
      </p>
      {query.featureError === "1" && (
        <p role="alert" className="mt-2 text-okf-error">
          {l.error}
        </p>
      )}
      <form
        action={chooseFeatured}
        className={`mt-4 flex flex-col gap-3 ${row ? "sm:max-md:flex-row sm:max-md:items-end md:max-lg:mt-auto lg:flex-row lg:items-end" : "sm:max-lg:flex-row sm:max-lg:items-end lg:mt-auto lg:pt-4"}`}
      >
        <input type="hidden" name="previous" value={previous} />
        <label
          className={`grid min-w-0 gap-1 font-medium ${row ? "sm:max-md:flex-1 lg:flex-1" : "sm:max-lg:flex-1"}`}
        >
          {l.selection}
          <select
            name="bundle"
            key={selected}
            defaultValue={selected}
            className="w-full min-w-0 rounded-okf border border-okf-faint bg-okf-canvas p-3"
          >
            <option value="">{l.none}</option>
            <optgroup label={l.bundles}>
              {choices.map((b) => (
                <option key={b.slug} value={featureKey(b)}>
                  {b.title} · {b.slug}
                </option>
              ))}
            </optgroup>
            {maps.length > 0 && (
              <optgroup label={l.maps}>
                {maps.map(({ bundle, map }) => (
                  <option key={featureKey(bundle, map)} value={featureKey(bundle, map)}>
                    {map.title} · {bundle.title}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
        <button
          className={`okf-button okf-button--primary self-start ${row ? "sm:max-md:self-auto lg:self-auto" : "sm:max-lg:self-auto"}`}
        >
          {l.apply}
        </button>
      </form>
    </section>
  );
}
