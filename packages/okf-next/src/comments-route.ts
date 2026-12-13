import type { SignedIn } from "@okfmono/okf-accounts/roles";
import { hit, tooManyRequests } from "@okfmono/okf-accounts/limits";
import { identify } from "@okfmono/okf-accounts/users";
import {
  changeComment,
  createComment,
  answersAll,
  listComments,
  mayComment,
  mayRead,
  moderates,
} from "@okfmono/okf-comments/comments";
import { type CommentList, CommentRejected, isState } from "@okfmono/okf-comments/model";

/**
 * The routes of the comments for the App Router. GET lists the comments of
 * a page as JSON (`bundle` and `route`), filtered by `state` (several, or
 * separated by commas): every comment, for whoever has `readComments`
 * (every signed-in account, and guests when the admin allows it). POST
 * creates a comment, PATCH replies to one or archives and reopens it; both
 * need the permission `comment`. A signed-in account comes through a
 * session, not an API key. Writing (POST and PATCH) is limited per account (`comments` of
 * `@okfmono/okf-accounts/limits`), one more is refused with 429 and the
 * reason `tooMany`. `prepare` runs before each request; `pageTitle` gives the title of a
 * page from the index, null when there is none. The messages stay English;
 * `reason` names the label of the dialog.
 *
 * - `app/api/comments/route.ts`: `commentsRoute()`
 * - `app/api/comments/[id]/route.ts`: `commentRoute()`
 */

type Prepare = () => Promise<unknown>;
type PageTitle = (bundle: string, route: string) => string | null | Promise<string | null>;
type Params = { params: Promise<{ id: string }> };

/** The largest body of a comment or a change, in bytes. */
export const COMMENT_BODY_LIMIT = 32 * 1024;

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "no-store" } });

const refused = (status: number, reason: string, error: string) =>
  json({ error, reason }, status);

/** Null, or the answer 429 when the account wrote too much in the last minute. */
function overLimit(who: SignedIn): Response | null {
  const result = hit("comments", who.id);
  if (result.ok) return null;
  return tooManyRequests(result.retryAfter, {
    error: "Too many comments; please wait a moment.",
    reason: "tooMany",
  });
}

/** The visitor who reads: an account, null for a guest who may, else the answer 401 or 403. */
async function reader(request: Request): Promise<SignedIn | null | Response> {
  const who = await identify(request);
  if (who && who.via !== "session")
    return refused(401, "forbidden", "Sign in to read comments.");
  if (!mayRead(who)) {
    return who
      ? refused(403, "forbidden", "This account does not read comments.")
      : refused(401, "forbidden", "Sign in to read comments.");
  }
  return who;
}

/** The account, or the answer for a guest (401) or one without `comment` (403). */
async function commenter(request: Request): Promise<SignedIn | Response> {
  const who = await identify(request);
  if (!who || who.via !== "session") return refused(401, "forbidden", "Sign in to comment.");
  if (!mayComment(who)) return refused(403, "forbidden", "This account does not comment.");
  return who;
}

async function body(request: Request): Promise<unknown> {
  const length = Number(request.headers.get("content-length") ?? "0");
  const tooLarge = new CommentRejected(413, "tooLarge", "The request is too large.");
  if (length > COMMENT_BODY_LIMIT) throw tooLarge;
  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > COMMENT_BODY_LIMIT) throw tooLarge;
  try {
    return JSON.parse(text);
  } catch {
    throw new CommentRejected(400, "schema", "The request is no JSON.");
  }
}

function answer(error: unknown): Response {
  if (error instanceof CommentRejected)
    return refused(error.status, error.reason, error.message);
  console.error("comments: request failed");
  return json({ error: "That did not work." }, 500);
}

/** GET and POST /api/comments. */
export function commentsRoute(pageTitle: PageTitle, prepare?: Prepare) {
  return {
    async GET(request: Request): Promise<Response> {
      await prepare?.();
      const who = await reader(request);
      if (who instanceof Response) return who;
      const p = new URL(request.url).searchParams;
      const states = p.getAll("state").flatMap((s) => s.split(",").filter(Boolean));
      const unknown = states.find((s) => !isState(s));
      if (unknown !== undefined) {
        return refused(400, "schema", `There is no state "${unknown.slice(0, 40)}".`);
      }
      const bundle = p.get("bundle");
      const route = p.get("route");
      // The start page of a bundle has the empty route.
      const page = bundle && route !== null ? { bundle, route } : null;
      const list: CommentList = {
        canWrite: mayComment(who),
        canAnswerAll: answersAll(who),
        canArchive: moderates(who),
        account: who?.id ?? null,
        comments:
          (bundle !== null || route !== null) && !page
            ? []
            : await listComments(who, { page, states: states.filter(isState) }),
      };
      return json(list);
    },
    async POST(request: Request): Promise<Response> {
      await prepare?.();
      const who = await commenter(request);
      if (who instanceof Response) return who;
      const limited = overLimit(who);
      if (limited) return limited;
      try {
        const input = await body(request);
        const { bundle, route } = (input ?? {}) as { bundle?: unknown; route?: unknown };
        // The title is looked up before the store checks the rest.
        const title =
          typeof bundle === "string" && typeof route === "string"
            ? await pageTitle(bundle, route)
            : null;
        // The author is the signed-in account, never a field of the request.
        return json(await createComment(who, input, () => title), 201);
      } catch (error) {
        return answer(error);
      }
    },
  };
}

/** PATCH /api/comments/<id>: a reply (`text`), or archiving and reopening (`state`). */
export function commentRoute(prepare?: Prepare) {
  return {
    async PATCH(request: Request, { params }: Params): Promise<Response> {
      await prepare?.();
      const who = await commenter(request);
      if (who instanceof Response) return who;
      const raw = (await params).id;
      if (!/^[1-9][0-9]{0,9}$/.test(raw)) {
        return refused(404, "notFound", "This comment does not exist.");
      }
      const limited = overLimit(who);
      if (limited) return limited;
      try {
        return json(await changeComment(who, Number(raw), await body(request)));
      } catch (error) {
        return answer(error);
      }
    },
  };
}
