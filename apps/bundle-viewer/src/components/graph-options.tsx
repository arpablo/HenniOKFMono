"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";

export type GraphOptionName = "index" | "log" | "orphans";

/**
 * The choice of what the graph of a bundle shows: index files, the log and
 * pages without links. A change takes effect at once: the address changes
 * in place and the server draws the graph anew, without a button. Without
 * JavaScript the form is sent with GET by the button inside `noscript`; a
 * checked box sends "show" before the hidden "hide", and the first counts.
 */
export function GraphOptions({
  action,
  fields,
  options,
  labels,
}: {
  /** The path of the page that shows the graph. */
  action: string;
  /** What its address names besides the choice, such as the bundle. */
  fields: Record<string, string>;
  options: Record<GraphOptionName, boolean>;
  labels: { options: string; apply: string } & Record<GraphOptionName, string>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // The box shows the choice at once, before the new graph arrives.
  const [shown, setShown] = useOptimistic(options);

  const change = (name: GraphOptionName, value: boolean) => {
    const next = { ...shown, [name]: value };
    const params = new URLSearchParams(fields);
    for (const key of ["index", "log", "orphans"] as const) {
      if (!next[key]) params.set(key, "hide");
    }
    startTransition(() => {
      setShown(next);
      router.replace(`${action}?${params}`, { scroll: false });
    });
  };

  return (
    <form
      method="get"
      action={action}
      aria-busy={pending}
      className="flex flex-wrap items-end gap-6 text-sm"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-okf-muted">
          {labels.options}
        </legend>
        {(["index", "log", "orphans"] as const).map((name) => (
          <label key={name} className="flex items-center gap-2 text-okf-ink">
            <input
              type="checkbox"
              name={name}
              value="show"
              checked={shown[name]}
              onChange={(e) => change(name, e.currentTarget.checked)}
              className="accent-okf-accent"
            />
            <input type="hidden" name={name} value="hide" />
            {labels[name]}
          </label>
        ))}
      </fieldset>
      <noscript>
        <button
          type="submit"
          className="rounded-okf border border-okf-line px-3 py-1.5 text-okf-ink hover:border-okf-accent hover:text-okf-accent"
        >
          {labels.apply}
        </button>
      </noscript>
    </form>
  );
}
