import { bearerToken, secretEquals } from "@okfmono/okf-accounts/http";
import { can } from "@okfmono/okf-accounts/roles";
import { hit, tooManyRequests } from "@okfmono/okf-accounts/limits";
import { identify, trustedOrigins } from "@okfmono/okf-accounts/users";
import { ENV, syncToken } from "./instance";

/**
 * `POST /sync` for the App Router: reads the sources anew and builds the
 * index anew, as "Read now" on the status page does. It changes only the
 * derived data, never a bundle. A script identifies itself with the
 * instance token `OKF_SYNC_TOKEN` as bearer token; a browser with the
 * session of an account with the permission `status`, from the own address.
 * A token in the address is refused, even if it is right: there it would
 * stand in every access log. The messages stay English.
 *
 * The answer names each source with its state (`read`, `cached` or
 * `failed`, `syncSourceState()`), so that a script sees a source that was
 * not fetched although the reading as a whole succeeded. The reason of a
 * failure stands on the status page, not in the answer. Readings are limited
 * per instance (`sync` of `@okfmono/okf-accounts/limits`); one more is
 * refused with 429.
 *
 * - `app/sync/route.ts`: `export const { POST } = syncRoute({ prepare, read })`
 */

/** What a reading reports: as the state of an application keeps its last reading. */
export type SyncRun = {
  at: string;
  durationMs: number;
  built: boolean;
  failure: { at: string; error: string } | null;
} | null;

/** What a reading reports of one source: as `SourceResult` of `@okfmono/okf-sources` holds it. */
export type SyncSourceResult = {
  source: { id: string };
  /** The version that was read: fetched now, or the last fetched one. */
  version: string | null;
  /** Why fetching failed, else null. */
  error: string | null;
};

/**
 * How one source came out of a reading: `read` when it was read now,
 * `cached` when fetching failed and its last fetched state was read,
 * `failed` when fetching failed and there is no state to read.
 */
export type SyncSourceState = "read" | "cached" | "failed";

export type SyncRouteOptions = {
  /** Runs before each request, so that the accounts are configured. */
  prepare?: () => Promise<unknown>;
  /**
   * Reads the sources now and builds the index anew; returns the state with
   * its last reading and, where there are any, the results of its sources.
   */
  read: () => Promise<{ run: SyncRun; results?: readonly SyncSourceResult[] }>;
};

/** The state of a source after a reading. */
export function syncSourceState(result: SyncSourceResult): SyncSourceState {
  if (!result.error) return "read";
  return result.version ? "cached" : "failed";
}

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const TOKEN_NAMES = new Set(["token", "access_token", "key", "api_key"]);

function tokenInAddress(request: Request): boolean {
  const query = new URL(request.url).searchParams;
  return [...query.keys()].some((k) => TOKEN_NAMES.has(k.toLowerCase()));
}

/** Whether the origin of a browser request is one the accounts trust. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin === null) return true;
  return trustedOrigins().includes(origin);
}

async function refusal(request: Request): Promise<Response | null> {
  if (tokenInAddress(request)) {
    return json({ error: "A token in the address is not accepted." }, 400);
  }
  const expected = syncToken();
  const presented = bearerToken(request.headers);
  if (expected && presented && secretEquals(presented, expected)) return null;
  const who = await identify(request);
  if (!who || who.via !== "session") {
    return json(
      {
        error: expected
          ? "This requires the instance token as bearer token or a signed-in admin."
          : `${ENV.syncToken} is not set; reading anew needs a signed-in admin.`,
      },
      401,
    );
  }
  if (!sameOrigin(request)) {
    return json({ error: "The request comes from another address." }, 403);
  }
  if (!can(who.role, "status")) {
    return json({ error: "The role of this account is not enough for that." }, 403);
  }
  return null;
}

export function syncRoute(options: SyncRouteOptions) {
  return {
    async POST(request: Request): Promise<Response> {
      await options.prepare?.();
      const refused = await refusal(request);
      if (refused) return refused;
      const limited = hit("sync", "instance");
      if (!limited.ok) {
        return tooManyRequests(limited.retryAfter, {
          error: "Too many readings; please wait a moment.",
        });
      }
      try {
        const { run, results = [] } = await options.read();
        if (!run || run.failure) {
          return json(
            { error: "Reading the sources failed; the status page names the reason." },
            500,
          );
        }
        const sources = results.map((r) => ({ id: r.source.id, state: syncSourceState(r) }));
        return json({ readAt: run.at, durationMs: run.durationMs, built: run.built, sources });
      } catch {
        console.error("sync: reading failed");
        return json({ error: "Reading the sources failed." }, 500);
      }
    },
  };
}
