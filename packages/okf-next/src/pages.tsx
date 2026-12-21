import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  accountEmail,
  countAccounts,
  listAccounts,
  mainOrigin,
  selfService,
} from "@okfmono/okf-accounts/users";
import {
  type Comment,
  commentChoices,
  mayRead,
  moderates,
  pageOfComments,
} from "@okfmono/okf-comments/comments";
import { type CommentState, isState } from "@okfmono/okf-comments/model";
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
  ForgotPasswordForm,
  ResetPasswordForm,
  SignInForm,
  SignUpForm,
  type UserActions,
  UserManager,
} from "@okfmono/okf-react/accounts";
import { type CommentEntry, CommentList } from "@okfmono/okf-react/comment-list";
import { CommentMode } from "@okfmono/okf-react/comment-mode";
import { Paging } from "@okfmono/okf-react/search-results";
import { can } from "@okfmono/okf-accounts/roles";
import { type Locale, format } from "@okfmono/okf-react/i18n";
import { FavoriteList, type RateAction, RatingLine } from "@okfmono/okf-react/ratings";
import type { OkfLabels } from "@okfmono/okf-react/labels-en";
import { PersonalStyleChoice, StyleChoice } from "@okfmono/okf-react/style-choice";
import { StyleCustomize } from "@okfmono/okf-react/style-customize";
import { appliedStyle, customStyles } from "@okfmono/okf-styles/store";
import type { ShellTexts } from "@okfmono/okf-styles/style";
import { ENV, isDesktop, setupToken, stdioConfig } from "./instance";
import {
  ACCOUNT_PATHS,
  COMMENTS_PATH,
  FAVORITES_PATH,
  STATUS_PATH,
  STYLE_PATHS,
  safeReturn,
  signInPath,
} from "./paths";
import { currentPersonalStyle, mayChooseStyle } from "./personal-style";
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
  const query = await searchParams;
  const next = safeReturn(param(query, "next")) ?? "/";
  if (await currentVisitor()) redirect(next);
  const A = t.accounts;
  const service = selfService();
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
      <SignInNotice query={query} approval={service.signUp === "approval"} t={t} />
      <SignInForm
        next={next}
        {...mainOrigin()}
        signUpHref={service.signUp !== "off" ? ACCOUNT_PATHS.signUp : undefined}
        forgotHref={service.mail ? ACCOUNT_PATHS.forgotPassword : undefined}
        t={t}
      />
    </main>
  );
}

/**
 * The notice above the form to sign in: after confirming an address (the
 * link of the library returns with `notice=verified`, or with `error` when
 * the link is invalid) and after setting a new password (`notice=reset`).
 */
function SignInNotice({
  query,
  approval,
  t,
}: {
  query: Record<string, string | string[] | undefined>;
  approval: boolean;
  t: Labels;
}) {
  const S = t.accounts.signIn;
  if (param(query, "error")) {
    return (
      <p className="okf-notice" data-kind="error" role="alert">
        {t.accounts.reset.invalid}
      </p>
    );
  }
  const notice = param(query, "notice");
  const text =
    notice === "verified"
      ? approval
        ? S.verifiedPending
        : S.verified
      : notice === "reset"
        ? S.reset
        : null;
  if (!text) return null;
  return (
    <p className="okf-notice" data-kind="done" role="status">
      {text}
    </p>
  );
}

/** Signing up, while the instance allows it; a signed-in visitor goes to the start page. */
export async function SignUpPage({ t }: { t: Labels }) {
  if (await currentVisitor()) redirect("/");
  const A = t.accounts;
  const service = selfService();
  return (
    <main className={frame}>
      <h1 className="okf-title">{A.signUp.title}</h1>
      {service.signUp === "off" ? (
        <p className="okf-muted">{A.signUp.off}</p>
      ) : (
        <>
          <p className="okf-muted">
            {service.signUp === "approval" ? A.signUp.textApproval : A.signUp.text}
          </p>
          <SignUpForm captcha={service.captcha} signInHref={ACCOUNT_PATHS.signIn} t={t} />
        </>
      )}
    </main>
  );
}

/** A forgotten password: the link goes to the e-mail address of the account. */
export async function ForgotPasswordPage({ t }: { t: Labels }) {
  const R = t.accounts.reset;
  const service = selfService();
  return (
    <main className={frame}>
      <h1 className="okf-title">{R.title}</h1>
      {service.mail ? (
        <>
          <p className="okf-muted">{R.text}</p>
          <ForgotPasswordForm
            captcha={service.captcha}
            resetPath={ACCOUNT_PATHS.resetPassword}
            signInHref={ACCOUNT_PATHS.signIn}
            t={t}
          />
        </>
      ) : (
        <p className="okf-muted">{R.off}</p>
      )}
    </main>
  );
}

/**
 * The new password. The link of the message passes through the library,
 * which returns here with `token`, or with `error` when the link is invalid.
 */
export async function ResetPasswordPage({
  searchParams,
  t,
}: {
  searchParams: Query;
  t: Labels;
}) {
  const R = t.accounts.reset;
  const query = await searchParams;
  const token = param(query, "token");
  return (
    <main className={frame}>
      <h1 className="okf-title">{R.newTitle}</h1>
      {token && !param(query, "error") ? (
        <>
          <p className="okf-muted">{R.newText}</p>
          <ResetPasswordForm token={token} signInHref={ACCOUNT_PATHS.signIn} t={t} />
        </>
      ) : (
        <p className="okf-notice" data-kind="error" role="alert">
          {R.invalid}{" "}
          <a href={ACCOUNT_PATHS.forgotPassword} className="okf-link">
            {R.again}
          </a>
        </p>
      )}
    </main>
  );
}

/** The own account: every signed-in role. */
export async function AccountPage({
  searchParams,
  locale,
  t,
}: {
  /** `notice=emailChanged` after the link of a new address was opened. */
  searchParams?: Query;
  locale: Locale;
  t: Labels;
}) {
  const who = await pageRequires("account", ACCOUNT_PATHS.account);
  const A = t.accounts;
  const changed = searchParams && param(await searchParams, "notice") === "emailChanged";
  // An agent signs in with its key and has no use for an address.
  const email =
    selfService().mail && who.role !== "agent"
      ? {
          current: await accountEmail(who.id),
          callbackPath: `${ACCOUNT_PATHS.account}?notice=emailChanged`,
        }
      : undefined;
  return (
    <main className={frame}>
      <p className="okf-muted">{A.roles[who.role].name}</p>
      <h1 className="okf-title">{A.account.title}</h1>
      {who.via === "owner" ? (
        // The owner of the desktop application has no password, passkey or session.
        <p>
          <strong>{who.name}</strong>. {A.account.ownerText}
        </p>
      ) : (
        <p>
          {A.account.signedInAs} <strong>{who.name}</strong> ({who.username}). {A.account.text}
        </p>
      )}
      {changed && (
        <p className="okf-notice" data-kind="done" role="status">
          {A.account.emailChanged}
        </p>
      )}
      {who.via !== "owner" && (
        <AccountManager
          origin={mainOrigin().origin}
          signInAgainHref={signInPath(ACCOUNT_PATHS.account)}
          email={email}
          locale={locale}
          t={t}
        />
      )}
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
  if (isDesktop()) {
    // The desktop application: only agents, which start its MCP server over stdio.
    const agents = (await listAccounts()).filter((a) => a.role === "agent");
    return (
      <main className={wide}>
        <h1 className="okf-title">{U.agentsTitle}</h1>
        <p className="okf-muted">{U.agentsText}</p>
        <p>{U.agentsConfig}</p>
        <pre className="mt-2 overflow-x-auto rounded-md bg-okf-code p-3 text-sm text-okf-code-ink">
          <code>{stdioConfig()}</code>
        </pre>
        <UserManager accounts={agents} self={who.id} actions={actions} agentsOnly t={t} />
      </main>
    );
  }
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
  children,
  searchParams,
  place,
  locale,
  t,
}: {
  searchParams: Query;
  children?: React.ReactNode;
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
      {children}
      <p className="okf-muted">{t.ratings.intro}</p>
      <FavoriteList favorites={favorites} min={min} locale={locale} t={t} />
    </main>
  );
}

/**
 * The comments of a reading page for whoever may read them: the speech
 * bubbles, the thread of a place, and the comment mode with its bar, marks
 * and dialog; the fields to write only for an account that may comment. The application serves the
 * routes of `comments-route.ts` and marks the rendered body with
 * `data-comment-body`.
 */
export async function PageCommentMode({
  bundle,
  route,
  locale,
  t,
}: {
  bundle: string;
  route: string;
  locale: Locale;
  t: Pick<OkfLabels, "comments">;
}) {
  const current = await currentVisitor();
  if (!mayRead(current)) return null;
  return (
    <CommentMode
      key={JSON.stringify([current?.id ?? null, bundle, route])}
      bundle={bundle}
      route={route}
      locale={locale}
      t={{ comments: t.comments }}
    />
  );
}

/** The comments on one page of the list of all comments. */
export const COMMENTS_PER_PAGE = 20;

/**
 * Every comment, the latest change first, for whoever may read comments;
 * the admin also archives and reopens them here. A guest who may not goes
 * to sign in. The filters in the address: `state` (`open`, the default,
 * `archived` or `all`), `bundle` (a slug) and `author` (the id of an
 * account); the choices are the bundles and authors of the comments, and a value that is none of them counts as no filter;
 * `page`, the page of the list, `COMMENTS_PER_PAGE` comments each. The
 * database filters, counts and reads only the comments of the page.
 * `place` tells for a comment where its page lies now, null when it left
 * the index, and which bundle it belongs to; `bundleTitle` names a bundle
 * among the choices.
 */
export async function CommentsPage({
  searchParams,
  place,
  bundleTitle,
  locale,
  t,
}: {
  searchParams: Query;
  place: (c: Comment) => { href: string | null; context: string };
  bundleTitle: (slug: string) => string;
  locale: Locale;
  t: Pick<OkfLabels, "comments" | "commentList" | "search">;
}) {
  const current = await currentVisitor();
  if (!mayRead(current)) {
    if (!current) redirect(signInPath(COMMENTS_PATH));
    redirect("/");
  }
  const query = await searchParams;
  const asked = param(query, "state");
  const state: CommentState | "all" = asked === "all" || isState(asked) ? asked : "open";
  // The bundles and authors of every comment the account may see give the choices.
  const choices = await commentChoices(current);
  const bundles = new Map(choices.bundles.map((slug) => [slug, bundleTitle(slug)]));
  const authors = new Map(choices.authors.map((a) => [a.account, a.name]));
  const sorted = (m: Map<string, string>) =>
    [...m]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, locale));
  const bundle = bundles.has(param(query, "bundle") ?? "") ? param(query, "bundle")! : "";
  const author = authors.has(param(query, "author") ?? "") ? param(query, "author")! : "";
  const filter = {
    states: state === "all" ? null : [state],
    bundles: bundle ? [bundle] : null,
    account: author || null,
  };
  const wanted = Number(param(query, "page") ?? "1");
  let page = Number.isInteger(wanted) && wanted > 1 ? wanted : 1;
  const at = (n: number) =>
    pageOfComments(current, filter, {
      limit: COMMENTS_PER_PAGE,
      offset: (n - 1) * COMMENTS_PER_PAGE,
    });
  let found = await at(page);
  const pages = Math.max(1, Math.ceil(found.total / COMMENTS_PER_PAGE));
  // A page beyond the last shows the last.
  if (page > pages) found = await at((page = pages));
  const entries: CommentEntry[] = found.comments.map((c) => ({
    id: c.id,
    pageTitle: c.pageTitle,
    element: c.element,
    kind: c.kind,
    excerpt: c.excerpt,
    text: c.text,
    name: c.name,
    state: c.state,
    created: c.created,
    changed: c.changed,
    history: c.history,
    ...place(c),
  }));
  const address = (to: {
    state: CommentState | "all";
    bundle: string;
    author: string;
    page?: number;
  }) => {
    const q = new URLSearchParams();
    if (to.state !== "open") q.set("state", to.state);
    if (to.bundle) q.set("bundle", to.bundle);
    if (to.author) q.set("author", to.author);
    if (to.page && to.page > 1) q.set("page", String(to.page));
    const text = q.toString();
    return text ? `${COMMENTS_PATH}?${text}` : COMMENTS_PATH;
  };
  const link = (to: CommentState | "all", label: string) => ({
    label,
    href: address({ state: to, bundle, author }),
    current: state === to,
  });
  return (
    <main className={frame}>
      <h1 className="okf-title">{t.commentList.title}</h1>
      <p className="okf-muted">{t.commentList.intro}</p>
      <CommentList
        comments={entries}
        filter={[
          link("open", t.comments.states.open),
          link("archived", t.comments.states.archived),
          link("all", t.commentList.all),
        ]}
        choice={{
          action: COMMENTS_PATH,
          state: state === "open" ? "" : state,
          bundles: sorted(bundles),
          bundle,
          authors: sorted(authors),
          author,
          reset: bundle || author ? address({ state, bundle: "", author: "" }) : null,
        }}
        total={found.total}
        canArchive={moderates(current)}
        locale={locale}
        t={{ comments: t.comments, commentList: t.commentList }}
      />
      <Paging
        page={page}
        pages={pages}
        href={(n) => address({ state, bundle, author, page: n })}
        t={{ search: { ...t.search, paging: t.commentList.paging } }}
      />
    </main>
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
  const custom = customStyles();
  return (
    <main className={wide}>
      <h1 className="okf-title">{t.styles.title}</h1>
      <p className="okf-muted">{t.styles.text}</p>
      <StyleChoice
        start={appliedStyle(custom).id}
        own={await currentPersonalStyle()}
        custom={custom}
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
        own={await currentPersonalStyle()}
        custom={custom}
        shell={shell}
        backHref={STYLE_PATHS.choice}
        locale={locale}
        t={t}
      />
    </main>
  );
}

/**
 * The choice of a style variant for oneself, for whoever has `chooseStyle`:
 * every signed-in user and the admin, a guest when the admin allows it. A
 * guest who may not goes to sign in. The admin finds the way to the
 * choice for everyone and the editor here too.
 */
export async function PersonalStylePage({
  shell,
  t,
}: {
  shell: ShellTexts;
  t: Pick<OkfLabels, "styles">;
}) {
  const who = await currentVisitor();
  if (!mayChooseStyle(who)) {
    if (!who) redirect(signInPath(STYLE_PATHS.personal));
    redirect("/");
  }
  const custom = customStyles();
  return (
    <main className={wide}>
      <h1 className="okf-title">{t.styles.title}</h1>
      <p className="okf-muted">{t.styles.personalText}</p>
      <PersonalStyleChoice
        everyone={appliedStyle(custom).id}
        own={await currentPersonalStyle()}
        custom={custom}
        shell={shell}
        t={t}
      />
      {who && can(who.role, "styles") && (
        <p className="okf-style-buttons">
          <a href={STYLE_PATHS.choice} className="okf-link">
            {t.styles.applyAll}
          </a>
        </p>
      )}
    </main>
  );
}
