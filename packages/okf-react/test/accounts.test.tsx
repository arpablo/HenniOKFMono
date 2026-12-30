import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { SignedIn } from "@okfmono/okf-accounts/roles";
import type { Account } from "@okfmono/okf-accounts/users";
import {
  AccountMenu,
  FirstAdminForm,
  SignInForm,
  UserManager,
} from "@okfmono/okf-react/accounts";
import { okfDe as de } from "@okfmono/okf-react/labels-de";
import { okfEn as en } from "@okfmono/okf-react/labels-en";

/** The components of accounts, rendered to HTML on the server. */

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
  pending: false,
  email: null,
  emailVerified: true,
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
    approve: none,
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
    // Every account is closed at first, and so is the form for a new one.
    expect(html.match(/<details/g)).toHaveLength(3);
    expect(html).not.toMatch(/<details[^>]* open/);
    expect(html).toContain(`${en.accounts.users.apiKeys}: 1`);
    expect(html).toContain(en.accounts.users.newAccount);
    expect(html).not.toContain(en.accounts.users.initialPassword);
  });

  it("marks an account that waits, offers to approve it and shows its address", () => {
    const waiting = {
      ...account("eve", "user", "Eve"),
      banned: true,
      pending: true,
      email: "eve@example.org",
      emailVerified: true,
    };
    const html = renderToStaticMarkup(
      <UserManager accounts={[waiting]} self="ada" actions={actions} t={de} />,
    );
    expect(html).toContain(de.accounts.users.isPending);
    expect(html).toContain(`${de.accounts.users.approve}: Eve`);
    expect(html).not.toContain(`${de.accounts.users.unban}: Eve`);
    expect(html).not.toContain(de.accounts.users.isBanned);
    expect(html).toContain("eve@example.org");
  });
});
