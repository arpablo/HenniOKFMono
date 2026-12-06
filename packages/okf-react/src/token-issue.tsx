"use client";

import { useActionState } from "react";
import type { OkfLabels } from "./labels-en";

/**
 * The form that issues an access token, and the token it got, shown once.
 * The action is a server action in the shape of `useActionState`: it
 * returns the new token, or the code of what went wrong.
 */

export type IssueState = { token?: string; error?: string } | null;
export type IssueAction = (state: IssueState, formData: FormData) => Promise<IssueState>;

export function TokenIssueForm({
  action,
  account,
  t,
}: {
  action: IssueAction;
  account: string;
  t: Pick<OkfLabels, "accounts">;
}) {
  const A = t.accounts;
  const [state, send, pending] = useActionState(action, null);
  const error = state?.error
    ? ((A.errors as Record<string, string>)[state.error] ?? state.error)
    : null;
  return (
    <form action={send} className="okf-form" aria-label={A.issue}>
      <input type="hidden" name="id" value={account} />
      <label className="okf-field">
        <span className="okf-field__label">{A.tokenName}</span>
        <input name="name" required maxLength={60} autoComplete="off" className="okf-input" />
        <span className="okf-field__hint">{A.tokenNameHint}</span>
      </label>
      <button type="submit" className="okf-button okf-button--primary" disabled={pending}>
        {A.issue}
      </button>
      {error && (
        <p className="okf-notice" data-kind="error" role="alert">
          {error}
        </p>
      )}
      {state?.token && (
        <div className="okf-notice" data-kind="done" role="status">
          <p>{A.issued}</p>
          <code className="okf-token" data-token>
            {state.token}
          </code>
        </div>
      )}
    </form>
  );
}
