import type { Account, AccountErrorCode } from "@okfmono/okf-accounts/accounts";
import { ROLES, type Role } from "@okfmono/okf-accounts/roles";
import type { AccessToken } from "@okfmono/okf-accounts/tokens";
import { type Locale, format } from "./i18n";
import type { OkfLabels } from "./labels-en";
import { Instant } from "./time";

/**
 * The parts of signing in and of managing accounts. Every form is a plain
 * HTML form whose `action` the application gives, usually a server action;
 * none needs JavaScript in the browser. What happened comes back as `notice`,
 * a code the application reads from the address after a redirect.
 */

/** A form action: a server action or any function that takes the form's data. */
export type FormAction = (formData: FormData) => void | Promise<void>;

type T = { t: Pick<OkfLabels, "accounts"> };

export type AccountNoticeCode =
  AccountErrorCode | "invalid" | "blocked" | keyof OkfLabels["accounts"]["done"];

/** Whether a code names something that went well. */
export function isDone(code: string, t: Pick<OkfLabels, "accounts">): boolean {
  return code in t.accounts.done;
}

/** The words for a notice code, or null for an unknown one. */
export function noticeText(code: string | null | undefined, t: Pick<OkfLabels, "accounts">) {
  if (!code) return null;
  const all = { ...t.accounts.errors, ...t.accounts.done } as Record<string, string>;
  return all[code] ?? null;
}

/** What happened after a form, as a status line (done) or an alert (error). */
export function AccountNotice({ code, t }: { code: string | null | undefined } & T) {
  const text = noticeText(code, t);
  if (!text) return null;
  const done = isDone(code!, t);
  return (
    <p
      className="okf-notice"
      data-kind={done ? "done" : "error"}
      role={done ? "status" : "alert"}
    >
      {text}
    </p>
  );
}

const field = "okf-field";

/** Signing in with login and password; `next` is where to go after. */
export function SignInForm({
  action,
  notice,
  next,
  t,
}: { action: FormAction; notice?: string | null; next?: string | null } & T) {
  const A = t.accounts;
  return (
    <form action={action} className="okf-form" aria-label={A.signInTitle}>
      <AccountNotice code={notice} t={t} />
      {next && <input type="hidden" name="next" value={next} />}
      <label className={field}>
        <span className="okf-field__label">{A.login}</span>
        <input
          name="login"
          autoComplete="username"
          required
          maxLength={40}
          className="okf-input"
        />
      </label>
      <label className={field}>
        <span className="okf-field__label">{A.password}</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={200}
          className="okf-input"
        />
      </label>
      <button type="submit" className="okf-button okf-button--primary">
        {A.signIn}
      </button>
    </form>
  );
}

/** The account in the header: a link to sign in, or the name with links and signing out. */
export function AccountMenu({
  account,
  signInHref,
  accountHref,
  manageHref,
  signOut,
  t,
}: {
  account: Account | null;
  signInHref: string;
  accountHref: string;
  manageHref: string;
  signOut: FormAction;
} & T) {
  const A = t.accounts;
  if (!account) {
    return (
      <a href={signInHref} className="okf-account-menu__link">
        {A.signIn}
      </a>
    );
  }
  return (
    <details className="okf-account-menu">
      <summary
        className="okf-account-menu__summary"
        aria-label={format(A.signedInAs, { name: account.name })}
      >
        {account.name}
      </summary>
      <div className="okf-account-menu__panel">
        <a href={accountHref} className="okf-account-menu__link">
          {A.own}
        </a>
        {account.role === "admin" && (
          <a href={manageHref} className="okf-account-menu__link">
            {A.manage}
          </a>
        )}
        <form action={signOut}>
          <button type="submit" className="okf-account-menu__link">
            {A.signOut}
          </button>
        </form>
      </div>
    </details>
  );
}

/** The own account: name and password. */
export function OwnAccount({
  account,
  rename,
  changePassword,
  notice,
  t,
}: {
  account: Account;
  rename: FormAction;
  changePassword: FormAction;
  notice?: string | null;
} & T) {
  const A = t.accounts;
  return (
    <div className="okf-stack">
      <AccountNotice code={notice} t={t} />
      <dl className="okf-facts">
        <dt>{A.login}</dt>
        <dd>{account.login}</dd>
        <dt>{A.role}</dt>
        <dd>
          {A.roles[account.role]}{" "}
          <span className="okf-muted">({A.roleHints[account.role]})</span>
        </dd>
      </dl>
      <form action={rename} className="okf-form" aria-label={A.name}>
        <label className={field}>
          <span className="okf-field__label">{A.name}</span>
          <input
            name="name"
            defaultValue={account.name}
            required
            maxLength={80}
            className="okf-input"
          />
        </label>
        <button type="submit" className="okf-button">
          {A.save}
        </button>
      </form>
      <form action={changePassword} className="okf-form" aria-label={A.newPassword}>
        <label className={field}>
          <span className="okf-field__label">{A.newPassword}</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            maxLength={200}
            className="okf-input"
          />
          <span className="okf-field__hint">{A.passwordHint}</span>
        </label>
        <button type="submit" className="okf-button">
          {A.save}
        </button>
      </form>
    </div>
  );
}

function RoleSelect({ name, value, t }: { name: string; value?: Role } & T) {
  return (
    <select name={name} defaultValue={value ?? "user"} className="okf-input">
      {ROLES.map((r) => (
        <option key={r} value={r}>
          {t.accounts.roles[r]} – {t.accounts.roleHints[r]}
        </option>
      ))}
    </select>
  );
}

/** The form that creates an account. */
export function NewAccountForm({ action, t }: { action: FormAction } & T) {
  const A = t.accounts;
  return (
    <form action={action} className="okf-form okf-form--grid" aria-label={A.create}>
      <p className="okf-field__hint okf-form__wide">{A.createIntro}</p>
      <label className={field}>
        <span className="okf-field__label">{A.login}</span>
        <input name="login" required maxLength={40} autoComplete="off" className="okf-input" />
        <span className="okf-field__hint">{A.loginHint}</span>
      </label>
      <label className={field}>
        <span className="okf-field__label">{A.name}</span>
        <input name="name" required maxLength={80} autoComplete="off" className="okf-input" />
      </label>
      <label className={field}>
        <span className="okf-field__label">{A.role}</span>
        <RoleSelect name="role" t={t} />
      </label>
      <label className={field}>
        <span className="okf-field__label">{A.password}</span>
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          maxLength={200}
          className="okf-input"
        />
        <span className="okf-field__hint">{A.passwordHint}</span>
      </label>
      <button type="submit" className="okf-button okf-button--primary okf-form__wide">
        {A.create}
      </button>
    </form>
  );
}

export type AccountActions = {
  setRole: FormAction;
  setLocked: FormAction;
  setPassword: FormAction;
  remove: FormAction;
};

/**
 * Every account with its role and state, and what an admin can do with it.
 * Each form sends the field `id`; the own account offers nothing.
 */
export function AccountTable({
  accounts,
  current,
  actions,
  tokensHref,
  t,
}: {
  accounts: Account[];
  current: Account;
  actions: AccountActions;
  tokensHref: (id: string) => string;
} & T) {
  const A = t.accounts;
  return (
    <table className="okf-table">
      <caption className="sr-only">{A.manage}</caption>
      <thead>
        <tr>
          <th scope="col">{A.login}</th>
          <th scope="col">{A.name}</th>
          <th scope="col">{A.role}</th>
          <th scope="col">{A.state}</th>
          <th scope="col">{A.actions}</th>
        </tr>
      </thead>
      <tbody>
        {accounts.map((a) => {
          const self = a.id === current.id;
          return (
            <tr key={a.id} data-account={a.login}>
              <th scope="row">
                {a.login}
                {self && <span className="okf-muted"> ({A.you})</span>}
              </th>
              <td>{a.name}</td>
              <td>
                {self ? (
                  A.roles[a.role]
                ) : (
                  <form action={actions.setRole} className="okf-inline-form">
                    <input type="hidden" name="id" value={a.id} />
                    <label className="sr-only" htmlFor={`role-${a.id}`}>
                      {`${A.role} ${a.login}`}
                    </label>
                    <select
                      id={`role-${a.id}`}
                      name="role"
                      defaultValue={a.role}
                      className="okf-input"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {A.roles[r]}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="okf-button">
                      {A.changeRole}
                    </button>
                  </form>
                )}
              </td>
              <td>
                <span className="okf-state" data-state={a.locked ? "locked" : "active"}>
                  {a.locked ? A.locked : A.active}
                </span>
              </td>
              <td>
                {!self && (
                  <div className="okf-row-actions">
                    <form action={actions.setLocked}>
                      <input type="hidden" name="id" value={a.id} />
                      <input type="hidden" name="locked" value={a.locked ? "no" : "yes"} />
                      <button
                        type="submit"
                        className="okf-button"
                        aria-label={`${a.locked ? A.unlock : A.lock} ${a.login}`}
                      >
                        {a.locked ? A.unlock : A.lock}
                      </button>
                    </form>
                    {a.role === "agent" ? (
                      <a href={tokensHref(a.id)} className="okf-button">
                        {A.tokensLink}
                      </a>
                    ) : (
                      <details className="okf-disclosure">
                        <summary aria-label={`${A.setPassword} ${a.login}`}>
                          {A.setPassword}
                        </summary>
                        <form action={actions.setPassword} className="okf-inline-form">
                          <input type="hidden" name="id" value={a.id} />
                          <label className="sr-only" htmlFor={`pw-${a.id}`}>
                            {`${A.newPassword} ${a.login}`}
                          </label>
                          <input
                            id={`pw-${a.id}`}
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            minLength={12}
                            maxLength={200}
                            className="okf-input"
                          />
                          <button type="submit" className="okf-button">
                            {A.save}
                          </button>
                        </form>
                      </details>
                    )}
                    <details className="okf-disclosure">
                      <summary aria-label={`${A.remove} ${a.login}`}>{A.remove}</summary>
                      <form action={actions.remove}>
                        <input type="hidden" name="id" value={a.id} />
                        <button type="submit" className="okf-button okf-button--danger">
                          {format(A.removeConfirm, { login: a.login })}
                        </button>
                      </form>
                    </details>
                  </div>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** The tokens of an agent, newest first, each with its dates and a button that revokes it. */
export function TokenList({
  tokens,
  revoke,
  locale,
  t,
}: { tokens: AccessToken[]; revoke: FormAction; locale: Locale } & T) {
  const A = t.accounts;
  if (tokens.length === 0) return <p className="okf-muted">{A.noTokens}</p>;
  return (
    <ul className="okf-token-list" aria-label={A.tokensLink}>
      {tokens.map((tk) => (
        <li key={tk.id} className="okf-token-list__item">
          <span className="okf-token-list__name">{tk.name}</span>
          <span className="okf-muted">
            {format(A.created, { when: "" })}
            <Instant iso={tk.createdAt} locale={locale} />
          </span>
          <span className="okf-muted">
            {tk.lastUsedAt ? (
              <>
                {format(A.lastUsed, { when: "" })}
                <Instant iso={tk.lastUsedAt} locale={locale} />
              </>
            ) : (
              A.neverUsed
            )}
          </span>
          <form action={revoke}>
            <input type="hidden" name="token" value={tk.id} />
            <button
              type="submit"
              className="okf-button okf-button--danger"
              aria-label={`${A.revoke} ${tk.name}`}
            >
              {A.revoke}
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
