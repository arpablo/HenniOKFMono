import { MAX_LENGTH, readFilter, search, suggestions } from "@okfmono/okf-index/search";
import { loadBundle } from "../../../lib/load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/search?q=: the full-text search of the bundle as JSON, with the
 * facets `type`, `status`, `tier`, `stale` and `current=1`; with
 * `suggest=1` at most eight titles for the search field instead. A query
 * over 200 characters answers 400; no bundle or no index 503. Open to
 * everyone; the messages stay English.
 */
export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const q = params.get("q") ?? "";
  if (q.length > MAX_LENGTH) {
    return Response.json(
      { error: `The query has at most ${MAX_LENGTH} characters.` },
      { status: 400 },
    );
  }
  const loaded = await loadBundle();
  if (loaded.state !== "ready") return missing();
  if (params.get("suggest") === "1") {
    const list = suggestions(q);
    return list === null ? missing() : Response.json({ suggestions: list }, NO_STORE);
  }
  const result = search(q, { ...readFilter(params), bundle: null });
  return result === null ? missing() : Response.json(result, NO_STORE);
}

const NO_STORE = { headers: { "cache-control": "no-store" } };

function missing(): Response {
  return Response.json({ error: "The search index is missing." }, { status: 503 });
}
