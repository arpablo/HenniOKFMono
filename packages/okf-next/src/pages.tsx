import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { countAccounts, listAccounts, mainOrigin } from "@okfmono/okf-accounts/users";
import { commentsOn } from "@okfmono/okf-comments/comments";
import {
  type Rating,
  mayRate,
  minFromAddress,
  ownRatings,
  pageRating,
} from "@okfmono/okf-comments/ratings";
import {
  AccountManager,
  AccountMenu,
  type FirstAdminAction,
  FirstAdminForm,
  SignInForm,
  type UserActions,
  UserManager,
} from "@okfmono/okf-react/accounts";
import { type CommentActions, CommentsPanel } from "@okfmono/okf-react/comments";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import { FavoriteList, type RateAction, RatingLine } from "@okfmono/okf-react/ratings";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import { StyleChoice } from "@okfmono/okf-react/style-choice";
import { StyleCustomize } from "@okfmono/okf-react/style-customize";
import { appliedStyle, customStyles } from "@okfmono/okf-styles/store";
import type { ShellTexts } from "@okfmono/okf-styles/style";
import { ENV, setupToken } from "./instance";
import {
  ACCOUNT_PATHS,
  FAVORITES_PATH,
  STATUS_PATH,
  STYLE_PATHS,
  safeReturn,
  signInPath,
} from "./paths";
import { currentVisitor, pageRequires } from "./session";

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
const wide = "mx-auto max-w-5xl px-4 py-8";

/**
 * Signing in. As long as there is no account, the form for the first admin
 * is here; it needs the setup token. A signed-in visitor is sent on at once.
 */
export async function SignInPage({
  searchParams,
  firstAdmin,
  t,
}: {
  searchParams: Query;
  firstAdmin: FirstAdminAction;
  t: Labels;
}) {
  const next = safeReturn(param(await searchParams, "next")) ?? "/";
  if (await currentVisitor()) redirect(next);
  const A = t.accounts;
  if ((await countAccounts()) === 0) {
    const token = setupToken();
    return (
      <main className={frame}>
        <h1 className="okf-title">{A.firstAdmin.title}</h1>
        <p className="okf-muted">
          {token
            ? A.firstAdmin.text
            : format(A.firstAdmin.noToken, { variable: ENV.setupToken })}
        </p>
        {token && <FirstAdminForm action={firstAdmin} signInHref={signInPath(next)} t={t} />}
      </main>
    );
  }
  return (
    <main className={frame}>
      <h1 className="okf-title">{A.signIn.title}</h1>
      <p className="okf-muted">{A.signIn.text}</p>
      <SignInForm next={next} {...mainOrigin()} t={t} />
    </main>
  );
}

/** The own account: every signed-in role. */
export async function AccountPage({ locale, t }: { locale: Locale; t: Labels }) {
  const who = await pageRequires("account", ACCOUNT_PATHS.account);
  const A = t.accounts;
  return (
    <main className={frame}>
      <p className="okf-muted">{A.roles[who.role].name}</p>
      <h1 className="okf-title">{A.account.title}</h1>
      <p>
        {A.account.signedInAs} <strong>{who.name}</strong> ({who.username}). {A.account.text}
      </p>
      <AccountManager origin={mainOrigin().origin} locale={locale} t={t} />
    </main>
  );
}

/** The user management; only for the admin. */
export async function UsersPage({
  actions,
  endpoint,
  t,
}: {
  actions: UserActions;
  /** The full address of the MCP endpoint, as an agent calls it. */
  endpoint: string;
  t: Labels;
}) {
  const who = await pageRequires("users", ACCOUNT_PATHS.users);
  const U = t.accounts.users;
  return (
    <main className={wide}>
      <h1 className="okf-title">{U.title}</h1>
      <p className="okf-muted">
        {U.text} {format(U.endpoint, { endpoint })}
      </p>
      <UserManager accounts={await listAccounts()} self={who.id} actions={actions} t={t} />
    </main>
  );
}

/** The menu of the account in the header of every page. */
export async function HeaderAccountMenu({
  here,
  adminLinks,
  t,
}: {
  /** The address to return to after signing in; omitted, the start page. */
  here?: string;
  /** Further pages of the admin that the application brings. */
  adminLinks?: ReadonlyArray<{ href: string; label: string }>;
  t: Pick<OkfLabels, "accounts" | "ratings">;
}) {
  const who = await currentVisitor();
  return (
    <AccountMenu
      who={who ? { name: who.name, role: who.role } : null}
      signInHref={signInPath(here)}
      accountHref={ACCOUNT_PATHS.account}
      usersHref={ACCOUNT_PATHS.users}
      stylesHref={STYLE_PATHS.choice}
      statusHref={STATUS_PATH}
      adminLinks={adminLinks}
      favorites={{ href: FAVORITES_PATH, label: t.ratings.favorites }}
      t={t}
    />
  );
}

/**
 * The stars at the end of a reading page. Everyone sees the average; a user
 * or the admin sets the own stars through `action`, a server action of the
 * application bound to the page; a guest gets the way to sign in.
 */
export async function PageRating({
  bundle,
  route,
  back,
  action,
  locale,
  t,
}: {
  bundle: string;
  route: string;
  /** The address of the reading page. */
  back: string;
  action: RateAction;
  locale: Locale;
  t: OkfLabels;
}) {
  const current = await currentVisitor();
  const may = mayRate(current);
  return (
    <RatingLine
      initial={await pageRating(current, bundle, route)}
      action={may ? action : undefined}
      signInHref={current ? undefined : signInPath(back)}
      locale={locale}
      t={t}
    />
  );
}

/**
 * The own favorites, for a user and the admin: every own rating, chosen in
 * the browser from `min` stars on (four by default). `place` tells for a
 * rating where its page lies now, null when it left the index, and, in an
 * application with several bundles, which bundle it belongs to.
 */
export async function FavoritesPage({
  searchParams,
  place,
  locale,
  t,
}: {
  searchParams: Query;
  place: (r: Rating) => { href: string | null; context?: string };
  locale: Locale;
  t: OkfLabels;
}) {
  const current = await pageRequires("rate", FAVORITES_PATH);
  const min = minFromAddress(param(await searchParams, "min"));
  const favorites = (await ownRatings(current)).map((r) => ({
    key: `${r.bundle}\n${r.route}`,
    title: r.title,
    stars: r.stars,
    at: r.at,
    ...place(r),
  }));
  return (
    <main className={frame}>
      <h1 className="okf-title">{t.ratings.favorites}</h1>
      <p className="okf-muted">{t.ratings.intro}</p>
      <FavoriteList favorites={favorites} min={min} locale={locale} t={t} />
    </main>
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
  const current = await currentVisitor();
  return (
    <CommentsPanel
      comments={await commentsOn(current, bundle, route)}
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

/**
 * The choice of the style variant for everyone; only for the admin. `shell`
 * holds the texts of the header and footer without a custom variant, in the
 * language of the page.
 */
export async function StylesPage({
  shell,
  t,
}: {
  shell: ShellTexts;
  t: Pick<OkfLabels, "styles">;
}) {
  await pageRequires("styles", STYLE_PATHS.choice);
  return (
    <main className={wide}>
      <h1 className="okf-title">{t.styles.title}</h1>
      <p className="okf-muted">{t.styles.text}</p>
      <StyleChoice
        custom={customStyles()}
        shell={shell}
        customizeHref={STYLE_PATHS.customize}
        t={t}
      />
    </main>
  );
}

/** The editor of custom style variants on its own page; only for the admin. */
export async function CustomizeStylePage({
  shell,
  locale,
  t,
}: {
  shell: ShellTexts;
  locale: Locale;
  t: Pick<OkfLabels, "styles">;
}) {
  await pageRequires("styles", STYLE_PATHS.customize);
  const custom = customStyles();
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <p className="okf-muted">
        <a href={STYLE_PATHS.choice} className="okf-link">
          {t.styles.title}
        </a>
      </p>
      <h1 className="okf-title">{t.styles.editor}</h1>
      <StyleCustomize
        start={appliedStyle(custom).id}
        custom={custom}
        shell={shell}
        backHref={STYLE_PATHS.choice}
        locale={locale}
        t={t}
      />
    </main>
  );
}
