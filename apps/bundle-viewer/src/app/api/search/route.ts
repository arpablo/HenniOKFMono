import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { MAX_LENGTH, readFilter, search, suggestions } from "@okfmono/okf-index/search";
import { loadLibrary } from "../../../lib/load";
import { closePages } from "../../../lib/semantic";
import { readScope } from "../../../lib/search-scope";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/search?q=: the full-text search over every bundle as JSON, or
 * over the bundles named by `bundle` (slugs) and `folder` (identifiers of
 * folders, each with its subfolders), any number of each, and the facets
 * `type`, `status`, `tier`, `stale` and `current=1`; with `suggest=1` at most
 * eight titles for the search field instead, of the same bundles. The search
 * corrects words and adds pages close in meaning as the search page does. A query
 * over 200 characters answers 400, an unknown folder 404, no library or no
 * index 503. Open to everyone; the messages stay English.
 */
async function get(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const q = params.get("q") ?? "";
  if (q.length > MAX_LENGTH) {
    return Response.json(
      { error: `The query has at most ${MAX_LENGTH} characters.` },
      { status: 400 },
    );
  }
  const loaded = await loadLibrary(undefined, request.url);
  if (loaded.state !== "ready") return missing();
  const scope = readScope(
    params,
    loaded.tree,
    new Set(loaded.library.bundles.map((b) => b.slug)),
  );
  if (scope.unknown.folders.length) {
    return Response.json({ error: "Unknown folder." }, { status: 404 });
  }
  // A bundle not in the index stays in the choice and finds nothing.
  const slugs =
    scope.unknown.bundles.length || scope.slugs
      ? new Set([...(scope.slugs ?? []), ...scope.unknown.bundles])
      : null;
  if (params.get("suggest") === "1") {
    const list = suggestions(q, undefined, slugs ? [...slugs] : null);
    return list === null ? missing() : Response.json({ suggestions: list }, NO_STORE);
  }
  const filter = { ...readFilter(params), bundle: null, bundles: slugs };
  const result = search(q, filter, undefined, 0, new Date(), {
    anyWord: true,
    correct: true,
    close: await closePages(q, filter),
  });
  return result === null ? missing() : Response.json(result, NO_STORE);
}

const NO_STORE = { headers: { "cache-control": "no-store" } };

function missing(): Response {
  return Response.json({ error: "The search index is missing." }, { status: 503 });
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
