"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { Account } from "@okfmono/okf-accounts/users";
import {
  API_KEY_ROLE,
  CAPTCHA_HEADER,
  type CaptchaWidget,
  DEFAULT_ROLE,
  LIMITS,
  PENDING_MESSAGE,
  ROLES,
  type SignedIn,
} from "@okfmono/okf-accounts/roles";
import { authClient } from "./auth-client";
import { CaptchaField } from "./captcha";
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

/** The header of the captcha's answer for a request of the library, or nothing. */
const captchaHeaders = (token: string | null) =>
  token ? { headers: { [CAPTCHA_HEADER]: token } } : undefined;

/** The codes of the library and of the captcha that a form turns into a text. */
function errorText(
  error: { status?: number; code?: string; message?: string },
  t: Pick<OkfLabels, "accounts">,
): string {
  const E = t.accounts.errors;
  if (error.status === 429) return t.accounts.signIn.tooMany;
  switch (error.code) {
    case "USERNAME_IS_ALREADY_TAKEN":
      return E.usernameTaken;
    case "USERNAME_INVALID":
    case "USERNAME_TOO_SHORT":
    case "USERNAME_TOO_LONG":
    case "INVALID_USERNAME":
      return E.usernameInvalid;
    case "NAME_INVALID":
      return E.nameMissing;
    case "EMAIL_INVALID":
    case "INVALID_EMAIL":
      return E.emailInvalid;
    case "PASSWORD_TOO_SHORT":
      return format(E.passwordTooShort, { n: LIMITS.password });
    case "MISSING_RESPONSE":
    case "VERIFICATION_FAILED":
      return E.captcha;
    default:
      return E.failed;
  }
}

/** Links under a form, such as to sign up or to a forgotten password. */
function FormLinks({ links }: { links: ReadonlyArray<{ href: string; label: string }> }) {
  if (links.length === 0) return null;
  return (
    <p className="okf-form-links">
      {links.map((l) => (
        <a key={l.href} href={l.href} className="okf-link">
          {l.label}
        </a>
      ))}
    </p>
  );
}

/** Signing in with username and password, or with a passkey at the main address. */
export function SignInForm({
  next,
  origin,
  secure,
  signUpHref,
  forgotHref,
  t,
}: {
  /** Where to go after signing in: an address of this application. */
  next: string;
  /** The main origin of the application; only there do passkeys work. */
  origin: string;
  secure: boolean;
  /** The page to sign up; omitted while nobody may. */
  signUpHref?: string;
  /** The page for a forgotten password; omitted without e-mail delivery. */
  forgotHref?: string;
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
        error.status === 429
          ? S.tooMany
          : error.code === "BANNED_USER"
            ? error.message === PENDING_MESSAGE
              ? S.pending
              : S.banned
            : error.code === "EMAIL_NOT_VERIFIED"
              ? S.unverified
              : S.wrong,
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
      <FormLinks
        links={[
          ...(forgotHref ? [{ href: forgotHref, label: S.forgot }] : []),
          ...(signUpHref ? [{ href: signUpHref, label: `${S.noAccount} ${S.signUp}` }] : []),
        ]}
      />
    </form>
  );
}

/** A password and its repetition; the form compares them before it sends. */
function NewPasswordFields({
  label,
  repeatLabel,
  password,
  repeat,
  onPassword,
  onRepeat,
  t,
}: {
  label: string;
  repeatLabel: string;
  password: string;
  repeat: string;
  onPassword: (v: string) => void;
  onRepeat: (v: string) => void;
} & T) {
  return (
    <>
      <label className="okf-field">
        <span className="okf-field__label">{label}</span>
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          value={password}
          onChange={(e) => onPassword(e.target.value)}
          className="okf-input"
        />
        <span className="okf-field__hint">
          {format(t.accounts.account.passwordHint, { n: LIMITS.password })}
        </span>
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{repeatLabel}</span>
        <input
          type="password"
          name="repeat"
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          value={repeat}
          onChange={(e) => onRepeat(e.target.value)}
          className="okf-input"
        />
      </label>
    </>
  );
}

/**
 * Signing up: name, username, e-mail address and password. The library
 * sends a link to confirm the address; with approval the account then waits
 * for an admin. The answer does not tell whether the address is known.
 */
export function SignUpForm({
  captcha,
  signInHref,
  t,
}: {
  /** The captcha in front of the form; null for none. */
  captcha: CaptchaWidget | null;
  signInHref: string;
} & T) {
  const S = t.accounts.signUp;
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== repeat) return setError(t.accounts.errors.passwordMismatch);
    if (captcha && !token) return setError(t.accounts.errors.captcha);
    setBusy(true);
    const { error } = await authClient.signUp.email(
      {
        name: name.trim(),
        username: username.trim().toLowerCase(),
        email: email.trim(),
        password,
        callbackURL: `${signInHref}?notice=verified`,
      },
      captchaHeaders(token),
    );
    setBusy(false);
    if (error) {
      setError(errorText(error, t));
      // A captcha answer counts once; a new attempt needs a new one.
      setRound((n) => n + 1);
      return;
    }
    setSent(true);
  }

  if (sent) return <Done text={S.done} />;
  return (
    <form onSubmit={submit} className="okf-form" aria-label={S.title}>
      <label className="okf-field">
        <span className="okf-field__label">{S.name}</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          required
          maxLength={LIMITS.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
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
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="okf-input"
        />
        <span className="okf-field__hint">{t.accounts.errors.usernameInvalid}</span>
      </label>
      <label className="okf-field">
        <span className="okf-field__label">{S.email}</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={LIMITS.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="okf-input"
        />
      </label>
      <NewPasswordFields
        label={t.accounts.signIn.password}
        repeatLabel={S.repeatPassword}
        password={password}
        repeat={repeat}
        onPassword={setPassword}
        onRepeat={setRepeat}
        t={t}
      />
      {captcha && <CaptchaField widget={captcha} onToken={setToken} resetKey={round} />}
      <Alert text={error} />
      <div>
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {S.submit}
        </button>
      </div>
      <FormLinks
        links={[{ href: signInHref, label: `${S.haveAccount} ${t.accounts.signIn.submit}` }]}
      />
    </form>
  );
}

/**
 * A forgotten password: the e-mail address of the account. The answer is
 * the same whether an account has the address or not.
 */
export function ForgotPasswordForm({
  captcha,
  resetPath,
  signInHref,
  t,
}: {
  captcha: CaptchaWidget | null;
  /** The page that sets the new password; the link in the message leads there. */
  resetPath: string;
  signInHref: string;
} & T) {
  const R = t.accounts.reset;
  const [email, setEmail] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (captcha && !token) return setError(t.accounts.errors.captcha);
    setBusy(true);
    const { error } = await authClient.requestPasswordReset(
      { email: email.trim(), redirectTo: resetPath },
      captchaHeaders(token),
    );
    setBusy(false);
    if (error) {
      setError(errorText(error, t));
      setRound((n) => n + 1);
      return;
    }
    setSent(true);
  }

  if (sent) return <Done text={R.sent} />;
  return (
    <form onSubmit={submit} className="okf-form" aria-label={R.title}>
      <label className="okf-field">
        <span className="okf-field__label">{R.email}</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={LIMITS.email}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="okf-input"
        />
      </label>
      {captcha && <CaptchaField widget={captcha} onToken={setToken} resetKey={round} />}
      <Alert text={error} />
      <div>
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {R.submit}
        </button>
      </div>
      <FormLinks links={[{ href: signInHref, label: t.accounts.signIn.submit }]} />
    </form>
  );
}

/** The new password from the link of the message; afterwards to signing in. */
export function ResetPasswordForm({
  token,
  signInHref,
  t,
}: { token: string; signInHref: string } & T) {
  const R = t.accounts.reset;
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== repeat) return setError(t.accounts.errors.passwordMismatch);
    setBusy(true);
    const { error } = await authClient.resetPassword({ newPassword: password, token });
    setBusy(false);
    if (error) {
      setError(error.code === "INVALID_TOKEN" ? R.invalid : errorText(error, t));
      return;
    }
    window.location.assign(`${signInHref}?notice=reset`);
  }

  return (
    <form onSubmit={submit} className="okf-form" aria-label={R.newTitle}>
      <NewPasswordFields
        label={R.newPassword}
        repeatLabel={R.repeatPassword}
        password={password}
        repeat={repeat}
        onPassword={setPassword}
        onRepeat={setRepeat}
        t={t}
      />
      <Alert text={error} />
      <div>
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {R.save}
        </button>
      </div>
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
  label,
  t,
}: { to?: string; className?: string; label?: string } & T) {
  async function signOut() {
    await authClient.signOut();
    window.location.assign(to);
  }
  return (
    <button type="button" onClick={() => void signOut()} className={className}>
      {label ?? t.accounts.account.signOut}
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
  const [shown, setShown] = useState(false);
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
    setShown(false);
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
          type={shown ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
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
          type={shown ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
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
          type={shown ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
          autoComplete="new-password"
          required
          minLength={LIMITS.password}
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
          className="okf-input"
        />
      </label>
      {message && (message.ok ? <Done text={message.text} /> : <Alert text={message.text} />)}
      <div className="okf-row-actions">
        <button type="submit" disabled={busy} className="okf-button okf-button--primary">
          {A.changePassword}
        </button>
        <PasswordToggle shown={shown} onToggle={() => setShown(!shown)} t={t} />
      </div>
    </form>
  );
}

/**
 * The message for a passkey that was not added. The device or the browser
 * names its reason (such as `NotAllowedError` in Safari), which is shown, so
 * that a failure on one device can be told apart from one of the server.
 * Better Auth adds a passkey only within a day of signing in
 * (`SESSION_NOT_FRESH`); that one asks to sign in anew.
 */
function passkeyError(
  error: { code?: string; message?: string; status?: number; statusText?: string },
  A: OkfLabels["accounts"]["account"],
): string {
  const code = error.code ?? "";
  if (code === "SESSION_NOT_FRESH") return A.passkeyNotFresh;
  if (code === "ERROR_CEREMONY_ABORTED" || code === "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY") {
    return error.message ? `${A.passkeyCancelled} (${error.message})` : A.passkeyCancelled;
  }
  if (code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED") return A.passkeyExists;
  const reason = [error.status, code || error.statusText, error.message]
    .filter((x) => x !== undefined && x !== "")
    .join(" ");
  return format(A.passkeyFailed, { reason: reason || "unknown" });
}

function Passkeys({
  origin,
  signInAgainHref,
  locale,
  t,
}: { origin: string; signInAgainHref?: string; locale: Locale } & T) {
  const A = t.accounts.account;
  const possible = usePasskey(origin);
  const [list, setList] = useState<Passkey[] | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [stale, setStale] = useState(false);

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
    if (result?.error) {
      setError(passkeyError(result.error, A));
      setStale("code" in result.error && result.error.code === "SESSION_NOT_FRESH");
    } else setName("");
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
      {stale && signInAgainHref && (
        <div>
          <SignOutButton
            to={signInAgainHref}
            label={A.signInAgain}
            className="okf-button okf-button--primary"
            t={t}
          />
        </div>
      )}
    </div>
  );
}

/** The own e-mail address: a new one applies once its link is opened. */
function EmailAddress({
  current,
  callbackPath,
  t,
}: { current: string | null; callbackPath: string } & T) {
  const A = t.accounts.account;
  const [fresh, setFresh] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function change(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const newEmail = fresh.trim();
    const { error } = await authClient.changeEmail({ newEmail, callbackURL: callbackPath });
    setBusy(false);
    if (error) {
      setMessage({ ok: false, text: errorText(error, t) });
      return;
    }
    setFresh("");
    setMessage({ ok: true, text: format(A.emailSent, { email: newEmail }) });
  }

  return (
    <form onSubmit={change} className="okf-form" aria-label={A.email}>
      <p className="okf-muted">{A.emailText}</p>
      <p>{current ? <strong>{current}</strong> : A.emailNone}</p>
      <label className="okf-field">
        <span className="okf-field__label">{A.emailNew}</span>
        <input
          type="email"
          autoComplete="email"
          required
          maxLength={LIMITS.email}
          value={fresh}
          onChange={(e) => setFresh(e.target.value)}
          className="okf-input"
        />
      </label>
      {message && (message.ok ? <Done text={message.text} /> : <Alert text={message.text} />)}
      <div>
        <button type="submit" disabled={busy} className="okf-button">
          {A.emailSave}
        </button>
      </div>
    </form>
  );
}

/** The own account: change the password and the e-mail address, manage passkeys, sign out. */
export function AccountManager({
  origin,
  signOutTo = "/",
  signInAgainHref,
  email,
  locale,
  t,
}: {
  origin: string;
  signOutTo?: string;
  /** Where to sign in anew and come back, when adding a passkey needs a recent sign-in. */
  signInAgainHref?: string;
  /**
   * The own e-mail address and the page its link returns to; omitted
   * without e-mail delivery, and the section is missing.
   */
  email?: { current: string | null; callbackPath: string };
  locale: Locale;
} & T) {
  const A = t.accounts.account;
  return (
    <div className="okf-stack">
      <section aria-labelledby="okf-account-password">
        <h2 id="okf-account-password" className="okf-subtitle">
          {A.changePassword}
        </h2>
        <Password t={t} />
      </section>
      {email && (
        <section aria-labelledby="okf-account-email">
          <h2 id="okf-account-email" className="okf-subtitle">
            {A.email}
          </h2>
          <EmailAddress current={email.current} callbackPath={email.callbackPath} t={t} />
        </section>
      )}
      <section aria-labelledby="okf-account-passkeys">
        <h2 id="okf-account-passkeys" className="okf-subtitle">
          {A.passkeys}
        </h2>
        <Passkeys origin={origin} signInAgainHref={signInAgainHref} locale={locale} t={t} />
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
  /** Approves an account that signed itself up and waits. */
  approve: AccountAction;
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

/**
 * Shows and hides what is being typed into the password fields of a form. A
 * stored password can never be shown: only its hash is kept.
 */
function PasswordToggle({
  shown,
  onToggle,
  name,
  t,
}: { shown: boolean; onToggle: () => void; name?: string } & T) {
  const A = t.accounts.account;
  const label = shown ? A.hidePassword : A.showPassword;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={name ? `${label}: ${name}` : undefined}
      className="okf-button"
    >
      {label}
    </button>
  );
}

function NewAccount({
  action,
  created,
  cancel,
  t,
}: {
  action: AccountAction;
  created: (message: string) => void;
  cancel: () => void;
} & T) {
  const U = t.accounts.users;
  const [shown, setShown] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  // The form opens on a click, so the first field is where the admin goes on.
  useEffect(() => first.current?.focus(), []);
  const [state, submit, busy] = useActionState<AccountState, FormData>(async (before, data) => {
    const answer = await action(before, data);
    if (answer?.ok) created(answer.ok);
    return answer;
  }, null);
  return (
    <section aria-labelledby="okf-users-new" className="okf-source-new">
      <h2 id="okf-users-new" className="okf-source-new__title">
        {U.newAccount}
      </h2>
      <form action={submit} className="okf-form okf-form--grid" aria-labelledby="okf-users-new">
        <label className="okf-field">
          <span className="okf-field__label">{U.name}</span>
          <input
            ref={first}
            type="text"
            name="name"
            required
            maxLength={LIMITS.name}
            className="okf-input"
          />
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
          <span className="okf-field__label">{U.email}</span>
          <input
            type="email"
            name="email"
            maxLength={LIMITS.email}
            autoComplete="off"
            className="okf-input"
          />
        </label>
        <label className="okf-field">
          <span className="okf-field__label">{U.initialPassword}</span>
          <input
            type={shown ? "text" : "password"}
            autoCapitalize="none"
            spellCheck={false}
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
            type={shown ? "text" : "password"}
            autoCapitalize="none"
            spellCheck={false}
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
        {state?.error && (
          <div className="okf-form__wide">
            <Message state={state} />
          </div>
        )}
        <div className="okf-form__wide okf-row-actions">
          <button type="submit" disabled={busy} className="okf-button okf-button--primary">
            {U.create}
          </button>
          <button type="button" disabled={busy} onClick={cancel} className="okf-button">
            {U.cancel}
          </button>
          <PasswordToggle shown={shown} onToggle={() => setShown(!shown)} t={t} />
        </div>
      </form>
    </section>
  );
}

/** What the first line says at its end: what keeps the account out, or the keys of an agent. */
function stateOf(account: Account, U: OkfLabels["accounts"]["users"]) {
  if (account.pending) return { text: U.isPending, attention: true };
  if (account.banned) return { text: U.isBanned, attention: true };
  if (account.role === API_KEY_ROLE) {
    return { text: `${U.apiKeys}: ${account.apiKeys.length}`, attention: false };
  }
  return null;
}

function AccountRow({
  account,
  self,
  actions,
  removed,
  t,
}: {
  account: Account;
  self: boolean;
  actions: UserActions;
  removed: (message: string) => void;
} & T) {
  const U = t.accounts.users;
  const [role, submitRole] = useActionState<AccountState, FormData>(actions.setRole, null);
  const [shown, setShown] = useState(false);
  const [password, submitPassword] = useActionState<AccountState, FormData>(
    async (before, data) => {
      const answer = await actions.setPassword(before, data);
      if (answer?.ok) setShown(false);
      return answer;
    },
    null,
  );
  const [ban, submitBan] = useActionState<AccountState, FormData>(actions.ban, null);
  const [approval, submitApproval] = useActionState<AccountState, FormData>(
    actions.approve,
    null,
  );
  const [removal, submitRemoval] = useActionState<AccountState, FormData>(
    async (before, data) => {
      const answer = await actions.remove(before, data);
      // The row leaves with the account, so the list says that it is gone.
      if (answer?.ok) removed(answer.ok);
      return answer;
    },
    null,
  );
  const [key, submitKey] = useActionState<AccountState, FormData>(actions.createApiKey, null);
  const [revocation, submitRevocation] = useActionState<AccountState, FormData>(
    actions.revokeApiKey,
    null,
  );
  const state = stateOf(account, U);
  const id = <input type="hidden" name="id" value={account.id} />;
  return (
    <li data-user={account.username}>
      <details className="okf-source-row">
        <summary className="okf-source-row__head">
          <span className="okf-source-row__line">
            <span className="okf-source-row__name">{account.name}</span>
            <span className="okf-source-row__kind">
              {account.role ? t.accounts.roles[account.role].name : "–"}
              {self && ` (${U.you})`}
            </span>
            {state && (
              <span
                className="okf-source-row__state"
                data-failed={state.attention ? "true" : undefined}
              >
                {state.text}
              </span>
            )}
          </span>
          <span className="okf-source-row__where">
            {account.username}
            {account.email && ` · ${account.email}`}
            {account.email && !account.emailVerified && ` (${U.emailUnverified})`}
          </span>
        </summary>
        <div className="okf-source-row__details">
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
              type={shown ? "text" : "password"}
              autoCapitalize="none"
              spellCheck={false}
              name="password"
              required
              minLength={LIMITS.password}
              autoComplete="new-password"
              aria-label={`${U.newPassword}: ${account.name}`}
              placeholder={U.newPassword}
              className="okf-input"
            />
            <input
              type={shown ? "text" : "password"}
              autoCapitalize="none"
              spellCheck={false}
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
            <PasswordToggle
              shown={shown}
              onToggle={() => setShown(!shown)}
              name={account.name}
              t={t}
            />
          </form>
          {(account.pending || !self) && (
            <div className="okf-row-actions">
              {account.pending && (
                <form action={submitApproval}>
                  {id}
                  <button
                    type="submit"
                    aria-label={`${U.approve}: ${account.name}`}
                    className="okf-button okf-button--primary"
                  >
                    {U.approve}
                  </button>
                </form>
              )}
              {!self && (
                <>
                  {!account.pending && (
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
                  )}
                  <form
                    action={submitRemoval}
                    onSubmit={(e) => {
                      if (!window.confirm(format(U.deleteConfirm, { name: account.name })))
                        e.preventDefault();
                    }}
                  >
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
          )}
          <Message state={role} />
          <Message state={password} />
          <Message state={ban} />
          <Message state={approval} />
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
        </div>
      </details>
    </li>
  );
}

/**
 * The admin's user management: a list with two lines per account, its name
 * with the role, and its username with the e-mail address. A click opens what
 * the admin can change; a button below the list opens the form for a new
 * account. It looks like the list of the sources and shares its classes.
 * Every form calls a server action; the list comes from the server and is
 * read again after every action.
 */
export function UserManager({
  accounts,
  self,
  actions,
  t,
}: { accounts: Account[]; self: string; actions: UserActions } & T) {
  const U = t.accounts.users;
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  // The focus returns to the button that opened the form.
  useEffect(() => {
    if (!open && wasOpen.current) button.current?.focus();
    wasOpen.current = open;
  }, [open]);
  return (
    <div className="okf-stack">
      <ul className="okf-source-rows" aria-label={U.list}>
        {accounts.map((a) => (
          <AccountRow
            key={a.id}
            account={a}
            self={a.id === self}
            actions={actions}
            removed={setMessage}
            t={t}
          />
        ))}
      </ul>
      <Done text={message} />
      {open ? (
        <NewAccount
          action={actions.create}
          created={(text) => {
            setMessage(text);
            setOpen(false);
          }}
          cancel={() => setOpen(false)}
          t={t}
        />
      ) : (
        <div className="okf-row-actions">
          <button
            type="button"
            ref={button}
            onClick={() => {
              setMessage(null);
              setOpen(true);
            }}
            className="okf-button"
          >
            <span aria-hidden>+&nbsp;</span>
            {U.newAccount}
          </button>
        </div>
      )}
    </div>
  );
}
