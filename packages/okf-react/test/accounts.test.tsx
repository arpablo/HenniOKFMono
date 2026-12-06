import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Account } from "@okfmono/okf-accounts/accounts";
import type { AccessToken } from "@okfmono/okf-accounts/tokens";
import type { Comment } from "@okfmono/okf-comments/comments";
import {
  AccountMenu,
  AccountNotice,
  AccountTable,
  NewAccountForm,
  SignInForm,
  TokenList,
} from "@okfmono/okf-react/accounts";
import { CommentsPanel } from "@okfmono/okf-react/comments";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";
import { TokenIssueForm } from "@okfmono/okf-react/token-issue";

/** The components of accounts, tokens and comments, rendered to HTML. */

const noop = async () => {};
const account = (id: string, role: Account["role"], name = id): Account => ({
  id,
  login: id,
  name,
  role,
  locked: false,
  createdAt: "2026-12-01T10:00:00.000Z",
});
const admin = account("ada", "admin", "Ada");
const user = account("uli", "user", "Uli");
const agent = account("bot", "agent", "Bot");

describe("signing in and the menu", () => {
  it("the form keeps where to return and names what went wrong", () => {
    const html = renderToStaticMarkup(
      <SignInForm action={noop} notice="blocked" next="/read/a" t={en} />,
    );
    expect(html).toContain('name="next" value="/read/a"');
    expect(html).toContain('type="password"');
    expect(html).toContain(en.accounts.errors.blocked);
  });

  it("the menu offers to sign in, and the accounts only to an admin", () => {
    const props = { signInHref: "/sign-in", accountHref: "/account", manageHref: "/admin" };
    const guest = renderToStaticMarkup(
      <AccountMenu account={null} {...props} signOut={noop} t={en} />,
    );
    expect(guest).toContain('href="/sign-in"');
    const asUser = renderToStaticMarkup(
      <AccountMenu account={user} {...props} signOut={noop} t={en} />,
    );
    expect(asUser).toContain("Uli");
    expect(asUser).not.toContain('href="/admin"');
    const asAdmin = renderToStaticMarkup(
      <AccountMenu account={admin} {...props} signOut={noop} t={de} />,
    );
    expect(asAdmin).toContain('href="/admin"');
    expect(asAdmin).toContain(de.accounts.signOut);
  });

  it("a notice is a status when done and an alert when not, and unknown codes show nothing", () => {
    expect(renderToStaticMarkup(<AccountNotice code="saved" t={en} />)).toContain(
      'role="status"',
    );
    expect(renderToStaticMarkup(<AccountNotice code="last-admin" t={en} />)).toContain(
      'role="alert"',
    );
    expect(renderToStaticMarkup(<AccountNotice code="<script>" t={en} />)).toBe("");
  });
});

describe("managing accounts and tokens", () => {
  it("the table offers tokens for an agent and a password for a person", () => {
    const html = renderToStaticMarkup(
      <AccountTable
        accounts={[admin, user, agent]}
        current={admin}
        actions={{ setRole: noop, setLocked: noop, setPassword: noop, remove: noop }}
        tokensHref={(id) => `/admin/accounts/${id}`}
        t={en}
      />,
    );
    expect(html).toContain('href="/admin/accounts/bot"');
    expect(html).not.toContain('href="/admin/accounts/uli"');
    expect(html).toContain(`${en.accounts.setPassword} uli`);
    expect(html).toContain(`(${en.accounts.you})`);
  });

  it("the form to create offers the three roles", () => {
    const html = renderToStaticMarkup(<NewAccountForm action={noop} t={en} />);
    for (const role of ["user", "admin", "agent"]) expect(html).toContain(`value="${role}"`);
  });

  it("the list of tokens names when each was used, never the token", () => {
    const tokens: AccessToken[] = [
      {
        id: "t1",
        account: "bot",
        name: "Claude Code",
        createdAt: "2026-12-01T10:00:00.000Z",
        lastUsedAt: null,
      },
    ];
    const html = renderToStaticMarkup(
      <TokenList tokens={tokens} revoke={noop} locale="en" t={en} />,
    );
    expect(html).toContain("Claude Code");
    expect(html).toContain(en.accounts.neverUsed);
    expect(html).toContain('name="token" value="t1"');
    expect(html).not.toContain("okfa_");
    const empty = renderToStaticMarkup(
      <TokenList tokens={[]} revoke={noop} locale="en" t={en} />,
    );
    expect(empty).toContain(en.accounts.noTokens);
  });

  it("the form to issue a token names the agent", () => {
    const html = renderToStaticMarkup(
      <TokenIssueForm action={async () => null} account="bot" t={en} />,
    );
    expect(html).toContain('name="id" value="bot"');
    expect(html).not.toContain("data-token");
  });
});

describe("the comments of a page", () => {
  const comment = (id: string, author: Account | null, body: string): Comment => ({
    id,
    bundle: "b",
    route: "guide/setup",
    author: author?.id ?? null,
    authorName: author?.name ?? null,
    body,
    createdAt: "2026-12-02T08:00:00.000Z",
    editedAt: null,
  });
  const comments = [
    comment("c1", user, "Loose <b>shade</b>"),
    comment("c2", null, "From a removed account"),
  ];
  const panel = (current: Account | null, notice?: string) =>
    renderToStaticMarkup(
      <CommentsPanel
        comments={current ? comments : []}
        current={current}
        page={{ bundle: "b", route: "guide/setup" }}
        back="/read/guide/setup"
        actions={{ add: noop, edit: noop, remove: noop }}
        signInHref="/sign-in?next=x"
        notice={notice}
        locale="en"
        t={en}
      />,
    );

  it("without an account it offers to sign in and shows no form", () => {
    const html = panel(null);
    expect(html).toContain('href="/sign-in?next=x"');
    expect(html).not.toContain("<textarea");
  });

  it("text stays text, and only the author edits", () => {
    const html = panel(user);
    expect(html).toContain("Loose &lt;b&gt;shade&lt;/b&gt;");
    expect(html).toContain(en.comments.removedAccount);
    expect(html.match(new RegExp(`<summary>${en.comments.edit}</summary>`, "g"))).toHaveLength(
      1,
    );
    expect(html).toContain('name="back" value="/read/guide/setup"');
  });

  it("an admin removes every comment and edits none of another", () => {
    const html = panel(admin);
    expect(html).not.toContain(`<summary>${en.comments.edit}</summary>`);
    expect(html.match(/okf-button--danger/g)).toHaveLength(2);
  });

  it("names what went wrong", () => {
    expect(panel(user, "too-long")).toContain(en.comments.errors["too-long"]);
  });
});
