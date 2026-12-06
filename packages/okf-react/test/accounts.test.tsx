import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import type { Account } from "@okfmono/okf-accounts/users";
import type { Comment } from "@okfmono/okf-comments/comments";
import {
  AccountMenu,
  FirstAdminForm,
  SignInForm,
  UserManager,
} from "@okfmono/okf-react/accounts";
import { CommentsPanel } from "@okfmono/okf-react/comments";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";

/** The components of accounts and comments, rendered to HTML on the server. */

const noop = async () => {};
const none = async () => null;
const who = (id: string, role: SignedIn["role"], name = id): SignedIn => ({
  id,
  username: id,
  name,
  role,
  via: "session",
});
const admin = who("ada", "admin", "Ada");
const user = who("uli", "user", "Uli");

const account = (id: string, role: Account["role"], name: string): Account => ({
  id,
  username: id,
  name,
  role,
  banned: false,
  createdAt: "2026-12-01T10:00:00.000Z",
  apiKeys: [],
});

describe("signing in and the menu", () => {
  it("the form asks for username and password and names where passkeys work", () => {
    const html = renderToStaticMarkup(
      <SignInForm next="/read/a" origin="https://okf.example" secure t={en} />,
    );
    expect(html).toContain('name="username"');
    expect(html).toContain('type="password"');
    expect(html).toContain("https://okf.example");
  });

  it("the form for the first admin asks for the setup token", () => {
    const html = renderToStaticMarkup(
      <FirstAdminForm action={none} signInHref="/sign-in" t={de} />,
    );
    expect(html).toContain('name="token"');
    expect(html).toContain(de.accounts.firstAdmin.token);
  });

  it("the menu offers to sign in, and the users only to an admin", () => {
    const props = { signInHref: "/sign-in", accountHref: "/account", usersHref: "/users" };
    const guest = renderToStaticMarkup(<AccountMenu who={null} {...props} t={en} />);
    expect(guest).toContain('href="/sign-in"');
    const asUser = renderToStaticMarkup(<AccountMenu who={user} {...props} t={en} />);
    expect(asUser).toContain("Uli");
    expect(asUser).not.toContain('href="/users"');
    const asAdmin = renderToStaticMarkup(<AccountMenu who={admin} {...props} t={de} />);
    expect(asAdmin).toContain('href="/users"');
    expect(asAdmin).toContain(de.accounts.account.signOut);
  });
});

describe("the user management", () => {
  const actions = {
    create: none,
    setRole: none,
    setPassword: none,
    ban: none,
    remove: none,
    createApiKey: none,
    revokeApiKey: none,
  };

  it("offers the three roles, API keys only for an agent, and nothing to remove oneself", () => {
    const agent = {
      ...account("bot", "agent", "Bot"),
      apiKeys: [{ id: "k1", name: "Claude Code", start: "okfa_ab", createdAt: "" }],
    };
    const html = renderToStaticMarkup(
      <UserManager
        accounts={[account("ada", "admin", "Ada"), account("uli", "user", "Uli"), agent]}
        self="ada"
        actions={actions}
        t={en}
      />,
    );
    for (const role of ["user", "admin", "agent"]) expect(html).toContain(`value="${role}"`);
    expect(html).toContain(`(${en.accounts.users.you})`);
    expect(html).toContain(`${en.accounts.users.delete}: Uli`);
    expect(html).not.toContain(`${en.accounts.users.delete}: Ada`);
    expect(html.match(new RegExp(`${en.accounts.users.newApiKey}: `, "g"))).toHaveLength(1);
    expect(html).toContain("Claude Code");
    expect(html).toContain("okfa_ab…");
  });
});

describe("the comments of a page", () => {
  const comment = (id: string, author: SignedIn | null, body: string): Comment => ({
    id,
    bundle: "b",
    route: "guide/setup",
    author: author?.id ?? "gone",
    authorName: author?.name ?? null,
    body,
    createdAt: "2026-12-02T08:00:00.000Z",
    editedAt: null,
  });
  const comments = [
    comment("c1", user, "Loose <b>shade</b>"),
    comment("c2", null, "From a removed account"),
  ];
  const panel = (current: SignedIn | null, notice?: string) =>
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
