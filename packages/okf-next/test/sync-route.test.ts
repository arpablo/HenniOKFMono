import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@okfmono/okf-accounts/users", () => ({
  identify: vi.fn(async () => null),
  isTrustedOrigin: (origin: string) =>
    ["http://localhost", "https://docs.example.org"].includes(origin),
}));

const { identify } = await import("@okfmono/okf-accounts/users");
const { configureLimits } = await import("@okfmono/okf-accounts/limits");
const { syncRoute } = await import("../src/sync-route");

/**
 * `POST /sync`: the instance token as bearer token, a session of the admin
 * from the own address, and every refusal.
 */

const env = { ...process.env };
afterEach(() => {
  configureLimits();
  process.env = { ...env };
  vi.mocked(identify).mockReset();
  vi.mocked(identify).mockResolvedValue(null);
});

const run = { at: "2026-12-07T10:00:00.000Z", durationMs: 12, built: true, failure: null };

function post(headers: Record<string, string> = {}, address = "http://localhost/sync") {
  return new Request(address, { method: "POST", headers: { host: "localhost", ...headers } });
}

describe("POST /sync", () => {
  it("reads anew with the instance token", async () => {
    process.env.OKF_SYNC_TOKEN = "a-long-instance-token";
    const read = vi.fn(async () => ({ run }));
    const answer = await syncRoute({ read }).POST(
      post({ authorization: "Bearer a-long-instance-token" }),
    );
    expect(answer.status).toBe(200);
    expect(await answer.json()).toEqual({
      readAt: run.at,
      durationMs: 12,
      built: true,
      sources: [],
    });
    expect(read).toHaveBeenCalledOnce();
  });

  it("names each source as read, read from its last state, or failed", async () => {
    process.env.OKF_SYNC_TOKEN = "a-long-instance-token";
    const results = [
      { source: { id: "docs" }, version: "abc", error: null },
      { source: { id: "git" }, version: "def", error: "git: could not reach /srv/secret" },
      { source: { id: "new" }, version: null, error: "git: could not reach the host" },
    ];
    const answer = await syncRoute({ read: async () => ({ run, results }) }).POST(
      post({ authorization: "Bearer a-long-instance-token" }),
    );
    expect(answer.status).toBe(200);
    const body = await answer.json();
    expect(body.sources).toEqual([
      { id: "docs", state: "read" },
      { id: "git", state: "cached" },
      { id: "new", state: "failed" },
    ]);
    expect(JSON.stringify(body)).not.toContain("/srv/secret");
  });

  it("refuses a token in the address, a wrong token and no token", async () => {
    process.env.OKF_SYNC_TOKEN = "a-long-instance-token";
    const read = vi.fn(async () => ({ run }));
    const route = syncRoute({ read });
    expect(
      (await route.POST(post({}, "http://localhost/sync?token=a-long-instance-token"))).status,
    ).toBe(400);
    expect((await route.POST(post({ authorization: "Bearer wrong" }))).status).toBe(401);
    delete process.env.OKF_SYNC_TOKEN;
    const none = await route.POST(post({ authorization: "Bearer a-long-instance-token" }));
    expect(none.status).toBe(401);
    expect((await none.json()).error).toMatch(/OKF_SYNC_TOKEN is not set/);
    expect(read).not.toHaveBeenCalled();
  });

  it("takes the session of the admin from the own address only", async () => {
    const read = vi.fn(async () => ({ run }));
    const route = syncRoute({ read });
    const as = (role: string) =>
      vi.mocked(identify).mockResolvedValue({
        id: "1",
        name: "A",
        username: "a",
        role: role as "admin",
        via: "session",
      });
    as("user");
    expect((await route.POST(post({ origin: "http://localhost" }))).status).toBe(403);
    as("admin");
    expect((await route.POST(post({ origin: "https://elsewhere.example" }))).status).toBe(403);
    expect((await route.POST(post({ origin: "http://localhost" }))).status).toBe(200);
    expect(read).toHaveBeenCalledOnce();
  });

  it("trusts the origins of the accounts, not the forwarded host", async () => {
    const read = vi.fn(async () => ({ run }));
    const route = syncRoute({ read });
    vi.mocked(identify).mockResolvedValue({
      id: "1",
      name: "A",
      username: "a",
      role: "admin",
      via: "session",
    });
    const forged = post({ origin: "https://evil.example", "x-forwarded-host": "evil.example" });
    expect((await route.POST(forged)).status).toBe(403);
    expect((await route.POST(post({ origin: "https://docs.example.org" }))).status).toBe(200);
  });

  it("refuses more readings per minute than the limit with 429", async () => {
    process.env.OKF_SYNC_TOKEN = "a-long-instance-token";
    configureLimits({ sync: 2 });
    const read = vi.fn(async () => ({ run }));
    const route = syncRoute({ read });
    const auth = { authorization: "Bearer a-long-instance-token" };
    expect((await route.POST(post(auth))).status).toBe(200);
    expect((await route.POST(post(auth))).status).toBe(200);
    const third = await route.POST(post(auth));
    expect(third.status).toBe(429);
    expect(third.headers.get("retry-after")).toMatch(/^[1-9][0-9]*$/);
    expect(read).toHaveBeenCalledTimes(2);
    // A refused request does not count: a wrong token is not limited by this.
    expect((await route.POST(post({ authorization: "Bearer wrong" }))).status).toBe(401);
  });

  it("answers 500 when reading failed", async () => {
    process.env.OKF_SYNC_TOKEN = "a-long-instance-token";
    const auth = { authorization: "Bearer a-long-instance-token" };
    const failed = { ...run, failure: { at: run.at, error: "ENOENT /srv/x" } };
    const answer = await syncRoute({ read: async () => ({ run: failed }) }).POST(post(auth));
    expect(answer.status).toBe(500);
    expect(JSON.stringify(await answer.json())).not.toContain("/srv/x");
    const thrown = syncRoute({
      read: async () => {
        throw new Error("boom");
      },
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await thrown.POST(post(auth))).status).toBe(500);
  });
});
