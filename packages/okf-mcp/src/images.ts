import fs from "node:fs";
import { realFile } from "@okfmono/okf/bundle";
import { imageSize } from "@okfmono/okf/image-size";
import type { BodyImage } from "@okfmono/okf/markdown";
import { isImage } from "@okfmono/okf/media";
import { type BundleFiles, resolve } from "@okfmono/okf/resolve";
import { type BundleRow, type MediaRow, bundleRoot, getMedia } from "@okfmono/okf-index/read";

/**
 * The images of a page for an agent: which ones its text shows
 * (`shownImages`), and one of them as content a model can take in
 * (`readImage`). Only files of the bundle that the index lists; an image
 * from outside is never fetched, as in the viewer.
 */

/**
 * The largest image `read_image` gives, in bytes: 5 MB once it is written in
 * base64, the lowest limit per image a provider of Claude names.
 */
export const IMAGE_BYTES = 3_750_000;
/** The longest side of an image `read_image` gives, in pixels. */
export const IMAGE_SIDE = 8000;
/** The longest source of an SVG `read_image` gives, in bytes. */
export const SVG_BYTES = 200_000;

/** An image of the bundle that the text of a page shows. */
export type ShownImage = BodyImage & { media: MediaRow };

/** The images of the bundle among those a body names, in the order of the text. */
export function shownImages(
  bundle: string,
  file: string,
  images: readonly BodyImage[],
  files: BundleFiles,
): ShownImage[] {
  return images.flatMap((image) => {
    const r = resolve(file, image.value, files);
    if (r.kind !== "asset" || !isImage(r.file)) return [];
    const media = getMedia(bundle, r.file);
    return media?.type ? [{ ...image, media }] : [];
  });
}

/** The type of an image after its first bytes: a wrong ending would make a model refuse it. */
function typeOf(b: Buffer): { type: string; extension: string } | null {
  const text = (from: number, to: number) => b.toString("latin1", from, to);
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return { type: "image/png", extension: "png" };
  if (text(0, 3) === "\xff\xd8\xff") return { type: "image/jpeg", extension: "jpg" };
  if (/^GIF8[79]a$/.test(text(0, 6))) return { type: "image/gif", extension: "gif" };
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") {
    return { type: "image/webp", extension: "webp" };
  }
  return null;
}

export type ImageContent =
  | { kind: "image"; type: string; bytes: number; data: string }
  /** An SVG, which a model takes in as text. */
  | { kind: "svg"; bytes: number; text: string }
  | { kind: "refused"; why: "missing" | "too-large" | "unreadable" };

/** An image of a bundle as the index lists it, read from its source. */
export function readImage(bundle: BundleRow, media: MediaRow): ImageContent {
  const refused = (why: "missing" | "too-large" | "unreadable") =>
    ({ kind: "refused", why }) as const;
  try {
    const real = realFile(bundleRoot(bundle), media.path);
    // The index can be older than the bundle.
    if (!real) return refused("missing");
    const svg = media.type === "image/svg+xml";
    const bytes = fs.statSync(real).size;
    if (bytes > (svg ? SVG_BYTES : IMAGE_BYTES)) return refused("too-large");
    const content = fs.readFileSync(real);
    if (svg) return { kind: "svg", bytes, text: content.toString("utf8") };
    const found = typeOf(content);
    if (!found) return refused("unreadable");
    const size = imageSize(real, found.extension);
    // The header of a WebP is not read for its size.
    if (!size && found.extension !== "webp") return refused("unreadable");
    if (size && Math.max(size.width, size.height) > IMAGE_SIDE) return refused("too-large");
    return { kind: "image", type: found.type, bytes, data: content.toString("base64") };
  } catch {
    return refused("missing");
  }
}
