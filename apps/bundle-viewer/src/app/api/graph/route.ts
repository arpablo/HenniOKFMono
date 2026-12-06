import { graphFor, readGraphRequest } from "@okfmono/okf-index/graph";
import { loadBundle } from "../../../lib/load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/graph: the graph of the bundle as JSON (`files`, `orphans`), or
 * with `page` and `depth` the local graph of a page, as `LocalGraph` loads
 * it. A malformed parameter answers 400; no bundle 503.
 */
export async function GET(request: Request): Promise<Response> {
  const loaded = await loadBundle();
  if (loaded.state !== "ready") return Response.json({ error: "No bundle." }, { status: 503 });
  const graphRequest = readGraphRequest(new URL(request.url).searchParams);
  if (!graphRequest) return Response.json({ error: "Malformed parameter." }, { status: 400 });
  const data = graphFor(loaded.bundle.slug, graphRequest);
  if (!data) return Response.json({ error: "No index." }, { status: 503 });
  return Response.json(data, { headers: { "cache-control": "no-store" } });
}
