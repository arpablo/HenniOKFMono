import fs from "node:fs";
import { imageType } from "../../../lib/images";
import { loadLibrary } from "../../../lib/load";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/** At most this many bytes; a larger image is not served. */
const MAX_BYTES = 10 * 1024 * 1024;

const notFound = () =>
  new Response("Not found.", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "x-content-type-options": "nosniff",
    },
  });

/**
 * GET /folder-image/<id>: the cover image of a folder, as the library file
 * names it. Served only when its first bytes are those of a JPEG, PNG or
 * WebP file and it is at most 10 MB; everything else is 404, and the tile
 * shows the photo of a folder.
 */
export async function GET(request: Request, { params }: Params): Promise<Response> {
  const loaded = await loadLibrary();
  if (loaded.state !== "ready") return notFound();
  const image = loaded.library.images.get(decodeURIComponent((await params).id));
  if (!image) return notFound();
  let data: Buffer;
  try {
    if (fs.statSync(image.file).size > MAX_BYTES) return notFound();
    data = fs.readFileSync(image.file);
  } catch {
    return notFound();
  }
  const type = imageType(data.subarray(0, 12));
  if (!type) return notFound();
  const versioned = new URL(request.url).searchParams.get("v") === image.version;
  return new Response(new Uint8Array(data), {
    headers: {
      "content-type": type,
      "content-length": String(data.length),
      "cache-control": versioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300",
      "content-security-policy": "default-src 'none'; sandbox",
      "x-content-type-options": "nosniff",
    },
  });
}
