import { scopedRoute } from "@okfmono/okf-next/bundle-visibility";
import fs from "node:fs";
import { Readable } from "node:stream";
import { decodeSegments } from "@okfmono/okf/addresses";
import { realFile } from "@okfmono/okf/bundle";
import { bundleRoot, getMedia } from "@okfmono/okf-index/read";
import { featureActive } from "../../../../lib/extensions";
import { bundleOf, loadLibrary } from "../../../../lib/load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** An SVG never runs script, not even when opened on its own. */
const STRICT_CSP = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
/**
 * The same, with the pictures an SVG holds in itself (`data:`), while the
 * admin has them on. Nothing is fetched from an address, also with this.
 */
const PICTURES_CSP = `${STRICT_CSP}; img-src data:`;
const SVG = "image/svg+xml";

type Params = { params: Promise<{ slug: string; path: string[] }> };

const notFound = () =>
  new Response("Not found.", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-content-type-options": "nosniff",
    },
  });

/**
 * GET /media/<slug>/<path>: a file of a bundle. Served is only what the
 * index lists as media with a known type, read from the bundle with
 * `nosniff` and a strict policy. Everything else is 404: an unknown bundle,
 * a page, a dot path, a path that leaves the bundle, a file of another type.
 *
 * A browser keeps the policy with the file. So it asks again before it uses
 * an SVG it has, and the tag names the policy too: a switch of the admin
 * counts with the next request.
 */
async function get(request: Request, { params }: Params): Promise<Response> {
  const { slug, path } = await params;
  const bundle = bundleOf(await loadLibrary(), decodeURIComponent(slug));
  if (!bundle) return notFound();
  const file = decodeSegments(path);
  if (file.split("/").some((s) => s === "" || s.startsWith("."))) return notFound();
  const entry = getMedia(bundle.slug, file);
  if (!entry?.type) return notFound();
  const real = realFile(bundleRoot(bundle), entry.path);
  // The index can be older than the bundle.
  if (!real) return notFound();
  const pictures = entry.type === SVG && featureActive("svg-images");
  const policy = { "content-security-policy": pictures ? PICTURES_CSP : STRICT_CSP };
  const svg =
    entry.type === SVG
      ? {
          "cache-control": "public, no-cache",
          etag: `"${entry.version}${pictures ? "-pictures" : ""}"`,
        }
      : null;
  if (svg && request.headers.get("if-none-match")?.includes(svg.etag)) {
    return new Response(null, { status: 304, headers: { ...svg, ...policy } });
  }
  const versioned = new URL(request.url).searchParams.get("v") === entry.version;
  return new Response(Readable.toWeb(fs.createReadStream(real)) as ReadableStream, {
    headers: {
      "content-type": entry.type,
      "content-length": String(fs.statSync(real).size),
      "cache-control": versioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300",
      ...policy,
      ...svg,
      "x-content-type-options": "nosniff",
    },
  });
}

/** Run with the bundles the account of the request may see. */
export const { GET } = scopedRoute({ GET: get });
