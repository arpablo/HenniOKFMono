import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PENDING_MESSAGE, type SignUpMode } from "@okfmono/okf-accounts/roles";
import {
  AccountRejected,
  type CaptchaConfig,
  type MailKind,
  type MailMessage,
  accountEmail,
  approveAccount,
  auth,
  clearAccountsConfig,
  configureAccounts,
  createAccount,
  listAccounts,
  selfService,
  signUpMode,
} from "@okfmono/okf-accounts/users";
import { configureLimits } from "@okfmono/okf-accounts/limits";
import { PASSWORD, cleanUp, signInAs, tempDir } from "../../../test-support/helpers";

/**
 * Signing up with a confirmed e-mail address, the approval by an admin, a
 * forgotten password and a new address, against the routes of the library.
 */

type Sent = MailMessage & { kind: MailKind };

let sent: Sent[] = [];
let dir = "";

function configure(
  signUp: SignUpMode,
  options: { mail?: boolean; captcha?: CaptchaConfig; notify?: string } = {},
) {
  configureAccounts({
    directory: () => dir,
    url: () => new URL("http://localhost"),
    secret: () => null,
    appName: "OKF test",
    signUp: () => signUp,
    mail: () =>
      options.mail === false
        ? null
        : {
            send: async (m) => {
              sent.push(m as Sent);
            },
            compose: (kind, values) => ({ subject: kind, text: `${kind} ${values.url}` }),
            notify: options.notify ?? null,
          },
    captcha: () => options.captcha ?? null,
  });
}

beforeEach(() => {
  dir = tempDir("self-service");
  sent = [];
  configureLimits();
});
afterEach(() => {
  clearAccountsConfig();
  configureLimits();
  cleanUp();
});

const HEADERS = { "content-type": "application/json", origin: "http://localhost" };

async function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return (await auth()).handler(
    new Request(`http://localhost/api/auth${path}`, {
      method: "POST",
      headers: { ...HEADERS, ...headers },
      body: JSON.stringify(body),
    }),
  );
}

async function get(url: string) {
  return (await auth()).handler(new Request(url, { headers: { origin: "http://localhost" } }));
}

/** The messages sent so far; the delivery runs in the background. */
async function mails(kind: MailKind): Promise<Sent[]> {
  await new Promise((r) => setTimeout(r, 20));
  return sent.filter((m) => m.subject === kind);
}

const linkOf = (m: Sent) => m.text.split(" ")[1];

const EVE = {
  name: "Eve",
  username: "eve",
  email: "eve@example.org",
  password: PASSWORD,
  callbackURL: "/sign-in?notice=verified",
};

const signIn = (password = PASSWORD) =>
  post("/sign-in/username", { username: "eve", password });

describe("the mode of signing up", () => {
  it("is off without the mode or without the delivery of e-mail", async () => {
    configure("off");
    expect(signUpMode()).toBe("off");
    expect((await post("/sign-up/email", EVE)).status).toBe(400);
    clearAccountsConfig();
    configure("open", { mail: false });
    expect(selfService()).toEqual({ signUp: "off", mail: false, captcha: null });
    expect((await post("/sign-up/email", EVE)).status).toBe(400);
    expect(await listAccounts()).toEqual([]);
  });

  it("names the widget of the captcha without its secret", () => {
    configure("approval", {
      captcha: { provider: "turnstile", siteKey: "site", secretKey: "secret" },
    });
    expect(selfService()).toEqual({
      signUp: "approval",
      mail: true,
      captcha: { provider: "turnstile", siteKey: "site" },
    });
  });
});

describe("signing up", () => {
  it("open: confirms the address, then the account signs in as a user", async () => {
    configure("open");
    expect((await post("/sign-up/email", EVE)).status).toBe(200);
    const [verify] = await mails("verify");
    expect(verify.to).toBe("eve@example.org");
    const before = await signIn();
    expect(before.status).toBe(403);
    expect((await before.json()).code).toBe("EMAIL_NOT_VERIFIED");

    const opened = await get(linkOf(verify));
    expect(opened.status).toBe(302);
    expect(opened.headers.get("location")).toBe("/sign-in?notice=verified");
    expect((await signIn()).status).toBe(200);
    const [eve] = await listAccounts();
    expect(eve).toMatchObject({ username: "eve", role: "user", pending: false });
    expect(eve.email).toBe("eve@example.org");
  });

  it("approval: the account waits until an admin approves it and hears of it", async () => {
    configure("approval", { notify: "admin@example.org" });
    expect((await post("/sign-up/email", EVE)).status).toBe(200);
    expect(await mails("pending")).toHaveLength(0);
    await get(linkOf((await mails("verify"))[0]));
    const [pending] = await mails("pending");
    expect(pending.to).toBe("admin@example.org");

    const waiting = await signIn();
    expect(waiting.status).toBe(403);
    expect(await waiting.json()).toMatchObject({
      code: "BANNED_USER",
      message: PENDING_MESSAGE,
    });
    const [eve] = await listAccounts();
    expect(eve).toMatchObject({ pending: true, banned: true });

    expect(await approveAccount(eve.id, null)).toBe(true);
    expect((await mails("approved"))[0].to).toBe("eve@example.org");
    expect((await signIn()).status).toBe(200);
    // Only an account that waits is approved; a ban by the admin stays.
    expect(await approveAccount(eve.id, null)).toBe(false);
  });

  it("follows the rules of the application for name, username and address", async () => {
    configure("open");
    const status = async (body: object) => {
      const r = await post("/sign-up/email", { ...EVE, ...body });
      return [r.status, (await r.json()).code];
    };
    expect(await status({ name: " " })).toEqual([400, "NAME_INVALID"]);
    expect(await status({ username: "-eve" })).toEqual([400, "USERNAME_INVALID"]);
    expect(await status({ username: undefined })).toEqual([400, "USERNAME_INVALID"]);
    expect(await status({ email: "eve@okf-accounts.invalid" })).toEqual([400, "EMAIL_INVALID"]);
    expect(await status({ password: "short" })).toEqual([400, "PASSWORD_TOO_SHORT"]);
    await createAccount({ name: "Eva", username: "eve", password: PASSWORD, role: "user" });
    expect((await status({}))[1]).toBe("USERNAME_IS_ALREADY_TAKEN");
    expect(await mails("verify")).toHaveLength(0);
  });

  it("does not tell whether an address is known", async () => {
    configure("open");
    await createAccount({
      name: "Eva",
      username: "eva",
      password: PASSWORD,
      role: "user",
      email: "eve@example.org",
    });
    expect((await post("/sign-up/email", EVE)).status).toBe(200);
    expect((await listAccounts()).map((a) => a.username)).toEqual(["eva"]);
  });

  it("asks for the captcha's answer when there is a captcha", async () => {
    configure("open", {
      captcha: { provider: "turnstile", siteKey: "site", secretKey: "secret" },
    });
    const r = await post("/sign-up/email", EVE);
    expect(r.status).toBe(400);
    expect((await r.json()).code).toBe("MISSING_RESPONSE");
    expect(await listAccounts()).toEqual([]);
  });
});

describe("a forgotten password", () => {
  it("sends a link to a real address and sets the new password with it", async () => {
    configure("off");
    await createAccount({
      name: "Eve",
      username: "eve",
      password: PASSWORD,
      role: "user",
      email: "Eve@Example.org",
    });
    const asked = await post("/request-password-reset", {
      email: "eve@example.org",
      redirectTo: "/reset-password",
    });
    expect(asked.status).toBe(200);
    const [reset] = await mails("reset");
    expect(reset.to).toBe("eve@example.org");
    const opened = await get(linkOf(reset));
    const target = new URL(opened.headers.get("location") ?? "", "http://localhost");
    expect(target.pathname).toBe("/reset-password");
    const token = target.searchParams.get("token") ?? "";
    expect(token).not.toBe("");
    const fresh = "a-brand-new-password";
    expect((await post("/reset-password", { newPassword: fresh, token })).status).toBe(200);
    expect((await signIn()).status).toBe(401);
    expect((await signIn(fresh)).status).toBe(200);
  });

  it("never writes to a placeholder address and answers the same", async () => {
    configure("off");
    await createAccount({ name: "Eve", username: "eve", password: PASSWORD, role: "user" });
    const asked = await post("/request-password-reset", {
      email: "eve@okf-accounts.invalid",
      redirectTo: "/reset-password",
    });
    expect(asked.status).toBe(200);
    expect(await mails("reset")).toHaveLength(0);
  });
});

describe("the own e-mail address", () => {
  it("changes only once the link to the new address is opened", async () => {
    configure("off");
    const headers = await signInAs("user", "uli");
    const [uli] = await listAccounts();
    expect(await accountEmail(uli.id)).toBeNull();
    const asked = await post(
      "/change-email",
      { newEmail: "uli@example.org", callbackURL: "/account?notice=emailChanged" },
      headers,
    );
    expect(asked.status).toBe(200);
    expect(await accountEmail(uli.id)).toBeNull();
    const [verify] = await mails("verify");
    expect(verify.to).toBe("uli@example.org");
    await get(linkOf(verify));
    expect(await accountEmail(uli.id)).toBe("uli@example.org");
  });
});

describe("an address given by the admin", () => {
  it("must be valid and not taken", async () => {
    configure("off");
    const base = { name: "A", password: PASSWORD, role: "user" as const };
    const code = (e: unknown) => (e as AccountRejected).code;
    await createAccount({ ...base, username: "aa1", email: "a@example.org" });
    await expect(
      createAccount({ ...base, username: "aa2", email: "A@example.org" }),
    ).rejects.toSatisfy((e) => code(e) === "emailTaken");
    await expect(
      createAccount({ ...base, username: "aa3", email: "not an address" }),
    ).rejects.toSatisfy((e) => code(e) === "emailInvalid");
  });
});
