import { can } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import { PERSONAL_STYLE_COOKIE, currentStyleId, styleScript } from "@okfmono/okf-styles/style";
import {
  StyleRejected,
  appliedStyle,
  customStyles,
  deleteStyle,
  knownStyle,
  saveStyle,
  setChosenStyle,
} from "@okfmono/okf-styles/store";
import { mayChooseStyle, personalStyleOf } from "./personal-style";

/**
 * The routes of the style variants for the App Router. Reading is open to
 * everyone; choosing for everyone, saving and deleting need the permission
 * `styles`, which only the admin has, and come through a session, not an
 * API key. Choosing a variant for oneself needs `chooseStyle` and sets a
 * cookie.
 * `prepare` runs before each request, so that the application can make
 * sure its accounts and the storage are configured. The messages of the
 * routes stay English.
 *
 * - `app/style.js/route.ts`: `styleScriptRoute()`
 * - `app/api/style/route.ts`: `styleChoiceRoute()`
 * - `app/api/styles/route.ts`: `customStylesRoute()`
 * - `app/api/styles/[id]/route.ts`: `customStyleRoute()`
 * - `app/api/style/personal/route.ts`: `personalStyleRoute()`
 */

type Prepare = () => Promise<unknown>;
type Params = { params: Promise<{ id: string }> };

/** The largest body of a choice and of a custom variant. */
export const STYLE_BODY_LIMITS = { choice: 1024, custom: 8 * 1024 } as const;

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** 401 for a guest, 403 for an account without the permission, else null. */
async function refusal(request: Request): Promise<Response | null> {
  const who = await identify(request);
  if (!who || who.via !== "session") return json({ error: "Sign in as admin." }, 401);
  if (!can(who.role, "styles")) return json({ error: "Only the admin may do this." }, 403);
  return null;
}

/** The JSON body, at most `max` bytes; anything else is a refusal. */
async function body(request: Request, max: number): Promise<unknown> {
  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > max) throw new TooLarge();
  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > max) throw new TooLarge();
  try {
    return JSON.parse(text);
  } catch {
    throw new StyleRejected(400, "The request is no JSON.");
  }
}

class TooLarge extends Error {}

function answer(error: unknown): Response {
  if (error instanceof StyleRejected) return json({ error: error.message }, error.status);
  if (error instanceof TooLarge) return json({ error: "The request is too large." }, 413);
  console.error("styles: request failed");
  return json({ error: "That did not work." }, 500);
}

/**
 * GET /style.js: sets the variant that applies on `html` before the first
 * paint, the visitor's own choice where it applies. With `?style=<id>` the
 * page names the variant of the place it shows, which comes before that
 * choice while it is known. It differs by cookie, so no shared cache keeps it.
 */
export function styleScriptRoute(prepare?: Prepare) {
  return {
    async GET(request: Request): Promise<Response> {
      await prepare?.();
      const applied = appliedStyle(
        customStyles(),
        await personalStyleOf(request),
        new URL(request.url).searchParams.get("style"),
      );
      return new Response(styleScript(applied.custom ?? applied.base), {
        headers: {
          "content-type": "text/javascript; charset=utf-8",
          "cache-control": "private, no-cache",
          vary: "cookie",
        },
      });
    },
  };
}

/**
 * GET and PUT /api/style: the variant that applies for everyone. A PUT also
 * takes away the own choice of the admin who makes it, so that he sees what
 * he chose.
 */
export function styleChoiceRoute(prepare?: Prepare) {
  return {
    async GET(): Promise<Response> {
      await prepare?.();
      const applied = appliedStyle();
      return json({ id: applied.id, base: applied.base, origin: applied.origin });
    },
    async PUT(request: Request): Promise<Response> {
      await prepare?.();
      const refused = await refusal(request);
      if (refused) return refused;
      try {
        const input = await body(request, STYLE_BODY_LIMITS.choice);
        const response = json({ id: setChosenStyle((input as { id?: unknown } | null)?.id) });
        // Whoever chooses for everyone sees that choice: his own one goes.
        response.headers.append("set-cookie", personalCookieHeader(request, null));
        return response;
      } catch (error) {
        return answer(error);
      }
    },
  };
}

/** GET /api/styles: the custom variants, open to everyone. */
export function customStylesRoute(prepare?: Prepare) {
  return {
    async GET(): Promise<Response> {
      await prepare?.();
      return json({ styles: customStyles() });
    },
  };
}

/** PUT and DELETE /api/styles/<id>: create, replace or delete a custom variant. */
export function customStyleRoute(prepare?: Prepare) {
  return {
    async PUT(request: Request, { params }: Params): Promise<Response> {
      await prepare?.();
      const refused = await refusal(request);
      if (refused) return refused;
      try {
        const { id } = await params;
        return json(saveStyle(id, await body(request, STYLE_BODY_LIMITS.custom)));
      } catch (error) {
        return answer(error);
      }
    },
    async DELETE(request: Request, { params }: Params): Promise<Response> {
      await prepare?.();
      const refused = await refusal(request);
      if (refused) return refused;
      try {
        const { id } = await params;
        deleteStyle(id);
        return json({ deleted: id });
      } catch (error) {
        return answer(error);
      }
    },
  };
}

/** How long the browser keeps the own choice: a year. */
export const PERSONAL_STYLE_MAX_AGE = 365 * 24 * 60 * 60;

function personalCookieHeader(request: Request, value: string | null): string {
  // Behind a reverse proxy the request arrives as http; the header tells.
  const https =
    new URL(request.url).protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const secure = https ? "; Secure" : "";
  return value === null
    ? `${PERSONAL_STYLE_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure}`
    : `${PERSONAL_STYLE_COOKIE}=${value}; Path=/; Max-Age=${PERSONAL_STYLE_MAX_AGE}; HttpOnly; SameSite=Lax${secure}`;
}

/**
 * PUT and DELETE /api/style/personal: the variant a visitor chooses for
 * himself, kept in a cookie of the browser. PUT takes `{ id }` of a known
 * variant, DELETE goes back to the variant for everyone. Both need
 * `chooseStyle`: every signed-in user and the admin, a guest when the admin
 * allows it. Taking the cookie away is always allowed.
 */
export function personalStyleRoute(prepare?: Prepare) {
  return {
    async PUT(request: Request): Promise<Response> {
      await prepare?.();
      const who = await identify(request);
      if (who && who.via !== "session") return json({ error: "Sign in." }, 401);
      if (!mayChooseStyle(who)) {
        return json({ error: "Sign in to choose a layout." }, who ? 403 : 401);
      }
      try {
        const input = await body(request, STYLE_BODY_LIMITS.choice);
        const named = (input as { id?: unknown } | null)?.id;
        if (typeof named !== "string" || !knownStyle(named)) {
          throw new StyleRejected(404, "This variant does not exist.");
        }
        const id = currentStyleId(named);
        const response = json({ id });
        response.headers.append("set-cookie", personalCookieHeader(request, id));
        return response;
      } catch (error) {
        return answer(error);
      }
    },
    async DELETE(request: Request): Promise<Response> {
      await prepare?.();
      const response = json({ id: null });
      response.headers.append("set-cookie", personalCookieHeader(request, null));
      return response;
    },
  };
}
