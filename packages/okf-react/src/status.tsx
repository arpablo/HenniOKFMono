"use client";

import { type ReactNode, useActionState } from "react";
import type { OkfLabels } from "./labels-en";

/**
 * The parts of a status page: rows of names and values, and the button
 * "Read now" with the message of its result. The page itself belongs to the
 * application; the button takes a server action of it.
 */

export type StatusRow = { name: string; value: ReactNode; hint?: ReactNode };

/** Names and values in a list; a hint in small type below the value. */
export function StatusRows({ rows }: { rows: readonly StatusRow[] }) {
  return (
    <dl className="okf-status-rows">
      {rows.map((r) => (
        <div key={r.name} className="okf-status-rows__row">
          <dt className="okf-status-rows__name">{r.name}</dt>
          <dd className="okf-status-rows__value">
            <span className="okf-status-rows__text">{r.value}</span>
            {r.hint && <span className="okf-status-rows__hint">{r.hint}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export type ReadState = { ok?: string; error?: string } | null;
export type ReadAction = (state: ReadState, form: FormData) => Promise<ReadState>;

/** "Read now": the bundles are read and the index built anew; the result as a status message. */
export function ReadNowButton({
  action,
  t,
}: {
  action: ReadAction;
  t: Pick<OkfLabels, "status">;
}) {
  const [state, submit, busy] = useActionState<ReadState, FormData>(action, null);
  return (
    <form action={submit} className="okf-status-read">
      <button type="submit" disabled={busy} className="okf-button okf-button--primary">
        {t.status.readNow}
      </button>
      <p role="status" className="okf-status-read__message">
        {state?.ok ?? state?.error ?? ""}
      </p>
    </form>
  );
}
