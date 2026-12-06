import { can } from "@okfmono/okf-accounts/roles";
import { identify } from "@okfmono/okf-accounts/users";
import { styleScript } from "@okfmono/okf-styles/style";
import {
  StyleRejected,
  appliedStyle,
  customStyles,
  deleteStyle,
  saveStyle,
  setChosenStyle,
} from "@okfmono/okf-styles/store";

/**
 * The routes of the style variants for the App Router. Reading is open to
 * everyone; choosing, saving and deleting need the permission `styles`,
 * which only the admin has, and come through a session, not an API key.
 * `prepare` runs before each request, so that the application can make
 * sure its accounts and the storage are configured. The messages of the
 * routes stay English.
 *
 * - `app/style.js/route.ts`: `styleScriptRoute()`
 * - `app/api/style/route.ts`: `styleChoiceRoute()`
 * - `app/api/styles/route.ts`: `customStylesRoute()`
 * - `app/api/styles/[id]/route.ts`: `customStyleRoute()`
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

/** GET /style.js: sets the variant that applies on `html` before the first paint. */
export function styleScriptRoute(prepare?: Prepare) {
  return {
    async GET(): Promise<Response> {
      await prepare?.();
      const applied = appliedStyle();
      return new Response(styleScript(applied.custom ?? applied.base), {
        headers: {
          "content-type": "text/javascript; charset=utf-8",
          "cache-control": "no-cache",
        },
      });
    },
  };
}

/** GET and PUT /api/style: the variant that applies for everyone. */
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
        return json({ id: setChosenStyle((input as { id?: unknown } | null)?.id) });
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
