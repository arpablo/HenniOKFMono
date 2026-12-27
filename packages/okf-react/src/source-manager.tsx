"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { SourceKind, SourceLayout } from "@okfmono/okf-sources/source";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The sources of a library for the admin: a list with two lines per source,
 * its name with what was read from it, and where it lies. A click opens the
 * details: the bundles, the last reading, and for a Git source and a web
 * service the form to change it; every source can be deleted there. Two
 * buttons below the list open the form for a new source of either kind. Every
 * form calls a server action of the application in the shape of
 * `useActionState`; the list comes from the server and is read again after
 * every action. A token is never entered here, only the name of its variable.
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
  /** The names of the bundles that were read; null before the first reading. */
  bundles: string[] | null;
  /** When the source was fetched, as text; null for a directory or before the first time. */
  fetched: string | null;
  /** Why the last reading failed, in English, or null. */
  error: string | null;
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
      <div className="okf-form__full">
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
      <div className="okf-form__full">
        {text("tokenVariable", S.tokenVariable, S.tokenVariableHint, 80)}
      </div>
    </>
  );
}

function NewSource({
  kind,
  save,
  created,
  cancel,
  t,
}: {
  kind: Editable;
  save: SourceAction;
  created: (message: string) => void;
  cancel: () => void;
} & T) {
  const S = t.sourceSettings;
  const prefix = kind === "git" ? "new-source" : "new-service";
  const first = useRef<HTMLInputElement>(null);
  // The form opens on a click, so the first field is where the admin goes on.
  useEffect(() => first.current?.focus(), []);
  const [state, submit, busy] = useActionState<SourceState, FormData>(async (before, data) => {
    const answer = await save(before, data);
    if (answer?.ok) created(answer.ok);
    return answer;
  }, null);
  return (
    <section aria-labelledby={`${prefix}-title`} className="okf-source-new">
      <h2 id={`${prefix}-title`} className="okf-source-new__title">
        {kind === "git" ? S.create : S.createService}
      </h2>
      {kind === "service" && <p className="okf-muted">{S.serviceText}</p>}
      <form
        action={submit}
        className="okf-form okf-form--grid"
        aria-labelledby={`${prefix}-title`}
      >
        <label className="okf-field okf-form__full">
          <span className="okf-field__label">{S.id}</span>
          <input
            ref={first}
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
        {state?.error && (
          <div className="okf-form__full">
            <Message state={state} />
          </div>
        )}
        <div className="okf-form__full okf-row-actions">
          <button type="submit" disabled={busy} className="okf-button okf-button--primary">
            {S.add}
          </button>
          <button type="button" disabled={busy} onClick={cancel} className="okf-button">
            {S.cancel}
          </button>
        </div>
      </form>
    </section>
  );
}

/** What the first line says at its end: a problem, or how many bundles were read. */
function stateOf(s: SourceView, t: OkfLabels): { text: string; failed: boolean } {
  const S = t.sourceSettings;
  if (s.error) return { text: S.failed, failed: true };
  if (s.tokenSet === false) return { text: S.tokenMissing, failed: true };
  if (s.bundles === null) return { text: t.sources.notFetched, failed: false };
  const n = s.bundles.length;
  return { text: n === 1 ? S.bundleCountOne : format(S.bundleCount, { n }), failed: false };
}

function Facts({ source: s, t }: { source: SourceView } & T) {
  const L = t.sources;
  const fetched = s.kind === "git" || s.kind === "service";
  return (
    <dl className="okf-source-state__rows">
      {!fetched && (
        <div>
          <dt>{s.kind === "zip" ? L.file : L.directory}</dt>
          <dd>{s.where}</dd>
        </div>
      )}
      <div>
        <dt>{L.bundles}</dt>
        <dd>{s.bundles?.length ? s.bundles.join(", ") : L.noBundles}</dd>
      </div>
      {fetched && (
        <>
          <div>
            <dt>{L.fetchedAt}</dt>
            <dd>{s.fetched ?? L.notFetched}</dd>
          </div>
          <div>
            <dt>{L.token}</dt>
            <dd>
              {s.tokenSet === null
                ? L.noToken
                : format(s.tokenSet ? L.tokenSet : L.tokenNotSet, {
                    variable: s.tokenVariable,
                  })}
            </dd>
          </div>
        </>
      )}
      {s.error && (
        <div>
          <dt>{L.lastError}</dt>
          {/* The reason stays English, like a finding. */}
          <dd lang="en" className="okf-source-row__error">
            {s.error}
          </dd>
        </div>
      )}
    </dl>
  );
}

function SourceRow({
  source: s,
  save,
  remove,
  removed,
  locked,
  t,
}: {
  source: SourceView;
  save: SourceAction;
  remove: SourceAction;
  removed: (message: string) => void;
  locked: boolean;
} & T) {
  const S = t.sourceSettings;
  const [saved, submitSave, saving] = useActionState<SourceState, FormData>(save, null);
  const [deleted, submitDelete, deleting] = useActionState<SourceState, FormData>(
    async (before, data) => {
      const answer = await remove(before, data);
      // The row leaves with the source, so the list says that it is gone.
      if (answer?.ok) removed(answer.ok);
      return answer;
    },
    null,
  );
  const stored: Values = {
    url: s.where,
    ref: s.ref,
    path: s.path,
    layout: s.layout,
    tokenVariable: s.tokenVariable,
  };
  const state = stateOf(s, t);
  const deleteForm = `source-${s.id}-delete`;
  const deleteButton = (
    <button
      type="submit"
      form={deleteForm}
      disabled={deleting || locked}
      aria-label={format(S.deleteLabel, { id: s.id })}
      className="okf-button okf-button--danger"
    >
      {S.delete}
    </button>
  );
  return (
    <li data-source={s.id}>
      <details className="okf-source-row">
        <summary className="okf-source-row__head">
          <span className="okf-source-row__line">
            <span className="okf-source-row__name">{s.id}</span>
            <span className="okf-source-row__kind">{t.sources.kind[s.kind]}</span>
            <span
              className="okf-source-row__state"
              data-failed={state.failed ? "true" : undefined}
            >
              {state.text}
            </span>
          </span>
          <code className="okf-source-row__where" title={s.where}>
            {s.where}
          </code>
        </summary>
        <div className="okf-source-row__details">
          <Facts source={s} t={t} />
          {s.kind === "git" || s.kind === "service" ? (
            // The key keeps the form at the stored values.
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
              <div className="okf-form__full okf-row-actions">
                <button
                  type="submit"
                  disabled={saving || locked}
                  className="okf-button okf-button--primary"
                >
                  {S.save}
                </button>
                {deleteButton}
              </div>
            </form>
          ) : (
            <>
              <p className="okf-muted">{S.fixed}</p>
              <div className="okf-row-actions">{deleteButton}</div>
            </>
          )}
          <form
            id={deleteForm}
            hidden
            action={submitDelete}
            onSubmit={(e) => {
              if (!window.confirm(format(S.deleteConfirm, { id: s.id }))) e.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={s.id} />
          </form>
          <Message state={saved} />
          <Message state={deleted} />
        </div>
      </details>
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
  const [open, setOpen] = useState<Editable | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const buttons = useRef<Partial<Record<Editable, HTMLButtonElement | null>>>({});
  const lastOpen = useRef<Editable | null>(null);
  // The focus returns to the button that opened the form.
  useEffect(() => {
    if (open === null && lastOpen.current) buttons.current[lastOpen.current]?.focus();
    lastOpen.current = open;
  }, [open]);
  const newButton = (kind: Editable, label: string) => (
    <button
      type="button"
      ref={(element) => {
        buttons.current[kind] = element;
      }}
      disabled={locked}
      onClick={() => {
        setMessage(null);
        setOpen(kind);
      }}
      className="okf-button"
    >
      <span aria-hidden>+&nbsp;</span>
      {label}
    </button>
  );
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
      {sources.length === 0 ? (
        <p className="okf-muted">{S.none}</p>
      ) : (
        <ul className="okf-source-rows" aria-label={S.list}>
          {sources.map((s) => (
            <SourceRow
              key={s.id}
              source={s}
              save={save}
              remove={remove}
              removed={setMessage}
              locked={locked}
              t={t}
            />
          ))}
        </ul>
      )}
      {message && <Message state={{ ok: message }} />}
      {open === null ? (
        <div className="okf-row-actions">
          {newButton("git", S.create)}
          {newButton("service", S.createService)}
        </div>
      ) : (
        <NewSource
          kind={open}
          save={save}
          created={(text) => {
            setMessage(text);
            setOpen(null);
          }}
          cancel={() => setOpen(null)}
          t={t}
        />
      )}
    </div>
  );
}
