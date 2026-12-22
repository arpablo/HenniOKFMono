import fs from "node:fs";
import { decodeSegments } from "@okfmono/okf/addresses";
import { realFile } from "@okfmono/okf/bundle";
import { bundleRoot, getBundle, getMedia } from "../../../library.ts";

type Context = { params: Promise<{ bundle: string; file: string[] }> };

const notFound = () => new Response("Not found.", { status: 404 });

/** An image or another file of a bundle. Only what the index lists is served. */
export async function GET(_: Request, { params }: Context) {
  const { bundle: slug, file } = await params;
  const bundle = getBundle(slug);
  const media = getMedia(slug, decodeSegments(file));
  if (!bundle || !media?.type) return notFound();
  const real = realFile(bundleRoot(bundle), media.path);
  if (!real) return notFound();
  return new Response(fs.readFileSync(real), {
    headers: {
      "content-type": media.type,
      // An SVG of a bundle must never run a script.
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "x-content-type-options": "nosniff",
    },
  });
}
