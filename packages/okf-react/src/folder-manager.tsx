"use client";

import { useActionState, useState } from "react";
import { format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * The forms with which the admin keeps the folders of a library: a new
 * folder; per folder its name, its description, its place, its cover image, its layout, its bundles,
 * the bundles that left the library, and deleting it. Every form calls a
 * server action of the application in the shape of `useActionState` and
 * sends the id of the folder in the field `id`; what is shown comes from
 * the server and is read anew after every action.
 */

/** The answer of an action. `detail` is the English reason of a refusal. */
export type FolderState = {
  ok?: string;
  error?: string;
  detail?: string;
  /** Counts the successful actions, so that a form can start empty again. */
  done?: number;
  /** Where to go after the folder is deleted. */
  next?: string;
} | null;

export type FolderAction = (state: FolderState, data: FormData) => Promise<FolderState>;

/** A folder a folder may go into, with its way. */
export type ParentChoice = { id: string; way: string };

export type BundleChoice = { slug: string; title: string; inside: boolean };

type T = { t: OkfLabels };

function Message({ state }: { state: FolderState }) {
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

const Id = ({ id }: { id: string }) => <input type="hidden" name="id" value={id} />;

function ParentSelect({
  choice,
  current,
  t,
}: { choice: ParentChoice[]; current?: string | null } & T) {
  const F = t.folderSettings;
  return (
    <label className="okf-field">
      <span className="okf-field__label">{F.parent}</span>
      <select name="parent" defaultValue={current ?? ""} className="okf-input">
        <option value="">{F.topLevel}</option>
        {choice.map((c) => (
          <option key={c.id} value={c.id}>
            {c.way}
          </option>
        ))}
      </select>
    </label>
  );
}

export function NewFolder({
  choice,
  action,
  t,
}: { choice: ParentChoice[]; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  return (
    <form
      key={state?.done ?? 0}
      action={submit}
      aria-label={F.create}
      className="okf-form okf-form--grid"
    >
      <label className="okf-field">
        <span className="okf-field__label">{F.name}</span>
        <input name="name" required maxLength={60} className="okf-input" />
      </label>
      <ParentSelect choice={choice} t={t} />
      <div className="okf-form__wide">
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {F.createButton}
        </button>
      </div>
      <div className="okf-form__wide">
        <Message state={state} />
      </div>
    </form>
  );
}

/**
 * The title of the library: the name in the header, on the start page and in
 * the tab of the browser. Empty, the application shows its own name.
 */
export function LibraryTitleForm({
  title,
  fallback,
  maxLength,
  action,
  t,
}: { title: string; fallback: string; maxLength: number; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  return (
    <form action={submit} aria-label={F.libraryTitle} className="okf-form">
      <label className="okf-field">
        <span className="okf-field__label">{F.libraryTitle}</span>
        <input
          name="title"
          maxLength={maxLength}
          defaultValue={title}
          placeholder={fallback}
          className="okf-input"
        />
        <span className="okf-field__hint">{F.libraryTitleHint}</span>
      </label>
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button">
          {F.saveTitle}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function NameForm({
  id,
  name,
  action,
  t,
}: { id: string; name: string; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  return (
    <form action={submit} aria-label={F.name} className="okf-form">
      <Id id={id} />
      <label className="okf-field">
        <span className="okf-field__label">{F.name}</span>
        <input name="name" required maxLength={60} defaultValue={name} className="okf-input" />
      </label>
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button">
          {F.rename}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

/** The line below the name of a folder. Empty, its tile names what is inside. */
export function DescriptionForm({
  id,
  description,
  maxLength,
  action,
  t,
}: { id: string; description: string; maxLength: number; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  return (
    <form action={submit} aria-label={F.description} className="okf-form">
      <Id id={id} />
      <label className="okf-field">
        <span className="okf-field__label">{F.description}</span>
        <input
          name="description"
          maxLength={maxLength}
          defaultValue={description}
          aria-describedby="folder-description-hint"
          className="okf-input"
        />
      </label>
      <p id="folder-description-hint" className="okf-field__hint">
        {F.descriptionHint}
      </p>
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button">
          {F.saveDescription}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function MoveForm({
  id,
  parent,
  choice,
  action,
  t,
}: {
  id: string;
  parent: string | null;
  choice: ParentChoice[];
  action: FolderAction;
} & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  return (
    <form action={submit} aria-label={F.move} className="okf-form">
      <Id id={id} />
      <ParentSelect choice={choice} current={parent} t={t} />
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button">
          {F.move}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function ImageForm({
  id,
  image,
  upload,
  remove,
  t,
}: {
  id: string;
  /** The address of the stored image, or null. */
  image: string | null;
  upload: FolderAction;
  remove: FolderAction;
} & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(upload, null);
  const [removed, submitRemove, removing] = useActionState<FolderState, FormData>(remove, null);
  return (
    <div className="okf-stack">
      {image ? (
        // The preview shows the stored image itself.
        <img src={image} alt={F.image} className="okf-folder-cover" />
      ) : (
        <p className="okf-muted">{F.noImage}</p>
      )}
      <form key={state?.done ?? 0} action={submit} aria-label={F.image} className="okf-form">
        <Id id={id} />
        <label className="okf-field">
          <span className="okf-field__label">{F.imageFile}</span>
          <input
            type="file"
            name="image"
            required
            accept="image/jpeg,image/png,image/webp"
            aria-describedby="folder-image-hint"
            className="okf-input"
          />
          <span id="folder-image-hint" className="okf-field__hint">
            {F.imageHelp}
          </span>
        </label>
        <div className="okf-row-actions">
          <button type="submit" disabled={busy} className="okf-button">
            {F.upload}
          </button>
        </div>
        <Message state={state} />
      </form>
      {image && (
        <form action={submitRemove} className="okf-form">
          <Id id={id} />
          <div className="okf-row-actions">
            <button type="submit" disabled={removing} className="okf-button">
              {F.removeImage}
            </button>
          </div>
          <Message state={removed} />
        </form>
      )}
    </div>
  );
}

/**
 * The layout of a folder, for its page and everything in its bundles.
 * Without a choice the folder above decides, then the general layout.
 */
export function LayoutForm({
  id,
  layout,
  layouts,
  inherited,
  action,
  t,
}: {
  id: string;
  /** The identifier the folder names, or null. */
  layout: string | null;
  /** The layouts to choose from. */
  layouts: { id: string; name: string }[];
  /** The name of the layout a folder above gives, or null. */
  inherited: string | null;
  action: FolderAction;
} & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  const gone = layout !== null && !layouts.some((l) => l.id === layout);
  return (
    <form action={submit} aria-label={F.layout} className="okf-form">
      <Id id={id} />
      <label className="okf-field">
        <span className="okf-field__label">{F.layout}</span>
        <select
          key={layout ?? ""}
          name="layout"
          defaultValue={layout ?? ""}
          aria-describedby="folder-layout-hint"
          className="okf-input"
        >
          <option value="">
            {inherited ? format(F.layoutInherited, { name: inherited }) : F.layoutGeneral}
          </option>
          {gone && <option value={layout}>{format(F.layoutGone, { id: layout })}</option>}
          {layouts.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
      <p id="folder-layout-hint" className="okf-field__hint">
        {F.layoutHint}
      </p>
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button">
          {F.saveLayout}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function BundlesForm({
  id,
  bundles,
  action,
  t,
}: { id: string; bundles: BundleChoice[]; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  const [filter, setFilter] = useState("");
  const f = filter.trim().toLowerCase();
  return (
    <form action={submit} aria-label={F.bundles} className="okf-form">
      <Id id={id} />
      <p className="okf-muted">{F.bundlesText}</p>
      <label className="okf-field">
        <span className="okf-field__label">{F.filter}</span>
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="okf-input"
        />
      </label>
      <ul className="okf-choice-list">
        {bundles.map((b) => {
          const visible = !f || b.title.toLowerCase().includes(f) || b.slug.includes(f);
          return (
            // Hidden rows stay in the form, so that their choice goes along.
            <li key={b.slug} hidden={!visible}>
              <label className="okf-choice">
                <input type="checkbox" name="bundle" value={b.slug} defaultChecked={b.inside} />
                <span>
                  {b.title} <span className="okf-muted">{b.slug}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {F.saveBundles}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}

export function Orphaned({
  id,
  slug,
  action,
  t,
}: { id: string; slug: string; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(action, null);
  return (
    <li className="okf-row-actions">
      <span>
        <code>{slug}</code> · {F.orphaned}
      </span>
      <form action={submit} className="okf-inline-form">
        <Id id={id} />
        <input type="hidden" name="slug" value={slug} />
        <button
          type="submit"
          disabled={busy}
          aria-label={`${F.remove} ${slug}`}
          className="okf-button"
        >
          {F.remove}
        </button>
      </form>
      <Message state={state} />
    </li>
  );
}

export function DeleteForm({
  id,
  question,
  action,
  t,
}: { id: string; question: string; action: FolderAction } & T) {
  const F = t.folderSettings;
  const [state, submit, busy] = useActionState<FolderState, FormData>(async (before, data) => {
    const next = await action(before, data);
    // The page of the folder is gone; the list of folders follows.
    if (next?.next) window.location.assign(next.next);
    return next;
  }, null);
  return (
    <form
      action={submit}
      className="okf-form"
      onSubmit={(e) => {
        if (!window.confirm(question)) e.preventDefault();
      }}
    >
      <Id id={id} />
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button">
          {F.delete}
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}
