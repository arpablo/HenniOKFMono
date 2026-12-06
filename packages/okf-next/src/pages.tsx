import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { accountById, listAccounts } from "@okfmono/okf-accounts/accounts";
import { tokensOf } from "@okfmono/okf-accounts/tokens";
import { commentsOn } from "@okfmono/okf-comments/comments";
import {
  AccountNotice,
  type AccountActions,
  AccountMenu,
  AccountTable,
  type FormAction,
  NewAccountForm,
  OwnAccount,
  SignInForm,
  TokenList,
} from "@okfmono/okf-react/accounts";
import { type CommentActions, CommentsPanel } from "@okfmono/okf-react/comments";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import { type IssueAction, TokenIssueForm } from "@okfmono/okf-react/token-issue";
import { ACCOUNT_PATHS, safeReturn, signInPath, tokensPath } from "./paths";
import { currentAccount, requireAccount } from "./session";

/**
 * The pages of accounts and the comments of a reading page as server
 * components, so that an application only wires them to its routes and its
 * server actions. Each takes the labels and the language of the request.
 */

type Labels = Pick<OkfLabels, "accounts" | "comments">;
type Query = Promise<Record<string, string | string[] | undefined>>;

/** The first value of a query parameter. */
export function param(query: Record<string, string | string[] | undefined>, key: string) {
  const value = query[key];
  return (Array.isArray(value) ? value[0] : value) ?? null;
}

export function accountsMetadata(title: string): Metadata {
  return { title, robots: { index: false } };
}

const frame = "mx-auto max-w-3xl px-4 py-8";
const wide = "mx-auto max-w-6xl px-4 py-8";

/** The page to sign in; a signed-in reader is sent on at once. */
export async function SignInPage({
  searchParams,
  action,
  t,
}: {
  searchParams: Query;
  action: FormAction;
  t: Labels;
}) {
  const query = await searchParams;
  const next = safeReturn(param(query, "next"));
  if (await currentAccount()) {
    redirect(next ?? "/");
  }
  return (
    <main className={frame}>
      <h1 className="okf-title">{t.accounts.signInTitle}</h1>
      <p className="okf-muted">{t.accounts.signInIntro}</p>
      <SignInForm action={action} notice={param(query, "notice")} next={next} t={t} />
    </main>
  );
}

/** The own account: name and password. */
export async function OwnAccountPage({
  searchParams,
  actions,
  t,
}: {
  searchParams: Query;
  actions: { rename: FormAction; changePassword: FormAction };
  t: Labels;
}) {
  const account = await requireAccount(ACCOUNT_PATHS.account);
  const query = await searchParams;
  return (
    <main className={frame}>
      <h1 className="okf-title">{t.accounts.own}</h1>
      <p className="okf-muted">{t.accounts.ownIntro}</p>
      <OwnAccount
        account={account}
        rename={actions.rename}
        changePassword={actions.changePassword}
        notice={param(query, "notice")}
        t={t}
      />
    </main>
  );
}

/** All accounts, for an admin: create, change role, lock, set a password, remove. */
export async function ManageAccountsPage({
  searchParams,
  actions,
  t,
}: {
  searchParams: Query;
  actions: AccountActions & { create: FormAction };
  t: Labels;
}) {
  const current = await requireAccount(ACCOUNT_PATHS.manage, "manage-accounts");
  const query = await searchParams;
  const { create, ...row } = actions;
  return (
    <main className={wide}>
      <h1 className="okf-title">{t.accounts.manage}</h1>
      <p className="okf-muted">{t.accounts.manageIntro}</p>
      <AccountNotice code={param(query, "notice")} t={t} />
      <AccountTable
        accounts={listAccounts()}
        current={current}
        actions={row}
        tokensHref={tokensPath}
        t={t}
      />
      <h2 className="okf-subtitle">{t.accounts.create}</h2>
      <p className="okf-muted">{t.accounts.createIntro}</p>
      <NewAccountForm action={create} t={t} />
    </main>
  );
}

/** The access tokens of one agent, for an admin. */
export async function AgentTokensPage({
  params,
  searchParams,
  actions,
  endpoint,
  locale,
  t,
}: {
  params: Promise<{ id: string }>;
  searchParams: Query;
  actions: { issue: IssueAction; revoke: FormAction };
  /** The full address of the MCP endpoint, as the agent calls it. */
  endpoint: string;
  locale: Locale;
  t: Labels;
}) {
  const { id } = await params;
  const actor = await requireAccount(tokensPath(id), "manage-accounts");
  const agent = accountById(id);
  if (!agent || agent.role !== "agent") notFound();
  const query = await searchParams;
  return (
    <main className={frame}>
      <p>
        <a href={ACCOUNT_PATHS.manage} className="okf-link">
          {t.accounts.back}
        </a>
      </p>
      <h1 className="okf-title">{format(t.accounts.tokens, { name: agent.name })}</h1>
      <p className="okf-muted">{format(t.accounts.tokensIntro, { endpoint })}</p>
      <AccountNotice code={param(query, "notice")} t={t} />
      <TokenIssueForm action={actions.issue} account={agent.id} t={t} />
      <TokenList
        tokens={tokensOf(actor, agent.id)}
        revoke={actions.revoke}
        locale={locale}
        t={t}
      />
    </main>
  );
}

/** The menu of the account in the header of every page. */
export async function HeaderAccountMenu({
  here,
  signOut,
  t,
}: {
  /** The address to return to after signing in; omitted, the start page. */
  here?: string;
  signOut: FormAction;
  t: Labels;
}) {
  return (
    <AccountMenu
      account={await currentAccount()}
      signInHref={signInPath(here)}
      accountHref={ACCOUNT_PATHS.account}
      manageHref={ACCOUNT_PATHS.manage}
      signOut={signOut}
      t={t}
    />
  );
}

/** The comments below a reading page; they show only to a signed-in account. */
export async function PageComments({
  bundle,
  route,
  back,
  notice,
  actions,
  locale,
  t,
}: {
  bundle: string;
  route: string;
  /** The address of the reading page. */
  back: string;
  notice?: string | null;
  actions: CommentActions;
  locale: Locale;
  t: Labels;
}) {
  const current = await currentAccount();
  return (
    <CommentsPanel
      comments={commentsOn(current, bundle, route)}
      current={current}
      page={{ bundle, route }}
      back={back}
      actions={actions}
      signInHref={signInPath(`${back}#comments`)}
      notice={notice}
      locale={locale}
      t={t}
    />
  );
}
