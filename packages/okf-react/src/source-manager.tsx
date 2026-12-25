"use client";

import { useActionState } from "react";
import type { SourceKind, SourceLayout } from "@okfmono/okf-sources/source";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The sources of a library for the admin: per source its kind and where it
 * lies; a Git source and a web service with a form to change it, every
 * source with a button to delete it; and a form for a new one of each. Every form calls a server
 * action of the application in the shape of `useActionState`; the list
 * comes from the server and is read again after every action. A token is
 * never entered here, only the name of its variable.
 */

/** The answer of an action. `detail` is the English reason of a refusal; `input` what stood in the form. */
export type SourceState = {
  ok?: string;
  error?: string;
  detail?: string;
  input?: Record<string, string>;
} | null;

export type SourceAction = (state: SourceState, data: FormData) => Promise<SourceState>;

export type SourceView = {
  id: string;
  kind: SourceKind;
  /** The directory, the zip file or the address of the repository or service. */
  where: string;
  ref: string;
  path: string;
  layout: SourceLayout;
  tokenVariable: string;
  /** Whether the token variable is set; null without a variable. Never the value. */
  tokenSet: boolean | null;
};

/** The kinds this page creates and changes; the others are set on the server. */
type Editable = Extract<SourceKind, "git" | "service">;

type T = { t: OkfLabels };
type Values = Partial<Record<"url" | "ref" | "path" | "layout" | "tokenVariable", string>>;

function Message({ state }: { state: SourceState }) {
  if (!state) return null;
  if (state.error) {
    return (
      <p className="okf-notice" data-kind="error" role="alert">
        {state.error}
        {/* The reason stays English, like a finding. */}
        {state.detail && <span lang="en">{` ${state.detail}`}</span>}
      </p>
    );
  }
  return state.ok ? (
    <p className="okf-notice" data-kind="done" role="status">
      {state.ok}
    </p>
  ) : null;
}

function Fields({
  kind,
  values,
  prefix,
  t,
}: { kind: Editable; values?: Values; prefix: string } & T) {
  const S = t.sourceSettings;
  const hint = (name: string) => `${prefix}-${name}-hint`;
  const text = (name: keyof Values, label: string, help: string, max: number) => (
    <label className="okf-field">
      <span className="okf-field__label">{label}</span>
      <input
        type={name === "url" ? "url" : "text"}
        name={name}
        required={name === "url"}
        maxLength={max}
        defaultValue={values?.[name]}
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={hint(name)}
        className="okf-input"
      />
      <span id={hint(name)} className="okf-field__hint">
        {help}
      </span>
    </label>
  );
  return (
    <>
      <input type="hidden" name="kind" value={kind} />
      <div className="okf-form__wide">
        {text("url", kind === "git" ? S.url : S.serviceUrl, S.urlHint, 300)}
      </div>
      {kind === "git" && (
        <>
          {text("ref", S.ref, S.refHint, 200)}
          {text("path", S.path, S.pathHint, 1000)}
          <label className="okf-field">
            <span className="okf-field__label">{S.layout}</span>
            <select
              name="layout"
              defaultValue={values?.layout || "bundle"}
              className="okf-input"
            >
              <option value="bundle">{t.sources.layout.bundle}</option>
              <option value="collection">{t.sources.layout.collection}</option>
            </select>
          </label>
        </>
      )}
      {text("tokenVariable", S.tokenVariable, S.tokenVariableHint, 80)}
    </>
  );
}

function NewSource({
  kind,
  save,
  locked,
  t,
}: { kind: Editable; save: SourceAction; locked: boolean } & T) {
  const S = t.sourceSettings;
  const prefix = kind === "git" ? "new-source" : "new-service";
  const [state, submit, busy] = useActionState<SourceState, FormData>(save, null);
  return (
    <form
      action={submit}
      className="okf-form okf-form--grid"
      aria-label={kind === "git" ? S.create : S.createService}
    >
      <label className="okf-field okf-form__wide">
        <span className="okf-field__label">{S.id}</span>
        <input
          type="text"
          name="id"
          required
          maxLength={40}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          defaultValue={state?.input?.id}
          autoCapitalize="none"
          spellCheck={false}
          aria-describedby={`${prefix}-id-hint`}
          className="okf-input"
        />
        <span id={`${prefix}-id-hint`} className="okf-field__hint">
          {S.idHint}
        </span>
      </label>
      <Fields kind={kind} values={state?.input} prefix={prefix} t={t} />
      <div className="okf-form__wide">
        <button
          type="submit"
          disabled={busy || locked}
          className="okf-button okf-button--primary"
        >
          {S.add}
        </button>
      </div>
      <div className="okf-form__wide">
        <Message state={state} />
      </div>
    </form>
  );
}

function SourceCard({
  source: s,
  save,
  remove,
  locked,
  t,
}: { source: SourceView; save: SourceAction; remove: SourceAction; locked: boolean } & T) {
  const S = t.sourceSettings;
  const [saved, submitSave, saving] = useActionState<SourceState, FormData>(save, null);
  const [deleted, submitDelete, deleting] = useActionState<SourceState, FormData>(remove, null);
  const stored: Values = {
    url: s.where,
    ref: s.ref,
    path: s.path,
    layout: s.layout,
    tokenVariable: s.tokenVariable,
  };
  return (
    <li className="okf-account-card" data-source={s.id}>
      <p className="okf-account-card__head">
        <span className="okf-account-card__name">
          {format(t.sources.heading, { kind: t.sources.kind[s.kind], id: s.id })}
        </span>
      </p>
      {s.kind === "git" || s.kind === "service" ? (
        <>
          <p className="okf-muted">
            {s.tokenSet === null
              ? `${t.sources.token}: ${t.sources.noToken}`
              : `${t.sources.token}: ${format(s.tokenSet ? t.sources.tokenSet : t.sources.tokenNotSet, { variable: s.tokenVariable })}`}
          </p>
          {/* The key keeps the form at the stored values. */}
          <form
            key={Object.values(stored).join("\n")}
            action={submitSave}
            className="okf-form okf-form--grid"
            aria-label={format(S.saveLabel, { id: s.id })}
          >
            <input type="hidden" name="id" value={s.id} />
            <Fields
              kind={s.kind}
              values={saved?.input ?? stored}
              prefix={`source-${s.id}`}
              t={t}
            />
            <div className="okf-form__wide">
              <button type="submit" disabled={saving || locked} className="okf-button">
                {S.save}
              </button>
            </div>
            <div className="okf-form__wide">
              <Message state={saved} />
            </div>
          </form>
        </>
      ) : (
        <>
          <p className="okf-muted">
            {s.kind === "zip" ? t.sources.file : t.sources.directory}:{" "}
            <code className="wrap-anywhere">{s.where}</code>
          </p>
          <p className="okf-muted">{S.fixed}</p>
        </>
      )}
      <form
        action={submitDelete}
        className="okf-inline-form"
        onSubmit={(e) => {
          if (!window.confirm(format(S.deleteConfirm, { id: s.id }))) e.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={s.id} />
        <button
          type="submit"
          disabled={deleting || locked}
          aria-label={format(S.deleteLabel, { id: s.id })}
          className="okf-button"
        >
          {S.delete}
        </button>
      </form>
      <Message state={deleted} />
    </li>
  );
}

export function SourceManager({
  sources,
  fileErrors,
  save,
  remove,
  t,
}: {
  sources: SourceView[];
  fileErrors: string[];
  save: SourceAction;
  remove: SourceAction;
} & T) {
  const S = t.sourceSettings;
  const locked = fileErrors.length > 0;
  return (
    <div className="okf-stack">
      {locked && (
        <div role="alert" className="okf-notice" data-kind="error">
          <p>{S.fileFaulty}</p>
          <ul lang="en">
            {fileErrors.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      )}
      <section aria-labelledby="sources-list" className="okf-stack">
        <h2 id="sources-list" className="okf-subtitle">
          {S.list}
        </h2>
        {sources.length === 0 ? (
          <p className="okf-muted">{S.none}</p>
        ) : (
          <ul className="okf-account-list">
            {sources.map((s) => (
              <SourceCard
                key={s.id}
                source={s}
                save={save}
                remove={remove}
                locked={locked}
                t={t}
              />
            ))}
          </ul>
        )}
      </section>
      <section aria-labelledby="sources-new" className="okf-stack">
        <h2 id="sources-new" className="okf-subtitle">
          {S.create}
        </h2>
        <NewSource kind="git" save={save} locked={locked} t={t} />
      </section>
      <section aria-labelledby="services-new" className="okf-stack">
        <h2 id="services-new" className="okf-subtitle">
          {S.createService}
        </h2>
        <p className="okf-muted">{S.serviceText}</p>
        <NewSource kind="service" save={save} locked={locked} t={t} />
      </section>
    </div>
  );
}
