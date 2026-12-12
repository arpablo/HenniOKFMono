import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

// The library skips its check of the origin under NODE_ENV=test or TEST, which
// Vitest sets, and reads them once when it loads: this file runs it as a
// development server would, and gives the variables back afterwards.
const before = vi.hoisted(() => {
  const env = process.env as Record<string, string | undefined>;
  const saved = { NODE_ENV: env.NODE_ENV, TEST: env.TEST };
  env.NODE_ENV = "development";
  delete env.TEST;
  return saved;
});
afterAll(() => {
  const env = process.env as Record<string, string | undefined>;
  env.NODE_ENV = before.NODE_ENV;
  if (before.TEST !== undefined) env.TEST = before.TEST;
});

const { auth, configureAccounts, createAccount, clearAccountsConfig } =
  await import("@okfmono/okf-accounts/users");
const { configureLimits } = await import("@okfmono/okf-accounts/limits");
const { PASSWORD, cleanUp, tempDir } = await import("../../../test-support/helpers");

/** The check of the origin of Better Auth with the trusted origins, outside the test mode. */

afterEach(() => {
  clearAccountsConfig();
  configureLimits();
  cleanUp();
});

async function signIn(main: string, origin: string, extra: string[] = []) {
  const dir = tempDir("origins");
  configureAccounts({
    directory: () => dir,
    url: () => new URL(main),
    trustedOrigins: () => extra,
    secret: () => null,
    appName: "OKF test",
  });
  configureLimits();
  await createAccount({ name: "Ada", username: "ada", password: PASSWORD, role: "user" });
  const answer = await (
    await auth()
  ).handler(
    new Request(`${main}/api/auth/sign-in/username`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin,
        cookie: "x=y",
        "x-forwarded-host": new URL(origin).host,
      },
      body: JSON.stringify({ username: "ada", password: PASSWORD }),
    }),
  );
  return answer.status;
}

describe("the check of the origin", () => {
  it("lets a local clone sign in from any port of the own computer", async () => {
    expect(await signIn("http://localhost:3382", "http://localhost:3382")).toBe(200);
    expect(await signIn("http://localhost:3382", "http://127.0.0.1:4000")).toBe(200);
    expect(await signIn("http://localhost:3382", "https://evil.example")).toBe(403);
  });

  it("trusts only the main origin and the named ones at a public address", async () => {
    const main = "https://docs.example.org";
    expect(await signIn(main, main)).toBe(200);
    expect(await signIn(main, "http://localhost:3382")).toBe(403);
    expect(await signIn(main, "https://evil.example")).toBe(403);
    expect(await signIn(main, "http://192.168.1.20:3382", ["http://192.168.1.20:3382"])).toBe(
      200,
    );
  });
});
