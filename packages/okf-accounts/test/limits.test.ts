import { afterEach, describe, expect, it } from "vitest";
import {
  LIMIT_DEFAULTS,
  LIMIT_WINDOW_MS,
  MCP_CONCURRENT_DEFAULT,
  configureLimits,
  enterMcp,
  hit,
  limitOf,
  tooManyRequests,
} from "@okfmono/okf-accounts/limits";

/** The request limits: the sliding window, the configuration, running MCP requests. */

afterEach(() => configureLimits());

describe("request limits", () => {
  it("allow up to the limit within a minute, then name the seconds to wait", () => {
    configureLimits({ sync: 3 });
    const t = 1_000_000;
    expect([
      hit("sync", "i", t),
      hit("sync", "i", t + 10_000),
      hit("sync", "i", t + 20_000),
    ]).toEqual([{ ok: true }, { ok: true }, { ok: true }]);
    // The first request leaves the window 60 seconds after it was made.
    expect(hit("sync", "i", t + 30_000)).toEqual({ ok: false, retryAfter: 30 });
    // A refused request is not counted.
    expect(hit("sync", "i", t + LIMIT_WINDOW_MS + 1)).toEqual({ ok: true });
    expect(hit("sync", "i", t + LIMIT_WINDOW_MS + 2)).toEqual({ ok: false, retryAfter: 10 });
  });

  it("count each key and each limit apart", () => {
    configureLimits({ comments: 1, uploads: 1 });
    expect(hit("comments", "ada").ok).toBe(true);
    expect(hit("comments", "ada").ok).toBe(false);
    expect(hit("comments", "bob").ok).toBe(true);
    expect(hit("uploads", "ada").ok).toBe(true);
  });

  it("keep the defaults for a missing or invalid value", () => {
    expect(LIMIT_DEFAULTS).toEqual({
      accountSignIn: 5,
      mcp: 120,
      mcpGuest: 30,
      comments: 20,
      sync: 5,
      uploads: 10,
    });
    configureLimits({ mcp: 0, comments: 2.5, uploads: -1, sync: 7 });
    expect([limitOf("mcp"), limitOf("comments"), limitOf("uploads"), limitOf("sync")]).toEqual([
      120, 20, 10, 7,
    ]);
  });

  it("let an account run only so many MCP requests at the same time", () => {
    const leave = Array.from({ length: MCP_CONCURRENT_DEFAULT }, () => enterMcp("bot"));
    expect(leave.every(Boolean)).toBe(true);
    expect(enterMcp("bot")).toBeNull();
    expect(enterMcp("other")).not.toBeNull();
    leave[0]!();
    leave[0]!();
    const again = enterMcp("bot");
    expect(again).not.toBeNull();
    expect(enterMcp("bot")).toBeNull();
  });

  it("answer 429 with Retry-After", async () => {
    const answer = tooManyRequests(12, { error: "Wait." });
    expect(answer.status).toBe(429);
    expect(answer.headers.get("retry-after")).toBe("12");
    expect(await answer.json()).toEqual({ error: "Wait." });
  });
});
