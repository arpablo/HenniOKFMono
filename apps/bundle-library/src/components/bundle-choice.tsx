import type { BundleRow } from "@okfmono/okf-index/read";
import type { Texts } from "../i18n/en";

/**
 * The choice of a bundle for a page that shows one bundle or all: a form
 * with a list of the bundles and a button, sent with GET to `action`.
 * Further fields of the page stay as hidden fields.
 */
export function BundleChoice({
  bundles,
  active,
  action,
  all = false,
  hidden = {},
  t,
}: {
  bundles: BundleRow[];
  active: string | null;
  action: string;
  /** Whether "All bundles" can be chosen. */
  all?: boolean;
  hidden?: Record<string, string>;
  t: Texts;
}) {
  return (
    <form method="get" action={action} className="flex flex-wrap items-end gap-3 text-sm">
      {Object.entries(hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <label className="flex flex-col gap-1 text-okf-ink">
        <span className="text-xs font-semibold uppercase tracking-wider text-okf-muted">
          {t.choice.bundle}
        </span>
        <select
          name="bundle"
          defaultValue={active ?? ""}
          className="rounded-okf border border-okf-faint bg-okf-canvas px-3 py-1.5 text-okf-ink"
        >
          {all && <option value="">{t.choice.all}</option>}
          {bundles.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.title}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="rounded-okf border border-okf-line px-3 py-1.5 text-okf-ink hover:border-okf-accent hover:text-okf-accent"
      >
        {t.choice.show}
      </button>
    </form>
  );
}
