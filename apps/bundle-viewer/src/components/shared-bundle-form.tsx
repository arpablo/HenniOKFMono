import { levelIn, readVisibility, visibilityKey } from "@okfmono/okf-next/bundle-visibility";
import type { BundleRow } from "@okfmono/okf-index/read";
import { format } from "@okfmono/okf-react/i18n";
import type { SharedBundle } from "../lib/shared-bundle";

/** The texts of the form, as `vocabularySettings` and `rulesSettings` hold them. */
type FormTexts = {
  shared: string;
  none: string;
  gone: string;
  option: string;
  sharedHint: string;
  hidden: string;
  exempt: string;
  exemptHint: string;
  save: string;
};

/**
 * The form of a bundle that counts for the whole library, the vocabulary or the
 * rules: which one it is, and which bundles are left out of it. It names only
 * bundles that hold what is shared, and says when guests do not see the chosen
 * one.
 */
export function SharedBundleForm({
  bundles,
  counts,
  value: { shared, exempt },
  action,
  texts: V,
  nothing,
}: {
  /** The bundles of the library, in the order of the lists. */
  bundles: readonly BundleRow[];
  /** How many definitions or rules a bundle holds, by its slug. */
  counts: ReadonlyMap<string, number>;
  value: SharedBundle;
  action: (data: FormData) => Promise<void>;
  texts: FormTexts;
  /** What stands in place of the hint while no bundle can be chosen. */
  nothing: string;
}) {
  const keyed = bundles.map((b) => ({ ...b, key: visibilityKey(b.directory) }));
  const chosen = keyed.find((b) => b.key === shared) ?? null;
  // The chosen bundle stays in the list when it holds nothing to share any more.
  const choices = keyed.filter((b) => counts.has(b.slug) || b === chosen);
  const hidden = chosen && levelIn(readVisibility(), chosen.directory) !== "everyone";
  return (
    <form
      action={action}
      // A saved choice replaces what stands in the fields.
      key={`${shared}/${[...exempt].join(",")}`}
      className="mt-6 rounded-okf border border-okf-line bg-okf-canvas px-5 py-4"
    >
      <label className="grid gap-1 font-medium text-okf-ink">
        {V.shared}
        <select
          name="shared"
          defaultValue={shared ?? ""}
          className="w-full min-w-0 rounded-okf border border-okf-faint bg-okf-canvas p-3 font-normal"
        >
          <option value="">{V.none}</option>
          {shared !== null && !chosen && <option value={shared}>{V.gone}</option>}
          {choices.map((b) => (
            <option key={b.slug} value={b.key}>
              {format(V.option, { title: b.title, n: counts.get(b.slug) ?? 0 })}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-2 text-sm text-okf-muted">
        {choices.length === 0 ? nothing : V.sharedHint}
      </p>
      {hidden && (
        <p className="mt-2 text-sm text-okf-text" data-shared-hidden>
          {format(V.hidden, { title: chosen.title })}
        </p>
      )}
      <details className="mt-4" open={exempt.size > 0}>
        <summary className="cursor-pointer font-medium text-okf-ink">{V.exempt}</summary>
        <p className="mt-2 text-sm text-okf-muted">{V.exemptHint}</p>
        <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {keyed
            .filter((b) => b !== chosen)
            .map((b) => (
              <li key={b.slug}>
                <label className="flex items-start gap-2 py-1 text-okf-text">
                  <input
                    type="checkbox"
                    name="exempt"
                    value={b.key}
                    defaultChecked={exempt.has(b.key)}
                    className="mt-1"
                  />
                  <span className="min-w-0 wrap-anywhere">{b.title}</span>
                </label>
              </li>
            ))}
        </ul>
      </details>
      <button type="submit" className="okf-button okf-button--primary mt-5">
        {V.save}
      </button>
    </form>
  );
}
