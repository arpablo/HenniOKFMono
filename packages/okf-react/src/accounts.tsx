"use client";

import { useActionState, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Account } from "@okfmono/okf-accounts/users";
import {
  API_KEY_ROLE,
  DEFAULT_ROLE,
  LIMITS,
  ROLES,
  type SignedIn,
} from "@okfmono/okf-accounts/roles";
import { authClient } from "./auth-client";
import { INTL_LOCALE, type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";

/**
 * Signing in, the first admin, the own account and the user management, in
 * the browser. Signing in, the password and the passkeys go to the library
 * of the accounts through `authClient`; the first admin and the user
 * management are server actions the application passes in, in the shape of
 * `useActionState`, which answer with a message already in the language of
 * the page.
 */

type T = { t: Pick<OkfLabels, "accounts"> };

/** What a server action of the user management answers. */
export type AccountState = { ok?: string; error?: string; key?: string } | null;
export type AccountAction = (state: AccountState, data: FormData) => Promise<AccountState>;

/** After an error, name and username come back so that they stay in the form. */
export type FirstAdminState = {
  ok?: true;
  error?: string;
  name?: string;
  username?: string;
} | null;
export type FirstAdminAction = (
  state: FirstAdminState,
  data: FormData,
) => Promise<FirstAdminState>;

/** Whether this browser can use passkeys at this address. On the server: no. */
function usePasskey(origin: string): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => "PublicKeyCredential" in window && window.location.origin === origin,
    () => false,
  );
}

/**
 * Whether signing in must fail here: the main address is https, but the page
 * was loaded over http (and not localhost). The browser then does not accept
 * the session cookie.
 */
function useInsecure(secure: boolean): boolean {
  return useSyncExternalStore(
    () => () => {},
    () =>
      secure &&
      window.location.protocol === "http:" &&
      !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname),
    () => false,
  );
}

function Alert({ text }: { text: string | null | undefined }) {
  if (!text) return null;
  return (
    <p className="okf-notice" data-kind="error" role="alert">
      {text}
    </p>
  );
}

function Done({ text }: { text: string | null | undefined }) {
  if (!text) return null;
  return (
    <p className="okf-notice" data-kind="done" role="status">
      {text}
    </p>
  );
}

/** Signing in with username and password, or with a passkey at the main address. */
export function SignInForm({
  next,
  origin,
  secure,
  t,
}: {
  /** Where to go after signing in: an address of this application. */
  next: string;
  /** The main origin of the application; only there do passkeys work. */
  origin: string;
  secure: boolean;
} & T) {
  const S = t.accounts.signIn;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passkey = usePasskey(origin);
  const insecure = useInsecure(secure);

  // Reload completely after signing in: the server pages see the cookie only then.
  const done = () => window.location.assign(next);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await authClient.signIn.username({
      username: username.trim().toLowerCase(),
      password,
    });
    setBusy(false);
    if (error) {
      setError(
        error.status === 429 ? S.tooMany : error.code === "BANNED_USER" ? S.banned : S.wrong,
      );
    } else done();
  }

  async function withPasskey() {
    setError(null);
    const result = await authClient.signIn.passkey();
    if (result?.error) setError(t.accounts.errors.failed);
    else done();
  }

  return (
    <form onSubmit={signIn} className="okf-form" aria-label={S.title}>
      <label className="okf-field">
        <span className="okf-field__label">{S.username}</span>
        <input
          type="text"
          name="username"
          autoComplete="username webauthn"
          autoCapitalize="none"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{S.password}</span>
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="okf-input"
        />
      </label>
      <Alert text={error} />
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {S.submit}
        </button>
        {passkey && (
          <button type="button" onClick={() => void withPasskey()} className="okf-button">
            {S.withPasskey}
          </button>
        )}
      </div>
      {insecure && (
        <p role="alert" className="okf-notice" data-kind="error">
          {S.insecure}{" "}
          <a href={`${origin}/sign-in`} className="okf-link">
            {origin}
          </a>
        </p>
      )}
      {!passkey && (
        <p className="okf-field__hint">{format(S.passkeyOnly, { address: origin })}</p>
      )}
    </form>
  );
}

/** The form for the first admin; it requires the setup token. */
export function FirstAdminForm({
  action,
  signInHref,
  t,
}: { action: FirstAdminAction; signInHref: string } & T) {
  const F = t.accounts.firstAdmin;
  const [state, submit, busy] = useActionState<FirstAdminState, FormData>(action, null);
  if (state?.ok) {
    return (
      <p role="status" className="okf-notice" data-kind="done">
        {F.created}{" "}
        <a href={signInHref} className="okf-link">
          {t.accounts.signIn.submit}
        </a>
      </p>
    );
  }
  return (
    <form action={submit} className="okf-form" aria-label={F.title}>
      <label className="okf-field">
        <span className="okf-field__label">{F.token}</span>
        <input type="password" name="token" autoComplete="off" required className="okf-input" />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{F.name}</span>
        <input
          type="text"
          name="name"
          required
          maxLength={LIMITS.name}
          defaultValue={state?.name}
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{t.accounts.signIn.username}</span>
        <input
          type="text"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          required
          defaultValue={state?.username}
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{t.accounts.signIn.password}</span>
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          className="okf-input"
        />
        <span className="okf-field__hint">
          {format(t.accounts.account.passwordHint, { n: LIMITS.password })}
        </span>
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{t.accounts.account.repeatPassword}</span>
        <input
          type="password"
          name="passwordRepeat"
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          className="okf-input"
        />
      </label>
      <Alert text={state?.error} />
      <div>
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {F.create}
        </button>
      </div>
    </form>
  );
}

/** Signs out and reloads at `to`, so that the server pages see it. */
export function SignOutButton({
  to = "/",
  className = "okf-button",
  t,
}: { to?: string; className?: string } & T) {
  async function signOut() {
    await authClient.signOut();
    window.location.assign(to);
  }
  return (
    <button type="button" onClick={() => void signOut()} className={className}>
      {t.accounts.account.signOut}
    </button>
  );
}

/** The account in the header: a link to sign in, or the name with links and signing out. */
export function AccountMenu({
  who,
  signInHref,
  accountHref,
  usersHref,
  stylesHref,
  statusHref,
  adminLinks = [],
  favorites,
  t,
}: {
  who: Pick<SignedIn, "name" | "role"> | null;
  signInHref: string;
  accountHref: string;
  usersHref: string;
  /** The choice of the style variant, for the admin; omitted, no entry. */
  stylesHref?: string;
  /** The status page of the instance, for the admin; omitted, no entry. */
  statusHref?: string;
  /** Further pages of the admin that the application brings, such as its settings. */
  adminLinks?: ReadonlyArray<{ href: string; label: string }>;
  /** The own favorites, for a user and the admin; omitted, no entry. */
  favorites?: { href: string; label: string };
} & T) {
  const A = t.accounts;
  if (!who) {
    return (
      <a href={signInHref} className="okf-account-menu__link">
        {A.signIn.submit}
      </a>
    );
  }
  return (
    <details className="okf-account-menu">
      <summary
        className="okf-account-menu__summary"
        aria-label={format(A.signedInAs, { name: who.name })}
      >
        {who.name}
      </summary>
      <div className="okf-account-menu__panel">
        <a href={accountHref} className="okf-account-menu__link">
          {A.account.title}
        </a>
        {favorites && (who.role === "user" || who.role === "admin") && (
          <a href={favorites.href} className="okf-account-menu__link">
            {favorites.label}
          </a>
        )}
        {who.role === "admin" && (
          <a href={usersHref} className="okf-account-menu__link">
            {A.users.title}
          </a>
        )}
        {who.role === "admin" && stylesHref && (
          <a href={stylesHref} className="okf-account-menu__link">
            {A.layout}
          </a>
        )}
        {who.role === "admin" && statusHref && (
          <a href={statusHref} className="okf-account-menu__link">
            {A.status}
          </a>
        )}
        {who.role === "admin" &&
          adminLinks.map((l) => (
            <a key={l.href} href={l.href} className="okf-account-menu__link">
              {l.label}
            </a>
          ))}
        <SignOutButton className="okf-account-menu__link" t={t} />
      </div>
    </details>
  );
}

type Passkey = { id: string; name?: string | null; createdAt: string | Date };

function Password({ t }: T) {
  const A = t.accounts.account;
  const [current, setCurrent] = useState("");
  const [fresh, setFresh] = useState("");
  const [repeat, setRepeat] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function change(e: React.FormEvent) {
    e.preventDefault();
    if (fresh !== repeat) {
      setMessage({ ok: false, text: t.accounts.errors.passwordMismatch });
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await authClient.changePassword({
      currentPassword: current,
      newPassword: fresh,
      revokeOtherSessions: true,
    });
    setBusy(false);
    if (error) {
      setMessage({
        ok: false,
        text:
          error.code === "INVALID_PASSWORD"
            ? t.accounts.errors.currentPasswordWrong
            : t.accounts.errors.failed,
      });
      return;
    }
    setCurrent("");
    setFresh("");
    setRepeat("");
    setMessage({ ok: true, text: A.passwordChanged });
  }

  return (
    <form onSubmit={change} className="okf-form" aria-label={A.changePassword}>
      <label className="okf-field">
        <span className="okf-field__label">{A.currentPassword}</span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{A.newPassword}</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          value={fresh}
          onChange={(e) => setFresh(e.target.value)}
          className="okf-input"
        />
        <span className="okf-field__hint">
          {format(A.passwordHint, { n: LIMITS.password })}
        </span>
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{A.repeatPassword}</span>
        <input
          type="password"
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
          className="okf-input"
        />
      </label>
      {message && (message.ok ? <Done text={message.text} /> : <Alert text={message.text} />)}
      <div>
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {A.changePassword}
        </button>
      </div>
    </form>
  );
}

function Passkeys({ origin, locale, t }: { origin: string; locale: Locale } & T) {
  const A = t.accounts.account;
  const possible = usePasskey(origin);
  const [list, setList] = useState<Passkey[] | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await authClient.passkey.listUserPasskeys();
    setList((data as Passkey[] | null) ?? []);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => void load());
    return () => cancelAnimationFrame(frame);
  }, [load]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = await authClient.passkey.addPasskey({ name: name.trim() || undefined });
    if (result?.error) setError(t.accounts.errors.failed);
    else setName("");
    await load();
  }

  async function remove(id: string) {
    await authClient.passkey.deletePasskey({ id });
    await load();
  }

  return (
    <div className="okf-stack">
      <p className="okf-muted">{A.passkeysText}</p>
      {list !== null && list.length === 0 && <p>{A.noPasskeys}</p>}
      {list !== null && list.length > 0 && (
        <ul className="okf-token-list">
          {list.map((p) => (
            <li key={p.id} className="okf-token-list__item">
              <span className="okf-token-list__name">{p.name || A.passkeyFallback}</span>
              <span className="okf-muted">
                {new Date(p.createdAt).toLocaleDateString(INTL_LOCALE[locale])}
              </span>
              <button
                type="button"
                aria-label={`${A.removePasskey}: ${p.name || A.passkeyFallback}`}
                onClick={() => void remove(p.id)}
                className="okf-button okf-button--danger"
              >
                {A.removePasskey}
              </button>
            </li>
          ))}
        </ul>
      )}
      {possible ? (
        <form onSubmit={add} className="okf-inline-form" aria-label={A.addPasskey}>
          <label className="okf-field">
            <span className="okf-field__label">{A.passkeyName}</span>
            <input
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="okf-input"
            />
          </label>
          <button type="submit" className="okf-button">
            {A.addPasskey}
          </button>
        </form>
      ) : (
        <p className="okf-field__hint">
          {A.passkeysNotHere} {format(t.accounts.signIn.passkeyOnly, { address: origin })}
        </p>
      )}
      <Alert text={error} />
    </div>
  );
}

/** The own account: change the password, manage passkeys, sign out. */
export function AccountManager({
  origin,
  signOutTo = "/",
  locale,
  t,
}: { origin: string; signOutTo?: string; locale: Locale } & T) {
  const A = t.accounts.account;
  return (
    <div className="okf-stack">
      <section aria-labelledby="okf-account-password">
        <h2 id="okf-account-password" className="okf-subtitle">
          {A.changePassword}
        </h2>
        <Password t={t} />
      </section>
      <section aria-labelledby="okf-account-passkeys">
        <h2 id="okf-account-passkeys" className="okf-subtitle">
          {A.passkeys}
        </h2>
        <Passkeys origin={origin} locale={locale} t={t} />
      </section>
      <div>
        <SignOutButton to={signOutTo} t={t} />
      </div>
    </div>
  );
}

/** The server actions of the user management. */
export type UserActions = {
  create: AccountAction;
  setRole: AccountAction;
  setPassword: AccountAction;
  ban: AccountAction;
  remove: AccountAction;
  createApiKey: AccountAction;
  revokeApiKey: AccountAction;
};

function Message({ state }: { state: AccountState }) {
  if (!state) return null;
  return (
    <>
      <Alert text={state.error} />
      <Done text={state.ok} />
      {state.key && <code className="okf-token">{state.key}</code>}
    </>
  );
}

function NewAccount({ action, t }: { action: AccountAction } & T) {
  const U = t.accounts.users;
  const [state, submit, busy] = useActionState<AccountState, FormData>(action, null);
  return (
    <form action={submit} className="okf-form okf-form--grid" aria-label={U.newAccount}>
      <label className="okf-field">
        <span className="okf-field__label">{U.name}</span>
        <input type="text" name="name" required maxLength={LIMITS.name} className="okf-input" />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{U.username}</span>
        <input
          type="text"
          name="username"
          required
          autoCapitalize="none"
          autoComplete="off"
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{U.initialPassword}</span>
        <input
          type="password"
          name="password"
          required
          minLength={LIMITS.password}
          autoComplete="new-password"
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{U.repeatPassword}</span>
        <input
          type="password"
          name="passwordRepeat"
          required
          minLength={LIMITS.password}
          autoComplete="new-password"
          className="okf-input"
        />
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{U.role}</span>
        <select name="role" defaultValue={DEFAULT_ROLE} className="okf-input">
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {t.accounts.roles[r].name} – {t.accounts.roles[r].text}
            </option>
          ))}
        </select>
      </label>
      <div className="okf-form__wide">
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {U.create}
        </button>
      </div>
      <div className="okf-form__wide">
        <Message state={state} />
      </div>
    </form>
  );
}

function AccountCard({
  account,
  self,
  actions,
  t,
}: { account: Account; self: boolean; actions: UserActions } & T) {
  const U = t.accounts.users;
  const [role, submitRole] = useActionState<AccountState, FormData>(actions.setRole, null);
  const [password, submitPassword] = useActionState<AccountState, FormData>(
    actions.setPassword,
    null,
  );
  const [ban, submitBan] = useActionState<AccountState, FormData>(actions.ban, null);
  const [removal, submitRemoval] = useActionState<AccountState, FormData>(actions.remove, null);
  const [key, submitKey] = useActionState<AccountState, FormData>(actions.createApiKey, null);
  const [revocation, submitRevocation] = useActionState<AccountState, FormData>(
    actions.revokeApiKey,
    null,
  );
  const id = <input type="hidden" name="id" value={account.id} />;
  return (
    <li className="okf-account-card" data-user={account.username}>
      <p className="okf-account-card__head">
        <span className="okf-account-card__name">{account.name}</span>
        <span className="okf-muted">{account.username}</span>
        <strong>{account.role ? t.accounts.roles[account.role].name : "–"}</strong>
        {account.banned && <strong className="okf-state">{U.isBanned}</strong>}
        {self && <span className="okf-muted">({U.you})</span>}
      </p>
      <div className="okf-row-actions">
        <form action={submitRole} className="okf-inline-form">
          {id}
          <select
            name="role"
            defaultValue={account.role ?? DEFAULT_ROLE}
            aria-label={`${U.role}: ${account.name}`}
            className="okf-input"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {t.accounts.roles[r].name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            aria-label={`${U.setRole}: ${account.name}`}
            className="okf-button"
          >
            {U.setRole}
          </button>
        </form>
        <form action={submitPassword} className="okf-inline-form">
          {id}
          <input
            type="password"
            name="password"
            required
            minLength={LIMITS.password}
            autoComplete="new-password"
            aria-label={`${U.newPassword}: ${account.name}`}
            placeholder={U.newPassword}
            className="okf-input"
          />
          <input
            type="password"
            name="passwordRepeat"
            required
            minLength={LIMITS.password}
            autoComplete="new-password"
            aria-label={`${U.repeatPassword}: ${account.name}`}
            placeholder={U.repeatPassword}
            className="okf-input"
          />
          <button
            type="submit"
            aria-label={`${U.setPassword}: ${account.name}`}
            className="okf-button"
          >
            {U.setPassword}
          </button>
        </form>
        {!self && (
          <>
            <form action={submitBan}>
              {id}
              <input type="hidden" name="banned" value={account.banned ? "1" : "0"} />
              <button
                type="submit"
                aria-label={`${account.banned ? U.unban : U.ban}: ${account.name}`}
                className="okf-button"
              >
                {account.banned ? U.unban : U.ban}
              </button>
            </form>
            <form action={submitRemoval}>
              {id}
              <button
                type="submit"
                aria-label={`${U.delete}: ${account.name}`}
                className="okf-button okf-button--danger"
              >
                {U.delete}
              </button>
            </form>
          </>
        )}
      </div>
      <Message state={role} />
      <Message state={password} />
      <Message state={ban} />
      <Message state={removal} />

      {account.role === API_KEY_ROLE && (
        <div className="okf-account-card__keys">
          <p className="okf-field__label">{U.apiKeys}</p>
          {account.apiKeys.length === 0 ? (
            <p className="okf-muted">{U.noApiKeys}</p>
          ) : (
            <ul className="okf-token-list">
              {account.apiKeys.map((k) => (
                <li key={k.id} className="okf-token-list__item">
                  <span className="okf-token-list__name">{k.name}</span>
                  <code className="okf-muted">{k.start}…</code>
                  <form action={submitRevocation}>
                    <input type="hidden" name="id" value={k.id} />
                    <button
                      type="submit"
                      aria-label={`${U.revokeApiKey}: ${k.name}`}
                      className="okf-button okf-button--danger"
                    >
                      {U.revokeApiKey}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <form action={submitKey} className="okf-inline-form">
            {id}
            <input
              type="text"
              name="name"
              maxLength={60}
              aria-label={U.apiKeyName}
              placeholder={U.apiKeyName}
              className="okf-input"
            />
            <button
              type="submit"
              aria-label={`${U.newApiKey}: ${account.name}`}
              className="okf-button"
            >
              {U.newApiKey}
            </button>
          </form>
          <Message state={key} />
          <Message state={revocation} />
        </div>
      )}
    </li>
  );
}

/**
 * The admin's user management. Every form calls a server action; the list
 * comes from the server and is read again after every action.
 */
export function UserManager({
  accounts,
  self,
  actions,
  t,
}: { accounts: Account[]; self: string; actions: UserActions } & T) {
  return (
    <div className="okf-stack">
      <section aria-labelledby="okf-users-new">
        <h2 id="okf-users-new" className="okf-subtitle">
          {t.accounts.users.newAccount}
        </h2>
        <NewAccount action={actions.create} t={t} />
      </section>
      <ul className="okf-account-list">
        {accounts.map((a) => (
          <AccountCard key={a.id} account={a} self={a.id === self} actions={actions} t={t} />
        ))}
      </ul>
    </div>
  );
}
