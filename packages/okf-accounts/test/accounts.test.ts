import path from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import {
  type Account,
  AccountError,
  createAccount,
  ensureFirstAdmin,
  listAccounts,
  removeAccount,
  rename,
  setLocked,
  setPassword,
  setRole,
} from "@okfmono/okf-accounts/accounts";
import { can } from "@okfmono/okf-accounts/roles";
import { hashPassword, passwordProblem, verifyPassword } from "@okfmono/okf-accounts/secrets";
import {
  BLOCK_MINUTES,
  MAX_FAILURES,
  sessionAccount,
  signIn,
  signOut,
} from "@okfmono/okf-accounts/sessions";
import { clearAccountsConfig, configureAccounts } from "@okfmono/okf-accounts/store";
import { agentOfToken, issueToken, revokeToken, tokensOf } from "@okfmono/okf-accounts/tokens";
import { cleanUp, tempDir } from "../../../test-support/helpers";

/** Accounts, roles, sessions and access tokens on a fresh database per test. */

const PW = "correct horse battery";
let clock = Date.parse("2026-12-06T12:00:00Z");

async function fresh(): Promise<Account> {
  const dir = tempDir("accounts");
  configureAccounts({ file: () => path.join(dir, "accounts.sqlite"), now: () => clock });
  return (await ensureFirstAdmin({ login: "root", name: "Root", password: PW }))!;
}

const code = async (p: Promise<unknown> | (() => unknown)) => {
  try {
    await (typeof p === "function" ? p() : p);
  } catch (e) {
    return e instanceof AccountError ? e.code : String(e);
  }
  return null;
};

afterAll(() => {
  clearAccountsConfig();
  cleanUp();
});

describe("roles", () => {
  it("grant comment to users and admins, accounts to admins, MCP to agents", () => {
    expect(can("user", "comment")).toBe(true);
    expect(can("user", "manage-accounts")).toBe(false);
    expect(can("admin", "moderate")).toBe(true);
    expect(can("admin", "use-mcp")).toBe(false);
    expect(can("agent", "use-mcp")).toBe(true);
    expect(can("agent", "comment")).toBe(false);
    expect(can(null, "comment")).toBe(false);
  });
});

describe("passwords", () => {
  it("are hashed with a salt and checked", async () => {
    const a = await hashPassword(PW);
    const b = await hashPassword(PW);
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt$16384$8$1$")).toBe(true);
    expect(await verifyPassword(PW, a)).toBe(true);
    expect(await verifyPassword("wrong password!", a)).toBe(false);
    expect(await verifyPassword(PW, "garbage")).toBe(false);
    expect(passwordProblem("short")).toBe("password-short");
    expect(passwordProblem("x".repeat(201))).toBe("password-long");
  });
});

describe("accounts", () => {
  let admin: Account;
  beforeEach(async () => {
    admin = await fresh();
  });

  it("the first admin is created once", async () => {
    expect(admin.role).toBe("admin");
    expect(await ensureFirstAdmin({ login: "other", password: PW })).toBeNull();
  });

  it("only an admin creates accounts; agents have no password", async () => {
    const user = await createAccount(admin, {
      login: "ada",
      name: " Ada  L. ",
      role: "user",
      password: PW,
    });
    expect(user.name).toBe("Ada L.");
    expect(
      await code(createAccount(user, { login: "x1", name: "X", role: "user", password: PW })),
    ).toBe("not-allowed");
    const agent = await createAccount(admin, { login: "bot", name: "Bot", role: "agent" });
    expect(agent.role).toBe("agent");
    expect(
      await code(
        createAccount(admin, { login: "bot2", name: "B", role: "agent", password: PW }),
      ),
    ).toBe("password-not-for-agents");
    expect(
      await code(createAccount(admin, { login: "ADA", name: "A", role: "user", password: PW })),
    ).toBe("login-taken");
    expect(
      await code(createAccount(admin, { login: "a b", name: "A", role: "user", password: PW })),
    ).toBe("login-invalid");
    expect(
      await code(createAccount(admin, { login: "ab", name: "A", role: "user", password: "x" })),
    ).toBe("password-short");
    expect(listAccounts().map((a) => a.login)).toEqual(["root", "ada", "bot"]);
  });

  it("keeps one admin, and an admin cannot change themselves", async () => {
    expect(await code(setRole(admin, admin.id, "user"))).toBe("self");
    const second = await createAccount(admin, {
      login: "boss",
      name: "Boss",
      role: "admin",
      password: PW,
    });
    await setRole(second, admin.id, "user");
    expect(await code(() => removeAccount(second, second.id))).toBe("self");
    const user = await createAccount(second, {
      login: "u1",
      name: "U",
      role: "user",
      password: PW,
    });
    expect(await code(() => setLocked(user, second.id, true))).toBe("not-allowed");
    removeAccount(second, user.id);
    expect(listAccounts().map((a) => a.login)).toEqual(["boss", "root"]);
  });

  it("renames itself, sets its own password, not another's", async () => {
    const user = await createAccount(admin, {
      login: "ada",
      name: "Ada",
      role: "user",
      password: PW,
    });
    expect(rename(user, user.id, "Ada Lovelace").name).toBe("Ada Lovelace");
    expect(await code(() => rename(user, admin.id, "x"))).toBe("not-allowed");
    expect(await code(setPassword(user, admin.id, "another password"))).toBe("not-allowed");
    await setPassword(user, user.id, "another password");
    expect((await signIn("ada", "another password")).ok).toBe(true);
  });
});

describe("sessions", () => {
  let admin: Account;
  beforeEach(async () => {
    admin = await fresh();
  });

  it("open with login and password and end", async () => {
    const result = await signIn("ROOT", PW);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.token.startsWith("okfs_")).toBe(true);
    expect(sessionAccount(result.token)?.id).toBe(admin.id);
    signOut(result.token);
    expect(sessionAccount(result.token)).toBeNull();
  });

  it("refuse an unknown login, a wrong password, an agent and a locked account alike", async () => {
    await createAccount(admin, { login: "bot", name: "Bot", role: "agent" });
    const user = await createAccount(admin, {
      login: "ada",
      name: "Ada",
      role: "user",
      password: PW,
    });
    setLocked(admin, user.id, true);
    for (const [login, pw] of [
      ["nobody", PW],
      ["root", "wrong password"],
      ["bot", PW],
      ["ada", PW],
    ]) {
      expect(await signIn(login, pw)).toEqual({ ok: false, reason: "invalid" });
    }
  });

  it("end after their days, when locked, and when the password changes", async () => {
    const user = await createAccount(admin, {
      login: "ada",
      name: "Ada",
      role: "user",
      password: PW,
    });
    const a = await signIn("ada", PW);
    const b = await signIn("ada", PW);
    if (!a.ok || !b.ok) throw new Error("sign-in failed");
    await setPassword(admin, user.id, "a new password!");
    expect(sessionAccount(a.token)).toBeNull();
    const c = await signIn("ada", "a new password!");
    if (!c.ok) throw new Error("sign-in failed");
    clock += 15 * 24 * 60 * 60 * 1000;
    expect(sessionAccount(c.token)).toBeNull();
    expect(sessionAccount(b.token)).toBeNull();
  });

  it("block a login after too many failures, for a while", async () => {
    for (let i = 0; i < MAX_FAILURES; i++) await signIn("root", "wrong password");
    expect(await signIn("root", PW)).toEqual({ ok: false, reason: "blocked" });
    clock += BLOCK_MINUTES * 60 * 1000 + 1;
    expect((await signIn("root", PW)).ok).toBe(true);
  });
});

describe("access tokens", () => {
  it("are issued for agents only, shown once, and revoked", async () => {
    const admin = await fresh();
    const agent = await createAccount(admin, { login: "bot", name: "Bot", role: "agent" });
    const user = await createAccount(admin, {
      login: "ada",
      name: "Ada",
      role: "user",
      password: PW,
    });
    expect(await code(() => issueToken(admin, user.id, "x"))).toBe("role-invalid");
    expect(await code(() => issueToken(user, agent.id, "x"))).toBe("not-allowed");
    const { record, token } = issueToken(admin, agent.id, "Claude Code");
    expect(token.startsWith("okfa_")).toBe(true);
    expect(JSON.stringify(tokensOf(admin, agent.id))).not.toContain(token);
    expect(agentOfToken(token)?.account.id).toBe(agent.id);
    expect(tokensOf(admin, agent.id)[0].lastUsedAt).not.toBeNull();
    expect(agentOfToken("okfa_unknown")).toBeNull();
    expect(agentOfToken(null)).toBeNull();
    setLocked(admin, agent.id, true);
    expect(agentOfToken(token)).toBeNull();
    setLocked(admin, agent.id, false);
    revokeToken(admin, record.id);
    expect(agentOfToken(token)).toBeNull();
  });

  it("go when the agent becomes a user", async () => {
    const admin = await fresh();
    const agent = await createAccount(admin, { login: "bot", name: "Bot", role: "agent" });
    const { token } = issueToken(admin, agent.id, "t");
    await setRole(admin, agent.id, "user");
    expect(agentOfToken(token)).toBeNull();
    expect(tokensOf(admin, agent.id)).toEqual([]);
  });
});
