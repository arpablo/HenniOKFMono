import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  API_KEY_PREFIX,
  type Permission,
  ROLES,
  can,
  configureGuests,
} from "@okfmono/okf-accounts/roles";
import {
  type AccountChange,
  AccountRejected,
  OWNER_HEADER,
  OWNER_USERNAME,
  auth,
  configureOwner,
  ensureOwner,
  hasOwner,
  countAccounts,
  createAccount,
  createApiKey,
  createFirstAdmin,
  deleteApiKey,
  identify,
  listAccounts,
  configureAccounts,
  passkeyHost,
  protectLastAdmin,
  isTrustedOrigin,
  trustedOrigins,
} from "@okfmono/okf-accounts/users";
import { configureLimits } from "@okfmono/okf-accounts/limits";
import {
  PASSWORD,
  cleanUp,
  idOf,
  setAccounts,
  signInAs,
  tempDir,
} from "../../../test-support/helpers";

/** Accounts and roles: first admin, accounts, last admin, API keys, who sends a request. */

const GOOD = { name: "Ada", username: "ada", password: "a-long-password" };

let forget: () => void = () => {};
let dir = "";
beforeEach(async () => {
  dir = tempDir("accounts");
  forget = await setAccounts(dir);
});
afterEach(() => {
  forget();
  cleanUp();
});

const code = (error: unknown) => (error as AccountRejected).code;

describe("permissions", () => {
  it("every role has exactly its permissions; a guest only reads", () => {
    expect([...ROLES]).toEqual(["user", "admin", "agent"]);
    const table: Record<Permission, readonly (string | null)[]> = {
      read: [null, "user", "admin", "agent"],
      account: ["user", "admin", "agent"],
      users: ["admin"],
      readComments: ["user", "admin", "agent"],
      comment: ["user", "admin", "agent"],
      rate: ["user", "admin"],
      review: ["admin", "agent"],
      moderate: ["admin"],
      mcp: ["agent"],
      chooseStyle: ["user", "admin"],
      styles: ["admin"],
      status: ["admin"],
      sources: ["admin"],
      extensions: ["admin"],
      folders: ["admin"],
    };
    for (const [permission, roles] of Object.entries(table)) {
      for (const role of [null, ...ROLES]) {
        expect(can(role, permission as Permission), `${role} ${permission}`).toBe(
          roles.includes(role),
        );
      }
    }
  });
});

describe("guests", () => {
  afterEach(() => configureGuests(null));

  it("only read until the admin allows more, and then only what he allows", () => {
    expect(can(null, "readComments")).toBe(false);
    expect(can(null, "chooseStyle")).toBe(false);
    configureGuests(() => ["readComments"]);
    expect(can(null, "readComments")).toBe(true);
    expect(can(null, "chooseStyle")).toBe(false);
    configureGuests(() => ["readComments", "chooseStyle"]);
    expect(can(null, "chooseStyle")).toBe(true);
    // Nothing beyond the options, whatever the configuration names.
    configureGuests(() => ["comment"] as never);
    expect(can(null, "comment")).toBe(false);
    configureGuests(() => {
      throw new Error("unreadable");
    });
    expect(can(null, "readComments")).toBe(false);
    expect(can(null, "read")).toBe(true);
  });
});

describe("the first admin", () => {
  it("is created only once", async () => {
    expect(await countAccounts()).toBe(0);
    await createFirstAdmin(GOOD);
    expect((await listAccounts()).map((k) => [k.username, k.role])).toEqual([["ada", "admin"]]);
    const second = await createFirstAdmin({ ...GOOD, username: "eva" }).catch((e) => e);
    expect(code(second)).toBe("alreadyAccount");
    expect(await countAccounts()).toBe(1);
  });
});

describe("accounts", () => {
  it("checks name, username and password", async () => {
    const role = "user" as const;
    for (const wrong of [
      { ...GOOD, name: " " },
      { ...GOOD, username: "ab" },
      { ...GOOD, username: "with space" },
      { ...GOOD, username: "with-hyphen" },
      { ...GOOD, username: "../x" },
      { ...GOOD, username: "a".repeat(31) },
      { ...GOOD, password: "too-short" },
    ]) {
      await expect(
        createAccount({ ...wrong, role }),
        JSON.stringify(wrong),
      ).rejects.toBeInstanceOf(AccountRejected);
    }
    await createAccount({ ...GOOD, username: "Ada.New_1", password: "exactly-10", role });
    // Upper and lower case are the same; there are no duplicates.
    const twice = await createAccount({ ...GOOD, username: "ada.new_1", role }).catch((e) => e);
    expect(code(twice)).toBe("usernameTaken");
    expect((await listAccounts()).map((k) => k.username)).toEqual(["ada.new_1"]);
  });

  it("a rejection names its code and the values of its text", async () => {
    const error = await createAccount({ ...GOOD, password: "short", role: "user" }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(AccountRejected);
    expect(code(error)).toBe("passwordTooShort");
    expect((error as AccountRejected).values).toEqual({ n: 10 });
  });

  it("every role can be assigned", async () => {
    for (const role of ROLES) {
      await createAccount({ ...GOOD, name: `N ${role}`, username: `u_${role}`, role });
    }
    expect((await listAccounts()).map((k) => k.role).sort()).toEqual([...ROLES].sort());
  });

  it("stores passwords only as a hash", async () => {
    await signInAs("user", "lena");
    const file = fs.readFileSync(path.join(dir, "users.sqlite"));
    expect(file.includes(PASSWORD)).toBe(false);
  });
});

describe("the last admin", () => {
  it("can be neither deleted nor banned nor demoted", async () => {
    await createAccount({ ...GOOD, role: "admin" });
    const ada = await idOf("ada");
    for (const change of [
      { kind: "delete" },
      { kind: "ban" },
      { kind: "role", role: "user" },
      { kind: "role", role: "agent" },
    ] as const) {
      const error = await protectLastAdmin(ada, change).catch((e) => e);
      expect(code(error), change.kind).toBe("lastAdmin");
    }
    // Staying admin is allowed.
    await protectLastAdmin(ada, { kind: "role", role: "admin" });
  });

  it("with a second one the first may go; other accounts are not affected", async () => {
    await createAccount({ ...GOOD, role: "admin" });
    await createAccount({ ...GOOD, name: "Eva", username: "eva", role: "admin" });
    await createAccount({ ...GOOD, name: "Lena", username: "lena", role: "user" });
    await protectLastAdmin(await idOf("ada"), { kind: "delete" });
    await protectLastAdmin(await idOf("lena"), { kind: "delete" });
    // A banned admin does not count.
    const ctx = await (await auth()).$context;
    await ctx.internalAdapter.updateUser(await idOf("eva"), { banned: true });
    const error = await protectLastAdmin(await idOf("ada"), { kind: "ban" }).catch((e) => e);
    expect(code(error)).toBe("lastAdmin");
  });
});

describe("API keys", () => {
  it("exist only for an agent, with their own prefix, stored as a hash", async () => {
    await createAccount({ ...GOOD, role: "admin" });
    expect(code(await createApiKey(await idOf("ada"), "x", "Key").catch((e) => e))).toBe(
      "apiKeyOnlyAgent",
    );
    await createAccount({ ...GOOD, name: "Uli", username: "uli", role: "user" });
    expect(code(await createApiKey(await idOf("uli"), "x", "Key").catch((e) => e))).toBe(
      "apiKeyOnlyAgent",
    );
    await createAccount({ ...GOOD, name: "Agent", username: "agent", role: "agent" });
    const key = await createApiKey(await idOf("agent"), "Attempt", "Key");
    expect(key.startsWith(API_KEY_PREFIX)).toBe(true);
    const file = fs.readFileSync(path.join(dir, "users.sqlite"));
    expect(file.includes(key)).toBe(false);
    // The list shows only the start.
    const account = (await listAccounts()).find((k) => k.username === "agent")!;
    expect(account.apiKeys.map((s) => s.name)).toEqual(["Attempt"]);
    expect(key.startsWith(account.apiKeys[0].start)).toBe(true);
    expect(account.apiKeys[0].start.length).toBeLessThan(12);
    // Without a label the key gets the fallback name.
    await createApiKey(await idOf("agent"), " ", "Key");
    expect((await listAccounts()).find((k) => k.username === "agent")!.apiKeys[1].name).toBe(
      "Key",
    );
  });
});

describe("who sends a request", () => {
  it("recognizes session and key, otherwise nobody", async () => {
    expect(await identify(new Headers())).toBeNull();
    const session = await signInAs("user", "lena");
    expect(await identify(new Headers(session))).toMatchObject({
      username: "lena",
      role: "user",
      via: "session",
    });
    await createAccount({ ...GOOD, name: "Agent", username: "agent", role: "agent" });
    const key = await createApiKey(await idOf("agent"), "test", "Key");
    const header = { authorization: `Bearer ${key}` };
    expect(await identify(new Headers(header))).toMatchObject({
      username: "agent",
      role: "agent",
      via: "apiKey",
    });
    for (const wrong of [`Bearer ${API_KEY_PREFIX}wrong`, "Basic abc", "Bearer "]) {
      expect(await identify(new Headers({ authorization: wrong })), wrong).toBeNull();
    }
    // A banned account counts as nobody, also with a valid key.
    const ctx = await (await auth()).$context;
    await ctx.internalAdapter.updateUser(await idOf("agent"), { banned: true });
    expect(await identify(new Headers(header))).toBeNull();
    await ctx.internalAdapter.updateUser(await idOf("agent"), { banned: false });
    // A revoked key no longer counts.
    const account = (await listAccounts()).find((k) => k.username === "agent")!;
    await deleteApiKey(account.apiKeys[0].id);
    expect(await identify(new Headers(header))).toBeNull();
  });

  it("without configured accounts nobody is signed in", async () => {
    forget();
    expect(await identify(new Headers({ cookie: "x=y" }))).toBeNull();
  });

  it("the library allows no self-registration", async () => {
    const a = await auth();
    const response = await a.handler(
      new Request("http://localhost/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          host: "localhost",
          origin: "http://localhost",
        },
        body: JSON.stringify({
          email: "new@example.org",
          password: GOOD.password,
          name: "New",
        }),
      }),
    );
    expect(response.status).toBeGreaterThanOrEqual(400);
    expect(await countAccounts()).toBe(0);
  });
});

describe("secret and address", () => {
  it("generates a secret if none is given, and keeps it", async () => {
    await auth();
    const file = path.join(dir, "secret");
    const first = fs.readFileSync(file, "utf8").trim();
    expect(first.length).toBeGreaterThanOrEqual(32);
    if (process.platform !== "win32") expect(fs.statSync(file).mode & 0o077).toBe(0);
    await countAccounts();
    expect(fs.readFileSync(file, "utf8").trim()).toBe(first);
  });

  it("takes the secret of the application and then writes none", async () => {
    forget();
    forget = await setAccounts(dir, "from-the-application-".repeat(3));
    await auth();
    expect(fs.existsSync(path.join(dir, "secret"))).toBe(false);
  });

  it("passkeys apply to the host of the main address", () => {
    expect(passkeyHost()).toBe("localhost");
  });
});

describe("trusted origins and sign-in limits", () => {
  it("trust the main origin and the named ones, never one from the headers", async () => {
    configureAccounts({
      directory: () => dir,
      url: () => new URL("https://docs.example.org/library"),
      trustedOrigins: () => [
        "http://192.168.1.20:3382/",
        "https://docs.example.org",
        "not an address",
        "ftp://files.example.org",
      ],
      secret: () => null,
      appName: "OKF test",
    });
    expect(trustedOrigins()).toEqual(["https://docs.example.org", "http://192.168.1.20:3382"]);
    expect((await auth()).options.trustedOrigins).toEqual(trustedOrigins());
    expect(isTrustedOrigin("http://192.168.1.20:3382")).toBe(true);
    expect(isTrustedOrigin("https://evil.example")).toBe(false);
    expect(isTrustedOrigin("http://localhost:3382")).toBe(false);
  });

  it("trust every port of the own computer while the main address names it", async () => {
    configureAccounts({
      directory: () => dir,
      url: () => new URL("http://localhost:3382"),
      secret: () => null,
      appName: "OKF test",
    });
    expect(trustedOrigins()).toEqual([
      "http://localhost:3382",
      "http://localhost",
      "http://localhost:*",
      "http://127.0.0.1",
      "http://127.0.0.1:*",
      "http://[::1]",
      "http://[::1]:*",
    ]);
    for (const o of ["http://localhost:4000", "http://127.0.0.1:3382", "http://[::1]:3382"]) {
      expect(isTrustedOrigin(o)).toBe(true);
    }
    for (const o of ["https://localhost:3382", "http://localhost.evil.example", "null", "x"]) {
      expect(isTrustedOrigin(o)).toBe(false);
    }
  });

  it("limit the attempts per user name, from any address", async () => {
    configureLimits({ accountSignIn: 2 });
    await createAccount({ ...GOOD, role: "user" });
    await createAccount({ ...GOOD, name: "Bob", username: "bob", role: "user" });
    const a = await auth();
    const attempt = (username: string, password: string, address: string) =>
      a.handler(
        new Request("http://localhost/api/auth/sign-in/username", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            host: "localhost",
            origin: "http://localhost",
            "x-forwarded-for": address,
          },
          body: JSON.stringify({ username, password }),
        }),
      );
    expect((await attempt("ada", "wrong-password", "10.0.0.1")).status).toBe(401);
    expect((await attempt("Ada", "wrong-password", "10.0.0.2")).status).toBe(401);
    const third = await attempt("ada", GOOD.password, "10.0.0.3");
    expect(third.status).toBe(429);
    expect(Number(third.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await attempt("bob", GOOD.password, "10.0.0.1")).status).toBe(200);
  });
});

describe("the owner of a desktop application", () => {
  const TOKEN = "t".repeat(40);
  afterEach(() => configureOwner(null));

  it("is the admin of every request with the token, and nobody without", async () => {
    configureOwner(TOKEN);
    expect(hasOwner()).toBe(true);
    const id = await ensureOwner("Ada");
    expect(await ensureOwner("Someone else")).toBe(id);
    expect(await identify(new Headers({ [OWNER_HEADER]: TOKEN }))).toMatchObject({
      id,
      name: "Ada",
      username: OWNER_USERNAME,
      role: "admin",
      via: "owner",
    });
    expect(await identify(new Headers({ [OWNER_HEADER]: "x".repeat(40) }))).toBeNull();
    expect(await identify(new Headers())).toBeNull();
  });

  it("has no owner without a token, or with a short one", async () => {
    configureOwner("short");
    expect(hasOwner()).toBe(false);
    configureOwner(null);
    await createFirstAdmin(GOOD);
    expect(await identify(new Headers({ [OWNER_HEADER]: "short" }))).toBeNull();
  });

  it("stays an admin, even beside another admin", async () => {
    configureOwner(TOKEN);
    const id = await ensureOwner("Ada");
    await createAccount({ ...GOOD, username: "bob", role: "admin" });
    for (const change of [
      { kind: "delete" },
      { kind: "ban" },
      { kind: "role", role: "user" },
    ]) {
      const error = await protectLastAdmin(id, change as AccountChange).catch(
        (e: unknown) => e,
      );
      expect(code(error), change.kind).toBe("lastAdmin");
    }
  });
});
