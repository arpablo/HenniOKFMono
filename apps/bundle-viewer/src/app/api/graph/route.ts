import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import { graphFor, readGraphRequest } from "@okfmono/okf-index/graph";
import { bundleOf, loadLibrary } from "../../../lib/load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/graph?bundle=<slug>: the graph of a bundle as JSON (`files`,
 * `orphans`), or with `page` and `depth` the local graph of a page, as
 * `LocalGraph` loads it. A malformed parameter answers 400, an unknown
 * bundle 404, no index 503.
 */
async function get(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const loaded = await loadLibrary();
  if (loaded.state !== "ready") return Response.json({ error: "No library." }, { status: 503 });
  const graphRequest = readGraphRequest(params);
  if (!graphRequest) return Response.json({ error: "Malformed parameter." }, { status: 400 });
  const bundle = bundleOf(loaded, params.get("bundle") ?? "");
  if (!bundle) return Response.json({ error: "Unknown bundle." }, { status: 404 });
  const data = graphFor(bundle.slug, graphRequest);
  if (!data) return Response.json({ error: "No index." }, { status: 503 });
  return Response.json(data, { headers: { "cache-control": "no-store" } });
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
